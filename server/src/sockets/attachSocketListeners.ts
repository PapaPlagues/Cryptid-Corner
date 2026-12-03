import jwt from "jsonwebtoken";
import type { Server } from "socket.io";
import { origin as allowedOrigins } from "../config/corsOriginList.js";
import {
  handleDisconnect,
  handleDisconnecting,
  handleJoinRoom,
  handleSendMessage,
  handleSendMessageWithImage,
} from "./socketListeners.js";

const attachSocketListeners = (io: Server) => {
  io.use((socket, next) => {
    const requestOrigin = socket.handshake.headers.origin;
    if (!requestOrigin || !allowedOrigins.includes(requestOrigin)) {
      next(new Error("Origin not allowed"));
      return;
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      next(new Error("JWT_SECRET is not defined"));
      return;
    }

    const cookieHeader = socket.handshake.headers.cookie;
    const token = cookieHeader
      ?.split(";")
      .map((cookie) => cookie.trim())
      .find((cookie) => cookie.startsWith("token="))
      ?.slice("token=".length);

    if (!token) {
      next(new Error("Authentication required"));
      return;
    }

    try {
      const payload = jwt.verify(token, jwtSecret);
      if (
        typeof payload === "string" ||
        typeof payload.id !== "string" ||
        typeof payload.username !== "string"
      ) {
        next(new Error("Invalid token"));
        return;
      }

      socket.data.user = {
        id: payload.id,
        username: payload.username,
      };
      next();
    } catch {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    console.log(`Connected with socket ID: ${socket.id}`);

    socket.on("join_room", (room, callback) =>
      handleJoinRoom(socket, room, callback),
    );
    socket.on("send_message", (chatId, content, callback) =>
      handleSendMessage(socket, chatId, content, callback),
    );
    socket.on(
      "send_message_image",
      (chatId, content, imageData, callback) =>
        handleSendMessageWithImage(
          socket,
          chatId,
          content,
          imageData,
          callback,
        ),
    );
    socket.on("disconnecting", () => handleDisconnecting(socket));
    socket.on("disconnect", () => handleDisconnect(socket));
  });
};

export { attachSocketListeners };
