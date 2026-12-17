"use client";

import { useEffect, useRef, useState } from "react";

interface LiveCryptoInrRates {
  solUsd: number | null;
  ethUsd: number | null;
  solInr: number | null;
  ethInr: number | null;
  isWsConnected: boolean;
}


const BINANCE_WS_URL =
  "wss://stream.binance.com:9443/stream?streams=solusdt@miniTicker/ethusdt@miniTicker";


export function useLiveCryptoInrRates(
  usdcInrRate: number | null | undefined
): LiveCryptoInrRates {
  const [solUsd, setSolUsd] = useState<number | null>(null);
  const [ethUsd, setEthUsd] = useState<number | null>(null);
  const [isWsConnected, setIsWsConnected] = useState(false);

  const reconnectTimerRef = useRef<number | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const unmountedRef = useRef(false);


  useEffect(() => {
    unmountedRef.current = false;

    const connect = () => {
      if (unmountedRef.current || typeof window === "undefined") return;

      const ws = new WebSocket(BINANCE_WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        if (!unmountedRef.current) {
          setIsWsConnected(true);
        }
      };


      ws.onmessage = (event) => {
        if (unmountedRef.current) return;
        try {
          const parsed = JSON.parse(event.data as string) as {
            stream?: string;
            data?: { s?: string; c?: string };
          };
          const symbol = parsed?.data?.s;
          const lastPrice = Number(parsed?.data?.c);

          if (!Number.isFinite(lastPrice) || lastPrice <= 0) return;

          if (symbol === "SOLUSDT") {
            setSolUsd(lastPrice);
          } else if (symbol === "ETHUSDT") {
            setEthUsd(lastPrice);
          }
        } catch {
          // Ignore malformed frames
        }
      };


      ws.onerror = () => {
        if (!unmountedRef.current) {
          setIsWsConnected(false);
        }
      };

      ws.onclose = () => {
        if (unmountedRef.current) return;
        setIsWsConnected(false);
        reconnectTimerRef.current = window.setTimeout(connect, 2500);
      };
    };


    connect();

    return () => {
      unmountedRef.current = true;
      if (reconnectTimerRef.current !== null) {
        window.clearTimeout(reconnectTimerRef.current);
      }
      if (wsRef.current) {
        wsRef.current.onclose = null;
        wsRef.current.close();
      }
    };
  }, []);


  const validFx =
    typeof usdcInrRate === "number" && Number.isFinite(usdcInrRate) && usdcInrRate > 0
      ? usdcInrRate
      : null;


  const solInr = solUsd !== null && validFx !== null ? solUsd * validFx : null;
  const ethInr = ethUsd !== null && validFx !== null ? ethUsd * validFx : null;

  return {
    solUsd,
    ethUsd,
    solInr,
    ethInr,
    isWsConnected,
  };
}