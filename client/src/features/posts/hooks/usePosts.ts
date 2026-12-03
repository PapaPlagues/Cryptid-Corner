import { useCallback, useContext, useEffect } from "react";
import { usePostStore } from "@/features/posts/stores/posts.store.js";
import { ToastContext } from "@/shared/providers/ToastContext.js";

const usePosts = (limit = 20, userId: string | null = null) => {
  const posts = usePostStore((state) => state.posts);
  const getPosts = usePostStore((state) => state.getPosts);
  const getNextPage = usePostStore((state) => state.getNextPage);

  const deletePost = usePostStore((state) => state.deletePost);
  const setFeedType = usePostStore((state) => state.setFeedType);

  // Likes
  const likePost = usePostStore((state) => state.likePost);
  const unlikePost = usePostStore((state) => state.unlikePost);

  const isLoadingInit = usePostStore((state) => state.isLoadingInit);
  const isLoadingNextPage = usePostStore((state) => state.isLoadingNextPage);
  const isDeletingPost = usePostStore((state) => state.isDeletingPost);
  const isLoadingLike = usePostStore((state) => state.isLoadingLike);
  const feedType = usePostStore((state) => state.feedType);

  const hasNextPage = usePostStore((state) => state.hasNextPage);

  const { toastTemp } = useContext(ToastContext);

  const runWithToast = useCallback(
    async (
      action: () => Promise<void>,
      errorMessage: string,
      signal?: AbortSignal,
    ) => {
      try {
        await action();
      } catch (error) {
        if (signal?.aborted) return;
        void toastTemp(
          error instanceof Error ? error.message : errorMessage,
          true,
        );
      }
    },
    [toastTemp],
  );

  const refetchPosts = useCallback(
    () => runWithToast(() => getPosts(limit, userId), "Unable to fetch posts."),
    [getPosts, limit, runWithToast, userId],
  );

  const loadMore = useCallback(
    () =>
      runWithToast(
        () => getNextPage(limit, userId),
        "Unable to load more posts.",
      ),
    [getNextPage, limit, runWithToast, userId],
  );

  const deletePostWithToast = useCallback(
    (postId: string) =>
      runWithToast(() => deletePost(postId), "Unable to delete post."),
    [deletePost, runWithToast],
  );

  const toggleLike = useCallback(
    (postId: string, hasLiked: boolean) => {
      const updateLike = hasLiked ? unlikePost : likePost;
      void runWithToast(
        () => updateLike(postId),
        "Unable to update post like.",
      );
    },
    [likePost, runWithToast, unlikePost],
  );

  useEffect(() => {
    const controller = new AbortController();
    void runWithToast(
      () => getPosts(limit, userId, controller.signal),
      "Unable to fetch posts.",
      controller.signal,
    );

    return () => controller.abort();
  }, [getPosts, limit, runWithToast, userId]);

  return {
    posts,
    isLoadingInit,
    isLoadingNextPage,
    isDeletingPost,
    isLoadingLike,
    feedType,
    hasNextPage,
    deletePost: deletePostWithToast,
    setFeedType,
    toggleLike,
    refetchPosts,
    loadMore,
  };
};

export { usePosts };
