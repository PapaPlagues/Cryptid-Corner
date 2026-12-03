import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { origin } from "../config/corsOriginList.js";
import { authRouter } from "#features/auth/auth.router.js";
import { userRouter } from "#features/users/user.router.js";
import { currentRouter } from "#features/users/current.router.js";
import { postRouter } from "#features/posts/post.router.js";
import { commentRouter } from "#features/posts/comment.router.js";
import { chatRouter } from "#features/chat/chat.router.js";
import { publicChatRouter } from "#features/chat/publicChat.router.js";
import {
  error404Handler,
  errorHandler,
} from "#shared/middleware/errorHandler.js";
import { checkRequestOrigin } from "#shared/middleware/checkRequestOrigin.js";

const app = express();
app.use(
  cors({
    origin: origin,
    credentials: true,
  }),
);
app.use(checkRequestOrigin);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Routes
app.use("/api/auth", authRouter);
app.use("/api/current", currentRouter);
app.use("/api/users", userRouter);
app.use("/api/posts", postRouter);
app.use("/api/comments", commentRouter);
app.use("/api/chats", chatRouter);
app.use("/api/chats-public", publicChatRouter);

// error handling
app.use(/(.*)/, error404Handler);
app.use(errorHandler);

export default app;
