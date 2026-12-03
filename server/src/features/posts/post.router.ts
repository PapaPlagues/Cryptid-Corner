import { Router } from "express";
import * as postController from "#features/posts/post.controller.js";
import * as commentController from "#features/posts/comment.controller.js";
import { authenticateToken } from "#shared/middleware/authenticateToken.js";
import {
  postQueryValidationsOptional,
  postValidations,
  postIdValidations,
  commentValidations,
} from "#shared/middleware/validations.js";
import { retrieveMedia } from "#shared/middleware/multer.js";

const postRouter = Router();

postRouter.get(
  "/",
  authenticateToken,
  postQueryValidationsOptional,
  postController.getPosts,
);
postRouter.post(
  "/",
  authenticateToken,
  retrieveMedia,
  postValidations,
  postController.createPost,
);
postRouter.delete(
  "/:postId",
  authenticateToken,
  postIdValidations,
  postController.deletePost,
);
postRouter.get(
  "/feed",
  authenticateToken,
  postQueryValidationsOptional,
  postController.getFollowingPosts,
);

// Likes
postRouter.post(
  "/:postId/likes",
  authenticateToken,
  postIdValidations,
  postController.likePost,
);
postRouter.delete(
  "/:postId/likes",
  authenticateToken,
  postIdValidations,
  postController.unlikePost,
);

// Comments
postRouter.get(
  "/:postId/comments",
  authenticateToken,
  postIdValidations,
  commentController.getComments,
);

postRouter.post(
  "/:postId/comments",
  authenticateToken,
  postIdValidations,
  commentValidations,
  commentController.createComment,
);

export { postRouter };
