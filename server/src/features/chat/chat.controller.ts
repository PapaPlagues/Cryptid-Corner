import { validateInput } from "#shared/middleware/validations.js";
import {
  isUserAuthorizedForChat,
  formatChatMetadata,
  sortChatsByLatest,
} from "#features/chat/chat.services.js";
import { AuthorizationError } from "#shared/errors/AuthorizationError.js";
import * as chatQueries from "#features/chat/chat.queries.js";
import type { Request, Response, NextFunction } from "express";
import { DatabaseError } from "#shared/errors/DatabaseError.js";
import {
  deleteMessageMedia,
  getSignedMessageMediaUrl,
} from "#shared/adapters/supabase.client.js";

type CreateChatBody = {
  userIds: string[];
  name?: string | null;
};

type UpdateChatNameBody = {
  name?: string | null;
};

// GET /chats
const getChats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    validateInput(req);
    const requester = req.user;

    if (!requester) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }

    const userId = requester.id;
    const chats = await chatQueries.getChats(userId);

    if (!chats) {
      throw new DatabaseError("Unable to retrieve chats", 404);
    }

    const orderedChats = sortChatsByLatest(chats);

    const formattedChats = orderedChats.map((chat) =>
      formatChatMetadata(chat, userId),
    );

    res.json({ chats: formattedChats });
  } catch (err) {
    next(err);
  }
};

// GET /chats/:chatId
const getChatMetadata = async (
  req: Request<{ chatId: string }>,
  res: Response,
  next: NextFunction,
) => {
  try {
    validateInput(req);
    const requester = req.user;

    if (!requester) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }

    const { chatId } = req.params;
    const userId = requester.id;

    const chat = await chatQueries.getChatMetadata(chatId);

    if (!chat) {
      throw new DatabaseError("Unable to retrieve chat", 404);
    }

    if (!isUserAuthorizedForChat(chat, userId)) {
      throw new AuthorizationError("Unable to retrieve chat");
    }

    const formattedChat = formatChatMetadata(chat, userId);

    res.json(formattedChat);
  } catch (err) {
    next(err);
  }
};

// GET /chats/:chatId/messages
const getChatMessages = async (
  req: Request<{ chatId: string }>,
  res: Response,
  next: NextFunction,
) => {
  try {
    validateInput(req);
    const requester = req.user;

    if (!requester) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }

    const { chatId } = req.params;
    const userId = requester.id;

    const chat = await chatQueries.getChatMessages(chatId);

    if (!chat) {
      throw new DatabaseError("Unable to retrieve chat messages", 404);
    }

    if (!isUserAuthorizedForChat(chat, userId)) {
      throw new AuthorizationError("Unable to retrieve chat messages");
    }

    const messages = await Promise.all(
      chat.messages.map(async (message) => ({
        ...message,
        media: await getSignedMessageMediaUrl(message.media),
      })),
    );
    res.json({ ...chat, messages });
  } catch (err) {
    next(err);
  }
};

// POST /chats
const createChat = async (
  req: Request<{}, {}, CreateChatBody>,
  res: Response,
  next: NextFunction,
) => {
  try {
    validateInput(req);
    const requester = req.user;

    if (!requester) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }

    const userIdArray = [...new Set([...req.body.userIds, requester.id])];

    // Check whether a chat already exists between these users
    const existingChat = await chatQueries.getChatBySignature(userIdArray);

    if (existingChat) {
      res.json(existingChat);
      return;
    }

    const name = req.body.name || null;

    const chat = await chatQueries.createChat(name, userIdArray);

    res.json(chat);
  } catch (err) {
    next(err);
  }
};

// PATCH /chats/:chatId
const updateChatName = async (
  req: Request<{ chatId: string }, {}, UpdateChatNameBody>,
  res: Response,
  next: NextFunction,
) => {
  try {
    validateInput(req);
    const requester = req.user;

    if (!requester) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }

    const { chatId } = req.params;
    const name = req.body.name || null;

    const chat = await chatQueries.updateChatName(chatId, name, requester.id);

    res.json(chat);
  } catch (err) {
    next(err);
  }
};

// DELETE /chats/:chatId
const deleteChat = async (
  req: Request<{ chatId: string }>,
  res: Response,
  next: NextFunction,
) => {
  try {
    validateInput(req);
    const requester = req.user;

    if (!requester) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }

    const { chatId } = req.params;

    const chat = await chatQueries.getChatMessages(chatId);

    if (!chat) {
      throw new DatabaseError("Unable to delete chat", 404);
    }

    if (!isUserAuthorizedForChat(chat, requester.id)) {
      throw new AuthorizationError("Unable to delete chat");
    }

    const deletedChat = await chatQueries.deleteChat(chatId);

    const mediaPaths = chat.messages
      .map((message) => message.media)
      .filter((path): path is string => path !== null);
    for (const mediaPath of mediaPaths) {
      try {
        await deleteMessageMedia(mediaPath);
      } catch (mediaError) {
        console.error("Unable to clean up deleted chat image", mediaError);
      }
    }

    res.json(deletedChat);
  } catch (err) {
    next(err);
  }
};

export {
  getChats,
  getChatMetadata,
  getChatMessages,
  createChat,
  updateChatName,
  deleteChat,
};
