import { UserProfileView } from "@/features/users/components/UserProfile/UserProfileView.js";
import { useUser } from "@/features/users/hooks/useUser.js";
import { usePosts } from "@/features/posts/hooks/usePosts.js";
import { useUserStore } from "@/features/users/stores/users.store.js";
import { useContext } from "react";
import { ToastContext } from "@/shared/providers/ToastContext.js";

type UserProfileContainerProps = {
  userId: string;
};

const UserProfileContainer = ({ userId }: UserProfileContainerProps) => {
  const followUser = useUserStore((state) => state.followUser);
  const unfollowUser = useUserStore((state) => state.unfollowUser);
  const isLoadingFollow = useUserStore((state) => state.isLoadingFollow);
  const { toastTemp } = useContext(ToastContext);

  const {
    user,
    isLoading: isLoadingUser,
    refetch: refetchUser,
  } = useUser(userId);

  const {
    posts,
    isLoadingInit,
    isLoadingNextPage,
    isDeletingPost,
    hasNextPage,
    isLoadingLike,
    deletePost,
    toggleLike,
    refetchPosts,
    loadMore,
  } = usePosts(10, userId);

  const handleFollowUser = async (userId: string) => {
    try {
      await followUser(userId);
      await refetchUser();
    } catch (error) {
      void toastTemp(
        error instanceof Error ? error.message : "Unable to follow user.",
        true,
      );
    }
  };

  const handleUnfollowUser = async (userId: string) => {
    try {
      await unfollowUser(userId);
      await refetchUser();
    } catch (error) {
      void toastTemp(
        error instanceof Error ? error.message : "Unable to unfollow user.",
        true,
      );
    }
  };

  return (
    <UserProfileView
      // User Info
      user={user}
      isLoadingUser={isLoadingUser}
      handleFollowUser={handleFollowUser}
      handleUnfollowUser={handleUnfollowUser}
      isLoadingFollow={isLoadingFollow}
      isDeletingPost={isDeletingPost}
      isLoadingLike={isLoadingLike}
      deletePost={deletePost}
      // User Posts
      posts={posts}
      isLoadingInit={isLoadingInit}
      isLoadingNextPage={isLoadingNextPage}
      hasNextPage={hasNextPage}
      toggleLike={toggleLike}
      refetchPosts={refetchPosts}
      loadMore={loadMore}
    />
  );
};

export { UserProfileContainer };
