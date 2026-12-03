import type { User } from "@/shared/types/user.types.js";
import type { Post } from "@/shared/types/post.types.js";
import { UserInfo } from "@/features/users/components/UserInfo.js";
import { UserPosts } from "@/features/users/components/UserPosts.js";
import { Scrollable } from "@/shared/components/Scrollable.js";

type UserProfileProps = {
  user: User | null;
  isLoadingUser: boolean;
  handleFollowUser: (userId: string) => Promise<void>;
  handleUnfollowUser: (userId: string) => Promise<void>;
  isLoadingFollow: boolean;
  posts: Post[];
  isDeletingPost: boolean;
  isLoadingLike: boolean;
  isLoadingInit: boolean;
  isLoadingNextPage: boolean;
  hasNextPage: boolean;
  deletePost: (postId: string) => Promise<void>;
  toggleLike: (postId: string, hasLiked: boolean) => void;
  refetchPosts: () => Promise<void>;
  loadMore: () => Promise<void>;
};

const UserProfileView = ({
  // User Info
  user,
  isLoadingUser,
  handleFollowUser,
  handleUnfollowUser,
  isLoadingFollow,
  isDeletingPost,
  // User Posts
  posts,
  hasNextPage,
  isLoadingInit,
  isLoadingNextPage,
  isLoadingLike,
  deletePost,
  toggleLike,
  refetchPosts,
  loadMore,
}: UserProfileProps) => {
  if (isLoadingUser) return <p>Loading profile...</p>;
  if (!user) return <p>User not found.</p>;

  return (
    <Scrollable
      className="frame-scrollbar flex flex-1 flex-col"
      hasMore={hasNextPage}
      isLoadingMore={isLoadingNextPage}
      onReachBottom={loadMore}
    >
      {/* User  */}
      <UserInfo
        user={user}
        handleFollowUser={handleFollowUser}
        handleUnfollowUser={handleUnfollowUser}
        isLoadingFollow={isLoadingFollow}
      />
      {/* Posts */}
      <UserPosts
        posts={posts}
        isLoadingInit={isLoadingInit}
        isLoadingNextPage={isLoadingNextPage}
        isDeletingPost={isDeletingPost}
        isLoadingLike={isLoadingLike}
        deletePost={deletePost}
        toggleLike={toggleLike}
        refetchPosts={refetchPosts}
      />
    </Scrollable>
  );
};

export { UserProfileView };
