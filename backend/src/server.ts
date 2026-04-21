import http from "http";
import app from "./app.js";
import { initSocket } from "./lib/socket.js";

const PORT = process.env.PORT || 4000;
const server = http.createServer(app);
initSocket(server);

server.listen(PORT, () => {
  console.log(`ForecastKE API running on http://localhost:${PORT}`);
});
