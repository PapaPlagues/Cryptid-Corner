import { create } from "zustand";
import {
  fetchComments,
  createComment as createCommentRequest,
  deleteComment as deleteCommentRequest,
  createCommentLike as createCommentLikeRequest,
  deleteCommentLike as deleteCommentLikeRequest,
} from "@/features/posts/api/posts.api.js";
import type { Comment } from "@/shared/types/comment.types.js";

type CommentsResponse = {
  comments: Comment[];
};

type CommentState = {
  commentsByPostId: Record<string, Comment[]>;
  commentRequestIds: Record<string, number>;
  commentVersions: Record<string, number>;

  isLoadingComments: Record<string, boolean>;
  isCreatingComment: Record<string, boolean>;
  isDeletingComment: Record<string, boolean>;
  isLoadingCommentLike: Record<string, boolean>;

  getComments: (postId: string) => Promise<void>;
  createComment: (postId: string, content: string) => Promise<void>;
  deleteComment: (postId: string, commentId: string) => Promise<void>;
  likeComment: (postId: string, commentId: string) => Promise<void>;
  unlikeComment: (postId: string, commentId: string) => Promise<void>;
};

const useCommentStore = create<CommentState>((set, get) => ({
  commentsByPostId: {},
  commentRequestIds: {},
  commentVersions: {},

  isLoadingComments: {},
  isCreatingComment: {},
  isDeletingComment: {},
  isLoadingCommentLike: {},

  getComments: async (postId) => {
    const requestId = (get().commentRequestIds[postId] ?? 0) + 1;
    const commentsVersion = get().commentVersions[postId] ?? 0;

    set((state) => ({
      isLoadingComments: { ...state.isLoadingComments, [postId]: true },
      commentRequestIds: {
        ...state.commentRequestIds,
        [postId]: requestId,
      },
      commentVersions: {
        ...state.commentVersions,
        [postId]: commentsVersion,
      },
    }));

    try {
      const data: CommentsResponse = await fetchComments(postId);
      const state = get();
      if (
        state.commentRequestIds[postId] !== requestId ||
        state.commentVersions[postId] !== commentsVersion
      ) {
        return;
      }

      set((currentState) => ({
        commentsByPostId: {
          ...currentState.commentsByPostId,
          [postId]: data.comments,
        },
      }));
    } catch (error) {
      const state = get();
      if (
        state.commentRequestIds[postId] !== requestId ||
        state.commentVersions[postId] !== commentsVersion
      ) {
        return;
      }
      throw error;
    } finally {
      if (get().commentRequestIds[postId] === requestId) {
        set((state) => ({
          isLoadingComments: {
            ...state.isLoadingComments,
            [postId]: false,
          },
        }));
      }
    }
  },

  createComment: async (postId, content) => {
    set((state) => ({
      isCreatingComment: { ...state.isCreatingComment, [postId]: true },
    }));

    try {
      const comment = await createCommentRequest(postId, content);

      set((state) => ({
        commentsByPostId: {
          ...state.commentsByPostId,
          [postId]: [...(state.commentsByPostId[postId] ?? []), comment],
        },
        commentVersions: {
          ...state.commentVersions,
          [postId]: (state.commentVersions[postId] ?? 0) + 1,
        },
      }));
    } finally {
      set((state) => ({
        isCreatingComment: { ...state.isCreatingComment, [postId]: false },
      }));
    }
  },

  deleteComment: async (postId, commentId) => {
    set((state) => ({
      isDeletingComment: { ...state.isDeletingComment, [postId]: true },
    }));

    try {
      await deleteCommentRequest(commentId);

      set((state) => ({
        commentsByPostId: {
          ...state.commentsByPostId,
          [postId]: (state.commentsByPostId[postId] ?? []).filter(
            (comment) => comment.id !== commentId,
          ),
        },
        commentVersions: {
          ...state.commentVersions,
          [postId]: (state.commentVersions[postId] ?? 0) + 1,
        },
      }));
    } finally {
      set((state) => ({
        isDeletingComment: { ...state.isDeletingComment, [postId]: false },
      }));
    }
  },

  likeComment: async (postId, commentId) => {
    set((state) => ({
      isLoadingCommentLike: {
        ...state.isLoadingCommentLike,
        [postId]: true,
      },
    }));

    try {
      const updatedComment = await createCommentLikeRequest(commentId);

      set((state) => ({
        commentsByPostId: {
          ...state.commentsByPostId,
          [postId]: (state.commentsByPostId[postId] ?? []).map((comment) =>
            comment.id === commentId ? updatedComment : comment,
          ),
        },
        commentVersions: {
          ...state.commentVersions,
          [postId]: (state.commentVersions[postId] ?? 0) + 1,
        },
      }));
    } finally {
      set((state) => ({
        isLoadingCommentLike: {
          ...state.isLoadingCommentLike,
          [postId]: false,
        },
      }));
    }
  },

  unlikeComment: async (postId, commentId) => {
    set((state) => ({
      isLoadingCommentLike: {
        ...state.isLoadingCommentLike,
        [postId]: true,
      },
    }));

    try {
      const updatedComment = await deleteCommentLikeRequest(commentId);

      set((state) => ({
        commentsByPostId: {
          ...state.commentsByPostId,
          [postId]: (state.commentsByPostId[postId] ?? []).map((comment) =>
            comment.id === commentId ? updatedComment : comment,
          ),
        },
        commentVersions: {
          ...state.commentVersions,
          [postId]: (state.commentVersions[postId] ?? 0) + 1,
        },
      }));
    } finally {
      set((state) => ({
        isLoadingCommentLike: {
          ...state.isLoadingCommentLike,
          [postId]: false,
        },
      }));
    }
  },
}));

export { useCommentStore };
