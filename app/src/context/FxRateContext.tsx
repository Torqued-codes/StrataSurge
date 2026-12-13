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

interface FxRateContextValue {
  rate: number | null;
  formattedRate: string;
  isLive: boolean;
  lastUpdated: number | null;
  toInr: (usdcAmount: number) => number | null;
  // Backward-compatible aliases used by existing consumers.
  usdcInrRate: number | null;
  status: FxRateStatus;
}

const FxRateContext = createContext<FxRateContextValue>({
  rate: null,
  formattedRate: "—",
  isLive: false,
  lastUpdated: null,
  toInr: () => null,
  usdcInrRate: null,
  status: "fallback",
});

const COINBASE_WS_URL = "wss://ws-feed.exchange.coinbase.com";
const COINBASE_SPOT_URL = "https://api.coinbase.com/v2/prices/USDC-USD/spot";
const USD_INR_URLS = [
  "https://open.er-api.com/v6/latest/USD",
  "https://api.frankfurter.app/latest?from=USD&to=INR",
];
const COINGECKO_USDC_INR_URL =
  "https://api.coingecko.com/api/v3/simple/price?ids=usd-coin&vs_currencies=inr";

const STORAGE_KEY = "ss_live_usdc_inr_rate";
const INITIAL_RECONNECT_MS = 1_000;
const MAX_RECONNECT_MS = 30_000;
const FX_REFRESH_INTERVAL_MS = 60_000;

function isValidRate(value: number) {
  return Number.isFinite(value) && value > 0;
}

async function fetchUsdInrRate(): Promise<number> {
  return Promise.any([
    (async () => {
      const res = await fetch(USD_INR_URLS[0], { cache: "no-store" });
      if (!res.ok) throw new Error("ER-API failed");
      const data = (await res.json()) as { rates?: { INR?: number } };
      const inr = Number(data.rates?.INR);
      if (!isValidRate(inr)) throw new Error("Invalid ER-API INR");
      return inr;
    })(),
    (async () => {
      const res = await fetch(USD_INR_URLS[1], { cache: "no-store" });
      if (!res.ok) throw new Error("Frankfurter failed");
      const data = (await res.json()) as { rates?: { INR?: number } };
      const inr = Number(data.rates?.INR);
      if (!isValidRate(inr)) throw new Error("Invalid Frankfurter INR");
      return inr;
    })(),
  ]);
}

async function fetchUsdcUsdSpot(): Promise<number> {
  const res = await fetch(COINBASE_SPOT_URL, { cache: "no-store" });
  if (!res.ok) throw new Error("Coinbase spot failed");
  const data = (await res.json()) as { data?: { amount?: string } };
  const price = Number(data.data?.amount);
  if (!isValidRate(price)) throw new Error("Invalid USDC-USD spot");
  return price;
}

async function fetchDirectUsdcInr(): Promise<number> {
  const res = await fetch(COINGECKO_USDC_INR_URL, { cache: "no-store" });
  if (!res.ok) throw new Error("CoinGecko failed");
  const data = (await res.json()) as { "usd-coin"?: { inr?: number } };
  const inr = Number(data["usd-coin"]?.inr);
  if (!isValidRate(inr)) throw new Error("Invalid CoinGecko USDC/INR");
  return inr;
}

export function FxRateProvider({ children }: { children: React.ReactNode }) {
  const [rate, setRate] = useState<number | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);

  const usdInrRef = useRef<number | null>(null);
  const usdcUsdRef = useRef<number>(1);
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reconnectDelayRef = useRef(INITIAL_RECONNECT_MS);
  const mountedRef = useRef(true);

  const commitRate = useCallback((nextRate: number) => {
    if (!isValidRate(nextRate) || !mountedRef.current) return;
    setRate(nextRate);
    setLastUpdated(Date.now());
    try {
      window.localStorage.setItem(STORAGE_KEY, String(nextRate));
    } catch {
      // Ignore storage errors in restricted environments.
    }
  }, []);

  const recomputeFromRefs = useCallback(() => {
    if (usdInrRef.current && isValidRate(usdInrRef.current)) {
      commitRate(usdInrRef.current * usdcUsdRef.current);
    }
  }, [commitRate]);

  const fetchSnapshot = useCallback(async () => {
    try {
      const [usdInr, usdcUsd] = await Promise.all([
        fetchUsdInrRate(),
        fetchUsdcUsdSpot().catch(() => usdcUsdRef.current || 1),
      ]);
      usdInrRef.current = usdInr;
      usdcUsdRef.current = usdcUsd;
      commitRate(usdInr * usdcUsd);
    } catch {
      try {
        const directInr = await fetchDirectUsdcInr();
        usdInrRef.current = directInr / (usdcUsdRef.current || 1);
        commitRate(directInr);
      } catch {
        // Retain cached/live rate if network is temporarily unreachable.
      }
    }
  }, [commitRate]);

  useEffect(() => {
    mountedRef.current = true;
    let cancelled = false;

    try {
      const cached = Number(window.localStorage.getItem(STORAGE_KEY));
      if (isValidRate(cached)) {
        setRate(cached);
      }
    } catch {
      // Ignore storage read errors.
    }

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
        if (mountedRef.current) setIsLive(true);
        try {
          socket.send(
            JSON.stringify({
              type: "subscribe",
              product_ids: ["USDC-USD"],
              channels: ["ticker"],
            })
          );
        } catch {
          // Ignore send errors if closing.
        }
      };

      socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data) as {
            type?: string;
            product_id?: string;
            price?: string;
          };
          if (payload.type !== "ticker" || payload.product_id !== "USDC-USD") {
            return;
          }
          const liveUsdcUsd = Number(payload.price);
          if (!isValidRate(liveUsdcUsd)) return;

          usdcUsdRef.current = liveUsdcUsd;
          if (mountedRef.current) setIsLive(true);
          recomputeFromRefs();
        } catch {
          // Ignore malformed ticker frames.
        }
      };

      socket.onerror = () => {
        try {
          socket.close();
        } catch {
          // Ignore close errors.
        }
      };

      socket.onclose = () => {
        if (socketRef.current === socket) socketRef.current = null;
        if (mountedRef.current) setIsLive(false);
        scheduleReconnect();
      };
    };

    void fetchSnapshot();
    connectWebSocket();

    const fxInterval = setInterval(() => {
      void fetchSnapshot();
    }, FX_REFRESH_INTERVAL_MS);

    return () => {
      cancelled = true;
      mountedRef.current = false;
      clearInterval(fxInterval);
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
      if (socketRef.current) {
        socketRef.current.onopen = null;
        socketRef.current.onmessage = null;
        socketRef.current.onerror = null;
        socketRef.current.onclose = null;
        socketRef.current.close();
        socketRef.current = null;
      }
    };
  }, [fetchSnapshot, recomputeFromRefs]);

  const value = useMemo<FxRateContextValue>(() => {
    const formattedRate =
      rate == null
        ? "—"
        : `₹${rate.toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`;
    return {
      rate,
      formattedRate,
      isLive,
      lastUpdated,
      toInr: (usdcAmount: number) => (rate == null ? null : usdcAmount * rate),
      usdcInrRate: rate,
      status: isLive && rate != null ? "live" : rate != null ? "polling" : "fallback",
    };
  }, [isLive, lastUpdated, rate]);

  return (
    <FxRateContext.Provider value={value}>{children}</FxRateContext.Provider>
  );
}

export function useFxRate() {
  return useContext(FxRateContext);
}