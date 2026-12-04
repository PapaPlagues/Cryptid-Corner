import "dotenv/config";
import bcrypt from "bcrypt";
import app from "./app.js";
import { createServer } from "http";
import { Server } from "socket.io";
import { origin } from "../config/corsOriginList.js";
import { attachSocketListeners } from "../sockets/attachSocketListeners.js";
import { instrument } from "@socket.io/admin-ui";
import { seedPublicChats } from "../scripts/seedPublicChats.js";
import { seedSupabaseBuckets } from "../scripts/seedSupabaseBuckets.js";
import { seedGuestAccount } from "../scripts/seedGuestAccount.js";

const server = createServer(app);
const isProduction = process.env.NODE_ENV === "production";
const io = new Server(server, {
  cors: {
    origin: isProduction ? origin : [...origin, "https://admin.socket.io"],
    credentials: true,
  },
});

if (!isProduction) {
  const adminUsername = process.env.SOCKET_ADMIN_USERNAME;
  const adminPassword = process.env.SOCKET_ADMIN_PASSWORD;

  if (!adminUsername || !adminPassword) {
    throw new Error("Missing Socket.IO Admin UI Credentials");
  }

  instrument(io, {
    auth: {
      type: "basic",
      username: adminUsername,
      password: await bcrypt.hash(adminPassword, 10),
    },
    mode: "development",
  });
}

attachSocketListeners(io);

const PORT = Number(process.env.PORT) || 3000;

server.on("error", (err) => {
  console.error("Server failed to start:", err);
  process.exit(1);
});

server.listen(PORT, "0.0.0.0", async () => {
  try {
    await seedGuestAccount();
    await seedSupabaseBuckets();
    await seedPublicChats();
    console.log(`Listening on port: ${PORT}`);
  } catch (err) {
    console.error("Server setup failed:", err);
    process.exit(1);
  }
});
