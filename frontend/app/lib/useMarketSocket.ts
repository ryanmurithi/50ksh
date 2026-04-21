"use client";

import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export function useMarketSocket(
  marketId: string | undefined,
  fallback: { yes: number; no: number } | undefined
) {
  const [probability, setProbability] = useState<{ yes: number; no: number } | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!marketId) return;
    const socket: Socket = io(SOCKET_URL, { transports: ["websocket", "polling"] });
    socket.on("connect", () => {
      setConnected(true);
      socket.emit("join_market", marketId);
    });
    socket.on("disconnect", () => setConnected(false));
    socket.on("probability", (data: { yes: number; no: number }) => {
      setProbability({ yes: data.yes, no: data.no });
    });
    return () => {
      socket.emit("leave_market", marketId);
      socket.disconnect();
    };
  }, [marketId]);

  return {
    probability: probability ?? fallback ?? undefined,
    isLive: connected,
  };
}
