import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.js";
import marketsRoutes from "./routes/markets.js";
import predictionsRoutes from "./routes/predictions.js";
import commentsRoutes from "./routes/comments.js";
import reactionsRoutes from "./routes/reactions.js";
import leaderboardRoutes from "./routes/leaderboard.js";
import usersRoutes from "./routes/users.js";
import adminRoutes from "./routes/admin.js";

const app = express();
const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";

app.use(
  cors({
    origin: frontendUrl,
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/markets", marketsRoutes);
app.use("/api/predictions", predictionsRoutes);
app.use("/api/comments", commentsRoutes);
app.use("/api/reactions", reactionsRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/admin", adminRoutes);

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

export default app;
