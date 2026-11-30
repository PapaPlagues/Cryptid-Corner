import { Router } from "express";
import { authenticateToken } from "#shared/middleware/handleVerifyToken.js";
import {
  chatValidations,
  chatIdValidations,
  chatNameValidations,
} from "#shared/middleware/validations.js";
import * as chatController from "#features/chat/chat.controller.js";

const chatRouter = Router();

chatRouter.get("/", authenticateToken, chatController.getChats);
chatRouter.post(
  "/",
  authenticateToken,
  chatValidations,
  chatNameValidations,
  chatController.createChat,
);

chatRouter.get(
  "/:chatId",
  authenticateToken,
  chatIdValidations,
  chatController.getChatMetadata,
);
chatRouter.patch(
  "/:chatId",
  authenticateToken,
  chatIdValidations,
  chatNameValidations,
  chatController.updateChatName,
);
chatRouter.delete(
  "/:chatId",
  authenticateToken,
  chatIdValidations,
  chatController.deleteChat,
);

chatRouter.get(
  "/:chatId/messages",
  authenticateToken,
  chatIdValidations,
  chatController.getChatMessages,
);

export { chatRouter };
