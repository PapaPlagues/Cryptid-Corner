import type { Request, Response, NextFunction } from "express";
import * as postQueries from "#features/posts/post.queries.js";
import * as userQueries from "#features/users/user.queries.js";
import { formatPostData } from "#features/posts/post.service.js";
import { AuthenticationError } from "#shared/errors/AuthenticationError.js";
import { DatabaseError } from "#shared/errors/DatabaseError.js";
import { ValidationError } from "#shared/errors/ValidationErrors.js";
import { validateInput } from "#shared/middleware/validations.js";
import {
  deletePostMedia,
  uploadPostMedia,
} from "#shared/adapters/supabase.client.js";

const getOptionalQueryString = (
  value: unknown,
  name: string,
): string | null => {
  if (value === undefined) return null;
  if (typeof value !== "string") {
    throw new ValidationError([{ msg: `${name} must be a string` }]);
  }
  return value;
};

const getPosts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const requester = req.user;

    if (!requester) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    validateInput(req);
    const requesterId = requester.id;
    const authorId =
      getOptionalQueryString(req.query.userId, "userId") ??
      req.params.userId ??
      null;
    const cursor = getOptionalQueryString(req.query.cursor, "cursor");
    const limit = getOptionalQueryString(req.query.limit, "limit") ?? "20";
    const data = await postQueries.getPosts(
      requesterId,
      authorId,
      cursor,
      Number(limit),
    );
    const posts = data.posts.map((post) => formatPostData(post));
    res.json({ ...data, posts });
  } catch (err) {
    console.error(err);
    throw err;
  }
};

const getFollowingPosts = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const requester = req.user;

    if (!requester) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    validateInput(req);
    const requesterId = requester.id;
    const following = await userQueries.getFollowing(requesterId, requesterId);
    if (!following) throw new DatabaseError("User not found", 404);
    const followingIds = following.map((user) => user.id);

    const cursor = getOptionalQueryString(req.query.cursor, "cursor");
    const limit = getOptionalQueryString(req.query.limit, "limit") ?? "20";
    const data = await postQueries.getPosts(
      requesterId,
      [requesterId, ...followingIds],
      cursor,
      Number(limit),
    );
    const posts = data.posts.map((post) => formatPostData(post));
    res.json({ ...data, posts });
  } catch (err) {
    console.error(err);
    throw err;
  }
};

const createPost = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const requester = req.user;

    if (!requester) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }

    validateInput(req);
    const requesterId = requester.id;
    const content = req.body.content;
    const post = await postQueries.createPost(requesterId, content);

    if (!req.file) {
      res.json(formatPostData(post));
      return;
    }

    try {
      const media = await uploadPostMedia(requesterId, post.id, req.file);
      const postWithMedia = await postQueries.updatePostMedia(
        requesterId,
        post.id,
        media,
      );
      res.json(formatPostData(postWithMedia));
    } catch (error) {
      try {
        await deletePostMedia(requesterId, post.id);
      } catch (cleanupError) {
        console.error("Unable to clean up failed post image upload", cleanupError);
      }

      try {
        await postQueries.deletePost(requesterId, post.id);
      } catch (cleanupError) {
        console.error("Unable to clean up post after image upload failure", cleanupError);
      }
      throw error;
    }

  } catch (err) {
    next(err);
  }
};

const likePost = async (
  req: Request<{ postId: string }>,
  res: Response,
  next: NextFunction,
) => {
  try {
    validateInput(req);
    if (!req.user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    const userId = req.user.id;
    const { postId } = req.params;
    const post = await postQueries.likePost(userId, postId);
    const formattedPost = formatPostData(post);
    res.json(formattedPost);
  } catch (err) {
    console.error(err);
    next(err);
  }
};

const unlikePost = async (
  req: Request<{ postId: string }>,
  res: Response,
  next: NextFunction,
) => {
  try {
    validateInput(req);
    if (!req.user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    const userId = req.user.id;
    const { postId } = req.params;
    const post = await postQueries.unlikePost(userId, postId);
    const formattedPost = formatPostData(post);
    res.json(formattedPost);
  } catch (err) {
    console.error(err);
    next(err);
  }
};

const deletePost = async (
  req: Request<{ postId: string }>,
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

    const userId = requester.id;
    const { postId } = req.params;

    const post = await postQueries.getPostById(userId, postId);
    if (!post) throw new DatabaseError("Unable to delete post", 404);
    if (post.authorId !== userId) {
      throw new AuthenticationError("Unable to delete post", 404);
    }

    const deletedPost = await postQueries.deletePost(userId, postId);
    if (!deletedPost) throw new DatabaseError("Unable to delete post");
    if (post.media) {
      try {
        await deletePostMedia(userId, postId);
      } catch (mediaError) {
        console.error("Unable to clean up deleted post image", mediaError);
      }
    }
    const formattedPost = formatPostData(deletedPost);
    res.json(formattedPost);
  } catch (err) {
    next(err);
  }
};

export {
  getPosts,
  getFollowingPosts,
  createPost,
  likePost,
  unlikePost,
  deletePost,
};
