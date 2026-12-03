import { useCommentStore } from "@/features/posts/stores/comment.store.js";
import { useCallback, useContext, useEffect } from "react";
import { ToastContext } from "@/shared/providers/ToastContext.js";

const useComments = (postId: string) => {
  const comments = useCommentStore((state) => state.comments);
  const isLoadingComments = useCommentStore((state) => state.isLoadingComments);
  const isCreatingComment = useCommentStore((state) => state.isCreatingComment);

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
    async (commentId: string) => {
      try {
        await deleteComment(commentId);
      } catch (error) {
        reportError(error, "Unable to delete comment.");
      }
    },
    [deleteComment, reportError],
  );

  const toggleLike = useCallback(
    (commentId: string, hasLiked: boolean) => {
      const updateLike = hasLiked ? unlikeComment : likeComment;
      void updateLike(commentId).catch((error: unknown) =>
        reportError(error, "Unable to update comment like."),
      );
    },
    [likeComment, reportError, unlikeComment],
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
