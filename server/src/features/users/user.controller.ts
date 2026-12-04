import type { Request, Response, NextFunction } from "express";
import { uploadAvatar } from "#shared/adapters/supabase.client.js";
import { DatabaseError } from "#shared/errors/DatabaseError.js";
import * as userQueries from "#features/users/user.queries.js";
import { formatUser } from "#features/users/user.service.js";
import { validateInput } from "#shared/middleware/validations.js";

const getAllUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const requester = req.user;

    if (!requester) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    const requesterId = requester.id;

    const users = await userQueries.getAllUsers(requesterId);
    const formattedUsers = users.map((user) => formatUser(user));

    res.json({ users: formattedUsers });
  } catch (err) {
    console.error(err);
    throw err;
  }
};

const getUser = async (
  req: Request<{ userId: string }>,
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

    const requesterId = requester.id;
    const { userId } = req.params;

    if (!userId) {
      res.status(400).json({ error: "User ID is required" });
      return;
    }

    const user = await userQueries.getUserById(requesterId, userId);
    if (!user) throw new DatabaseError("User not found", 404);
    const formattedUser = formatUser(user);

    res.json(formattedUser);
  } catch (err) {
    next(err);
  }
};

const getCurrentUser = async (
  req: Request<{ userId: string }>,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: "User is required" });
      return;
    }

    const user = await userQueries.getUserById(req.user.id, req.user.id);
    if (!user) throw new DatabaseError("User not found", 404);
    const formattedUser = formatUser(user);

    res.json(formattedUser);
  } catch (err) {
    next(err);
  }
};

const patchBio = async (
  req: Request<{ userId: string }>,
  res: Response,
  next: NextFunction,
) => {
  try {
    validateInput(req);
    if (!req.user) {
      res.status(401).json({ error: "User is required" });
      return;
    }

    const userId = req.user.id;
    const bio = req.body.bio;

    const user = await userQueries.updateBio(userId, bio);
    const formattedUser = formatUser(user);

    res.json(formattedUser);
  } catch (err) {
    next(err);
  }
};

const patchAvatar = async (
  req: Request<{ userId: string }>,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    const userId = req.user.id;

    if (!req.file) {
      res.status(401).json({ error: "No avatar file was provided" });
      return;
    }

    const url = await uploadAvatar(userId, req.file);
    const user = await userQueries.updateAvatar(userId, url);
    const formattedUser = formatUser(user);

    res.json(formattedUser);
  } catch (err) {
    next(err);
  }
};

const getFollowing = async (
  req: Request<{ userId: string }>,
  res: Response,
  next: NextFunction,
) => {
  try {
    validateInput(req);
    if (!req.user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    const requesterId = req.user.id;
    const { userId } = req.params;
    const following = await userQueries.getFollowing(requesterId, userId);
    if (!following) throw new DatabaseError("User not found", 404);
    const formattedFollowing = following.map((follow) => formatUser(follow));
    res.json({
      data: formattedFollowing,
    });
  } catch (err) {
    next(err);
  }
};

const getFollowers = async (
  req: Request<{ userId: string }>,
  res: Response,
  next: NextFunction,
) => {
  try {
    validateInput(req);
    if (!req.user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    const requesterId = req.user.id;
    const { userId } = req.params;
    const followers = await userQueries.getFollowers(requesterId, userId);
    if (!followers) throw new DatabaseError("User not found", 404);
    const formattedFollowers = followers.map((follow) => formatUser(follow));
    res.json({
      data: formattedFollowers,
    });
  } catch (err) {
    next(err);
  }
};

const followUser = async (
  req: Request<{ userId: string }>,
  res: Response,
  next: NextFunction,
) => {
  try {
    validateInput(req);
    if (!req.user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    const requesterId = req.user.id;
    const { userId: followingId } = req.params;
    const user = await userQueries.followUser(requesterId, followingId);
    if (!user) throw new DatabaseError("User not found", 404);
    const formattedUser = formatUser(user);

    res.json(formattedUser);
  } catch (err) {
    next(err);
  }
};

const unfollowUser = async (
  req: Request<{ userId: string }>,
  res: Response,
  next: NextFunction,
) => {
  try {
    validateInput(req);
    if (!req.user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    const requesterId = req.user.id;
    const { userId: followingId } = req.params;
    const user = await userQueries.unfollowUser(requesterId, followingId);
    if (!user) throw new DatabaseError("User not found", 404);
    const formattedUser = formatUser(user);

    res.json(formattedUser);
  } catch (err) {
    next(err);
  }
};

export {
  getAllUsers,
  getUser,
  getCurrentUser,
  patchBio,
  patchAvatar,
  getFollowing,
  getFollowers,
  followUser,
  unfollowUser,
};
