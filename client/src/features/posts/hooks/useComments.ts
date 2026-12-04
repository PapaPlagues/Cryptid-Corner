import { useCommentStore } from "@/features/posts/stores/comment.store.js";
import { useCallback, useContext, useEffect } from "react";
import { ToastContext } from "@/shared/providers/ToastContext.js";
import type { Comment } from "@/shared/types/comment.types.js";

const EMPTY_COMMENTS: Comment[] = [];

const useComments = (postId: string) => {
  const comments = useCommentStore(
    (state) => state.commentsByPostId[postId] ?? EMPTY_COMMENTS,
  );
  const isLoadingComments = useCommentStore(
    (state) => state.isLoadingComments[postId] ?? false,
  );
  const isCreatingComment = useCommentStore(
    (state) => state.isCreatingComment[postId] ?? false,
  );

  const getComments = useCommentStore((state) => state.getComments);
  const createComment = useCommentStore((state) => state.createComment);
  const deleteComment = useCommentStore((state) => state.deleteComment);

  // Likes
  const likeComment = useCommentStore((state) => state.likeComment);
  const unlikeComment = useCommentStore((state) => state.unlikeComment);
  const { toastTemp } = useContext(ToastContext);

  const reportError = useCallback(
    (error: unknown, fallback: string) => {
      void toastTemp(
        error instanceof Error ? error.message : fallback,
        true,
      );
    },
    [toastTemp],
  );

  useEffect(() => {
    let isCurrent = true;
    const loadComments = async () => {
      try {
        await getComments(postId);
      } catch (error) {
        if (isCurrent) reportError(error, "Unable to load comments.");
      }
    };

    void loadComments();
    return () => {
      isCurrent = false;
    };
  }, [getComments, postId, reportError]);

  const deleteCommentWithToast = useCallback(
    async (commentId: string): Promise<boolean> => {
      try {
        await deleteComment(postId, commentId);
        return true;
      } catch (error) {
        reportError(error, "Unable to delete comment.");
        return false;
      }
    },
    [deleteComment, postId, reportError],
  );

  const toggleLike = useCallback(
    (commentId: string, hasLiked: boolean) => {
      const updateLike = hasLiked ? unlikeComment : likeComment;
      void updateLike(postId, commentId).catch((error: unknown) =>
        reportError(error, "Unable to update comment like."),
      );
    },
    [likeComment, postId, reportError, unlikeComment],
  );

  return {
    comments,
    isLoadingComments,
    isCreatingComment,
    createComment,
    deleteComment: deleteCommentWithToast,
    toggleLike,
  };
};

export { useComments };
