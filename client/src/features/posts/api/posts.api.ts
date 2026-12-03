import { request } from "@/shared/services/request.js";

export type CreatePostData = {
  content: string;
  media?: File;
};

const fetchPosts = async (
  signal?: AbortSignal,
  cursor: string | null = null,
  limit = 20,
  userId: string | null = null,
) => {
  const params = new URLSearchParams();

  params.append("limit", String(limit));

  if (cursor) params.append("cursor", cursor);
  if (userId) params.append("userId", userId);

  const data = await request(`api/posts?${params.toString()}`, {
    method: "GET",
    signal,
  });
  return data;
};

const fetchPostsFeed = async (
  signal?: AbortSignal,
  cursor: string | null = null,
  limit = 20,
) => {
  const params = new URLSearchParams();
  params.append("limit", String(limit));

  if (cursor) params.append("cursor", cursor);
  const data = await request(`api/posts/feed?${params.toString()}`, {
    method: "GET",
    signal,
  });
  return data;
};

const createPost = async (postData: CreatePostData) => {
  const formData = new FormData();
  formData.append("content", postData.content);
  if (postData.media) formData.append("media", postData.media);

  const data = await request(`api/posts`, {
    method: "POST",
    body: formData,
  });
  return data;
};

const deletePost = async (postId: string, signal?: AbortSignal) => {
  const data = await request(`api/posts/${postId}`, {
    method: "DELETE",
    signal,
  });
  return data;
};

// Likes
const createPostLike = async (postId: string, signal?: AbortSignal) => {
  const data = await request(`api/posts/${postId}/likes`, {
    method: "POST",
    signal,
  });
  return data;
};

const deletePostLike = async (postId: string, signal?: AbortSignal) => {
  const data = await request(`api/posts/${postId}/likes`, {
    method: "DELETE",
    signal,
  });
  return data;
};

// Comments
const fetchComments = async (postId: string, signal?: AbortSignal) => {
  const data = await request(`api/posts/${postId}/comments`, {
    method: "GET",
    signal,
  });
  return data;
};

const createComment = async (
  postId: string,
  content: string,
  signal?: AbortSignal,
) => {
  const data = await request(`api/posts/${postId}/comments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ content }),
    signal,
  });
  return data;
};

const createCommentLike = async (commentId: string, signal?: AbortSignal) => {
  const data = await request(`api/comments/${commentId}/likes`, {
    method: "POST",
    signal,
  });
  return data;
};

const deleteCommentLike = async (commentId: string, signal?: AbortSignal) => {
  const data = await request(`api/comments/${commentId}/likes`, {
    method: "DELETE",
    signal,
  });
  return data;
};

const deleteComment = async (commentId: string, signal?: AbortSignal) => {
  const data = await request(`api/comments/${commentId}`, {
    method: "DELETE",
    signal,
  });
  return data;
};

export {
  fetchPosts,
  fetchPostsFeed,
  createPost,
  deletePost,
  createPostLike,
  deletePostLike,
  fetchComments,
  createComment,
  createCommentLike,
  deleteCommentLike,
  deleteComment,
};
