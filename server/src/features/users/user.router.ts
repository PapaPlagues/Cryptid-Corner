import { Router } from "express";
import * as userController from "#features/users/user.controller.js";
import * as postController from "#features/posts/post.controller.js";
import { authenticateToken } from "#shared/middleware/authenticateToken.js";
import {
  postQueryValidationsOptional,
  userIdValidations,
} from "#shared/middleware/validations.js";

const userRouter = Router();

userRouter.get("/", authenticateToken, userController.getAllUsers);
userRouter.get(
  "/:userId",
  authenticateToken,
  userIdValidations,
  userController.getUser,
);

// following
userRouter.get(
  "/:userId/following",
  authenticateToken,
  userIdValidations,
  userController.getFollowing,
);
userRouter.get(
  "/:userId/followers",
  authenticateToken,
  userIdValidations,
  userController.getFollowers,
);
userRouter.post(
  "/:userId/following",
  authenticateToken,
  userIdValidations,
  userController.followUser,
);
userRouter.delete(
  "/:userId/following",
  authenticateToken,
  userIdValidations,
  userController.unfollowUser,
);

// posts
userRouter.get(
  "/:userId/posts",
  authenticateToken,
  userIdValidations,
  postQueryValidationsOptional,
  postController.getPosts,
);

export { userRouter };
