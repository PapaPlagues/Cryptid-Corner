import { create } from "zustand";
import {
  fetchPosts,
  createPost as createPostRequest,
  deletePost as deletePostRequest,
  createPostLike as createPostLikeRequest,
  deletePostLike as deletePostLikeRequest,
  fetchPostsFeed,
} from "@/features/posts/api/posts.api.js";
import type { Post } from "@/shared/types/post.types.js";
import type { CreatePostData } from "../api/posts.api.js";

type PostsResponse = {
  posts: Post[];
  meta: {
    hasNextPage: boolean;
    endCursor: string | null;
  };
};

type FeedType = "all" | "following";

type PostState = {
  posts: Post[];
  hasNextPage: boolean;
  endCursor: string | null;
  isLoadingInit: boolean;
  isLoadingNextPage: boolean;
  isCreatingPost: boolean;
  isDeletingPost: boolean;
  isLoadingLike: boolean;
  feedType: FeedType;

  fetchData: (
    signal: AbortSignal | undefined,
    cursor: string | null,
    limit: number,
    userId?: string | null,
  ) => Promise<PostsResponse>;
  getPosts: (
    limit?: number,
    userId?: string | null,
    signal?: AbortSignal,
  ) => Promise<void>;
  getNextPage: (limit?: number, userId?: string | null) => Promise<void>;
  createPost: (postData: CreatePostData) => Promise<void>;
  deletePost: (postId: string) => Promise<void>;
  likePost: (postId: string) => Promise<void>;
  unlikePost: (postId: string) => Promise<void>;
  incrementCommentCount: (postId: string) => void;
  decrementCommentCount: (postId: string) => void;
  setFeedType: (feedType: FeedType) => void;
};

const usePostStore = create<PostState>((set, get) => ({
  posts: [],
  hasNextPage: false,
  endCursor: null,
  isLoadingInit: false,
  isLoadingNextPage: false,
  isCreatingPost: false,
  isDeletingPost: false,
  isLoadingLike: false,
  feedType: "all",

  fetchData: (signal, cursor, limit, userId = null) => {
    if (userId) {
      return fetchPosts(signal, cursor, limit, userId);
    }
    const { feedType } = get();

    if (feedType === "following") {
      return fetchPostsFeed(signal, cursor, limit);
    }

    return fetchPosts(signal, cursor, limit);
  },

  getPosts: async (limit = 20, userId = null, signal) => {
    set({ isLoadingInit: true });
    const { fetchData } = get();

    try {
      const data = await fetchData(signal, null, limit, userId);
      if (signal?.aborted) return;
      set({
        posts: data.posts,
        hasNextPage: data.meta.hasNextPage,
        endCursor: data.meta.endCursor,
      });
    } finally {
      if (!signal?.aborted) set({ isLoadingInit: false });
    }
  },

  getNextPage: async (limit = 20, userId = null) => {
    const { endCursor, hasNextPage, isLoadingNextPage } = get();
    if (!hasNextPage || !endCursor || isLoadingNextPage) return;
    set({ isLoadingNextPage: true });
    const { fetchData } = get();
    try {
      const data: PostsResponse = await fetchData(
        undefined,
        endCursor,
        limit,
        userId,
      );

      set((state) => ({
        posts: [...state.posts, ...data.posts],
        hasNextPage: data.meta.hasNextPage,
        endCursor: data.meta.endCursor,
      }));
    } finally {
      set({ isLoadingNextPage: false });
    }
  },

  // use FormData when adding images
  createPost: async (postData) => {
    set({ isCreatingPost: true });

    try {
      const post = await createPostRequest(postData);

      set((state) => ({
        posts: [post, ...state.posts],
      }));
    } finally {
      set({ isCreatingPost: false });
    }
  },

  deletePost: async (postId) => {
    set({ isDeletingPost: true });

    try {
      await deletePostRequest(postId);

      set((state) => ({
        posts: state.posts.filter((post) => post.id !== postId),
      }));
    } finally {
      set({ isDeletingPost: false });
    }
  },

  likePost: async (postId) => {
    set({ isLoadingLike: true });

    try {
      const updatedPost = await createPostLikeRequest(postId);

      set((state) => ({
        posts: state.posts.map((post) =>
          post.id === postId ? updatedPost : post,
        ),
      }));
    } finally {
      set({ isLoadingLike: false });
    }
  },

  unlikePost: async (postId) => {
    set({ isLoadingLike: true });

    try {
      const updatedPost = await deletePostLikeRequest(postId);

      set((state) => ({
        posts: state.posts.map((post) =>
          post.id === postId ? updatedPost : post,
        ),
      }));
    } finally {
      set({ isLoadingLike: false });
    }
  },

  incrementCommentCount: (postId) => {
    set((state) => ({
      posts: state.posts.map((post) =>
        post.id === postId
          ? { ...post, commentCount: post.commentCount + 1 }
          : post,
      ),
    }));
  },

  decrementCommentCount: (postId) => {
    set((state) => ({
      posts: state.posts.map((post) =>
        post.id === postId
          ? { ...post, commentCount: Math.max(0, post.commentCount - 1) }
          : post,
      ),
    }));
  },

  setFeedType: (feedType) => {
    set({ feedType });
  },
}));

export { usePostStore };
