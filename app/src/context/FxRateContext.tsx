"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export type FxRateStatus = "live" | "polling" | "fallback";

export const FX_FALLBACK_RATE = 92.5;

interface FxRateContextValue {
  usdcInrRate: number;
  status: FxRateStatus;
}

const FxRateContext = createContext<FxRateContextValue>({
  usdcInrRate: FX_FALLBACK_RATE,
  status: "fallback",
});

const FRANKFURTER_URL = "https://api.frankfurter.app/latest?from=USD&to=INR";
const COINBASE_WS_URL = "wss://ws-feed.exchange.coinbase.com";
const POLL_INTERVAL_MS = 60_000;
const INITIAL_RECONNECT_MS = 1_000;
const MAX_RECONNECT_MS = 30_000;

function isValidRate(value: number) {
  return Number.isFinite(value) && value > 0;
}

export function FxRateProvider({ children }: { children: React.ReactNode }) {
  const [usdcInrRate, setUsdcInrRate] = useState(FX_FALLBACK_RATE);
  const [status, setStatus] = useState<FxRateStatus>("fallback");
  const usdInrBaseRef = useRef<number | null>(null);
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const reconnectDelayRef = useRef(INITIAL_RECONNECT_MS);
  const mountedRef = useRef(true);

  const fetchBaseRate = useCallback(async () => {
    try {
      const response = await fetch(FRANKFURTER_URL, { cache: "no-store" });
      if (!response.ok) throw new Error(`FX request failed: ${response.status}`);
      const payload = (await response.json()) as { rates?: { INR?: number } };
      const baseRate = Number(payload.rates?.INR);
      if (!isValidRate(baseRate)) throw new Error("Invalid USD/INR rate");

      usdInrBaseRef.current = baseRate;
      if (mountedRef.current) {
        setUsdcInrRate(baseRate);
        setStatus(socketRef.current?.readyState === WebSocket.OPEN ? "live" : "polling");
      }
      return baseRate;
    } catch {
      if (mountedRef.current && !usdInrBaseRef.current) {
        setUsdcInrRate(FX_FALLBACK_RATE);
        setStatus("fallback");
      }
      return null;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    let cancelled = false;

    const scheduleReconnect = () => {
      if (cancelled || reconnectTimerRef.current) return;
      const delay = reconnectDelayRef.current;
      reconnectTimerRef.current = setTimeout(() => {
        reconnectTimerRef.current = null;
        if (!cancelled) connectWebSocket();
      }, delay);
      reconnectDelayRef.current = Math.min(delay * 2, MAX_RECONNECT_MS);
    };

    const connectWebSocket = () => {
      if (cancelled || socketRef.current) return;

      let socket: WebSocket;
      try {
        socket = new WebSocket(COINBASE_WS_URL);
      } catch {
        scheduleReconnect();
        return;
      }

      socketRef.current = socket;

      socket.onopen = () => {
        reconnectDelayRef.current = INITIAL_RECONNECT_MS;
        socket.send(
          JSON.stringify({
            type: "subscribe",
            product_ids: ["USDC-USD"],
            channels: ["ticker"],
          })
        );
        if (mountedRef.current) setStatus("live");
      };

      socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data) as {
            product_id?: string;
            price?: string;
          };
          if (payload.product_id !== "USDC-USD") return;
          const usdcUsd = Number(payload.price);
          const baseRate = usdInrBaseRef.current;
          if (!isValidRate(usdcUsd) || !isValidRate(baseRate)) return;
          const nextRate = baseRate * usdcUsd;
          if (!isValidRate(nextRate)) return;
          if (mountedRef.current) {
            setUsdcInrRate(nextRate);
            setStatus("live");
          }
        } catch {
          // Ignore malformed websocket messages and keep the last safe rate.
        }
      };

      socket.onerror = () => {
        try {
          socket.close();
        } catch {
          // Ignore close errors during reconnect.
        }
      };

      socket.onclose = () => {
        if (socketRef.current === socket) socketRef.current = null;
        if (mountedRef.current) {
          setStatus(usdInrBaseRef.current ? "polling" : "fallback");
        }
        scheduleReconnect();
      };
    };

    void fetchBaseRate();
    pollTimerRef.current = setInterval(() => {
      void fetchBaseRate();
    }, POLL_INTERVAL_MS);
    connectWebSocket();

    return () => {
      cancelled = true;
      mountedRef.current = false;
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      if (pollTimerRef.current) clearInterval(pollTimerRef.current);
      reconnectTimerRef.current = null;
      pollTimerRef.current = null;
      if (socketRef.current) {
        socketRef.current.onopen = null;
        socketRef.current.onmessage = null;
        socketRef.current.onerror = null;
        socketRef.current.onclose = null;
        socketRef.current.close();
        socketRef.current = null;
      }
    };
  }, [fetchBaseRate]);

  const value = useMemo(
    () => ({
      usdcInrRate: isValidRate(usdcInrRate) ? usdcInrRate : FX_FALLBACK_RATE,
      status,
    }),
    [status, usdcInrRate]
  );

  return <FxRateContext.Provider value={value}>{children}</FxRateContext.Provider>;
}

export function useFxRate() {
  return useContext(FxRateContext);
}
