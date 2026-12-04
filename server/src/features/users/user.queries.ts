import { prisma } from "#db/prisma/prisma.js";
import { DatabaseError } from "#shared/errors/DatabaseError.js";
import { userSelect } from "./user.select.js";
import type { UserSelectPayload } from "./user.select.js";

const createUser = async (username: string, password: string) => {
  try {
    const user = await prisma.user.create({
      data: {
        username,
        password,
      },
    });
    return user;
  } catch (error) {
    console.error;
    throw error;
  }
};

const createGuestUser = async (username: string, password: string) => {
  try {
    return await prisma.user.create({
      data: {
        username,
        password,
        isGuest: true,
      },
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};

const getUserByUsername = async (username: string) => {
  try {
    const user = await prisma.user.findUnique({
      where: {
        username,
      },
    });
    return user;
  } catch (err) {
    console.error;
    throw err;
  }
};

const getGuestUserByUsername = async (username: string) => {
  try {
    return await prisma.user.findFirst({
      where: {
        username,
        isGuest: true,
      },
    });
  } catch (err) {
    console.error(err);
    throw err;
  }
};

const markUserAsGuest = async (
  userId: string,
  hashedPassword: string,
): Promise<void> => {
  try {
    await prisma.user.update({
      where: { id: userId },
      data: {
        password: hashedPassword,
        isGuest: true,
      },
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};

const getAllUsers = async (requesterId: string) => {
  try {
    const users = await prisma.user.findMany({
      where: {
        id: {
          not: requesterId,
        },
      },
      select: userSelect(requesterId),
    });

    return users;
  } catch (err) {
    console.error(err);
    throw err;
  }
};

const getUserById = async (requesterId: string, userId: string) => {
  try {
    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: userSelect(requesterId),
    });

    return user;
  } catch (err) {
    console.error(err);
    throw err;
  }
};

const updateBio = async (requesterId: string, bio: string) => {
  try {
    const user = await prisma.user.update({
      data: {
        bio,
      },
      where: {
        id: requesterId,
      },
      select: userSelect(requesterId),
    });
    return user;
  } catch (err) {
    console.error(err);
    throw err;
  }
};

const updateAvatar = async (requesterId: string, avatarSrc: string) => {
  try {
    const user = await prisma.user.update({
      data: {
        avatar: avatarSrc,
      },
      where: {
        id: requesterId,
      },
      select: userSelect(requesterId),
    });
    return user;
  } catch (err) {
    console.error(err);
    throw err;
  }
};

const getFollowing = async (
  requesterId: string,
  userId: string,
): Promise<UserSelectPayload[] | null> => {
  try {
    const data = await prisma.user.findFirst({
      where: {
        id: userId,
      },
      select: {
        following: {
          select: userSelect(requesterId),
        },
      },
    });
    return data ? data.following : null;
  } catch (err) {
    console.error(err);
    throw new DatabaseError("Unable to get following users");
  }
};

const getFollowers = async (
  requesterId: string,
  userId: string,
): Promise<UserSelectPayload[] | null> => {
  try {
    const data = await prisma.user.findFirst({
      where: {
        id: userId,
      },
      select: {
        followers: {
          select: userSelect(requesterId),
        },
      },
    });
    return data ? data.followers : null;
  } catch (err) {
    console.error(err);
    throw new DatabaseError("Unable to get followers");
  }
};

const followUser = async (
  requesterId: string,
  followingId: string,
): Promise<UserSelectPayload | null> => {
  try {
    const target = await prisma.user.findUnique({
      where: {
        id: followingId,
      },
      select: {
        id: true,
      },
    });

    if (!target) return null;

    await prisma.user.update({
      data: {
        following: {
          connect: {
            id: followingId,
          },
        },
      },
      where: {
        id: requesterId,
      },
    });
    const data = await prisma.user.findUnique({
      where: {
        id: followingId,
      },
      select: userSelect(requesterId),
    });
    return data;
  } catch (err) {
    console.error(err);
    throw new DatabaseError("Unable to follow user");
  }
};

const unfollowUser = async (
  requesterId: string,
  followingId: string,
): Promise<UserSelectPayload | null> => {
  try {
    const target = await prisma.user.findUnique({
      where: {
        id: followingId,
      },
      select: {
        id: true,
      },
    });

    if (!target) return null;

    await prisma.user.update({
      data: {
        following: {
          disconnect: {
            id: followingId,
          },
        },
      },
      where: {
        id: requesterId,
      },
    });
    const data = await prisma.user.findUnique({
      where: {
        id: followingId,
      },
      select: userSelect(requesterId),
    });
    return data;
  } catch (err) {
    console.error(err);
    throw new DatabaseError("Unable to unfollow user");
  }
};

export {
  createUser,
  createGuestUser,
  getUserByUsername,
  getGuestUserByUsername,
  markUserAsGuest,
  getAllUsers,
  getUserById,
  updateBio,
  updateAvatar,
  getFollowing,
  getFollowers,
  followUser,
  unfollowUser,
};
