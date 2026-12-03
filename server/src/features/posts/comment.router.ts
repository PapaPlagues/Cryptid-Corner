import { Router } from "express";
import { authenticateToken } from "#shared/middleware/authenticateToken.js";
import * as commentController from "#features/posts/comment.controller.js";
import { commentIdValidations } from "#shared/middleware/validations.js";

const commentRouter = Router();

commentRouter.delete(
  "/:commentId",
  authenticateToken,
  commentIdValidations,
  commentController.deleteComment,
);

commentRouter.post(
  "/:commentId/likes",
  authenticateToken,
  commentIdValidations,
  commentController.likeComment,
);

commentRouter.delete(
  "/:commentId/likes",
  authenticateToken,
  commentIdValidations,
  commentController.unlikeComment,
);

export { commentRouter };
