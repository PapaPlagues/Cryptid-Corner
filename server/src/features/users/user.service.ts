import type { UserSelectPayload } from "./user.select.js";

type UserWithStatistics = Omit<UserSelectPayload, "_count"> & {
  followersCount: number;
  followingCount: number;
  postCount: number;
};

type FormattedUser = Omit<UserWithStatistics, "followers"> & {
  isFollowing: boolean;
};

const formatUser = (user: UserSelectPayload): FormattedUser => {
  const userFollowCounts = setStatistics(user);
  const userIsFollowing = setIsFollowing(userFollowCounts);
  return userIsFollowing;
};

const setStatistics = (user: UserSelectPayload): UserWithStatistics => {
  const { _count: count, ...baseUser } = user;
  const formattedUser = {
    ...baseUser,
    followersCount: count.followers,
    followingCount: count.following,
    postCount: count.posts,
  };
  return formattedUser;
};

const setIsFollowing = (user: UserWithStatistics): FormattedUser => {
  const { followers, ...baseUser } = user;
  return {
    ...baseUser,
    isFollowing: followers.length > 0,
  };
};

export { formatUser };
