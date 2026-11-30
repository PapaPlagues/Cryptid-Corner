import * as publicChatQueries from "#features/chat/publicChat.queries.js";
import type { Request, Response, NextFunction } from "express";

const getPublicChats = async (
  req: Request<{ postId: string }>,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = await publicChatQueries.getPublicChats();
    res.json({ chats: data });
  } catch (err) {
    next(err);
  }
};

export { getPublicChats };
