"use client";

import { useEffect, useState } from "react";

export interface CryptoSpotPrices {
  usdcUsd: number;
  solUsd: number;
  ethUsd: number;
  isLive: boolean;
  lastUpdated: number | null;
}

const FALLBACK_PRICES = {
  usdcUsd: 1,
  solUsd: 180,
  ethUsd: 3200,
};

const STREAMS = "solusdt@miniTicker/ethusdt@miniTicker";
const WS_URL = `wss://data-stream.binance.vision/stream?streams=${STREAMS}`;

export function useCryptoSpotPrices(): CryptoSpotPrices {
  const [prices, setPrices] = useState<CryptoSpotPrices>({
    ...FALLBACK_PRICES,
    isLive: false,
    lastUpdated: null,
  });

  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimer: number | null = null;
    let closedByUser = false;
    let reconnectDelay = 1000;

    const connect = () => {
      if (closedByUser) return;

      try {
        ws = new WebSocket(WS_URL);
      } catch {
        scheduleReconnect();
        return;
      }

      ws.onopen = () => {
        reconnectDelay = 1000;
        setPrices((prev) => ({ ...prev, isLive: true }));
      };

      ws.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data) as {
            data?: { s?: string; c?: string };
          };
          const symbol = parsed.data?.s;
          const closePrice = Number(parsed.data?.c);
          if (!symbol || !Number.isFinite(closePrice) || closePrice <= 0) return;

          setPrices((prev) => ({
            ...prev,
            solUsd: symbol === "SOLUSDT" ? closePrice : prev.solUsd,
            ethUsd: symbol === "ETHUSDT" ? closePrice : prev.ethUsd,
            isLive: true,
            lastUpdated: Date.now(),
          }));
        } catch {
          // Ignore malformed frames.
        }
      };

      ws.onerror = () => {
        ws?.close();
      };

      ws.onclose = () => {
        setPrices((prev) => ({ ...prev, isLive: false }));
        if (!closedByUser) scheduleReconnect();
      };
    };

    const scheduleReconnect = () => {
      if (closedByUser || reconnectTimer !== null) return;
      reconnectTimer = window.setTimeout(() => {
        reconnectTimer = null;
        reconnectDelay = Math.min(reconnectDelay * 2, 15000);
        connect();
      }, reconnectDelay);
    };

    connect();

    return () => {
      closedByUser = true;
      if (reconnectTimer !== null) window.clearTimeout(reconnectTimer);
      ws?.close();
    };
  }, []);

  return prices;
}