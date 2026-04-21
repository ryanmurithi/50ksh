import { Server as HttpServer } from "http";
import { Server } from "socket.io";

let io: Server | null = null;

export function initSocket(httpServer: HttpServer) {
  const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
  io = new Server(httpServer, {
    cors: { origin: frontendUrl, methods: ["GET", "POST"] },
  });

  io.on("connection", (socket) => {
    socket.on("join_market", (marketId: string) => {
      socket.join(`market:${marketId}`);
    });
    socket.on("leave_market", (marketId: string) => {
      socket.leave(`market:${marketId}`);
    });
  });

  return io;
}

export function getSocketIO(): Server | null {
  return io;
}
