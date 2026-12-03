import { request } from "@/shared/services/request.js";

const fetchChats = async (signal?: AbortSignal) => {
  const data = await request("api/chats", {
    mode: "cors",
    method: "GET",
    signal,
  });
  return data.chats;
};

const fetchPublicChats = async (signal?: AbortSignal) => {
  const data = await request("api/chats-public", {
    mode: "cors",
    method: "GET",
    signal,
  });
  return data.chats;
};

const postChats = async (name: string | null, userIds: string[]) => {
  const data = await request("api/chats", {
    mode: "cors",
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, userIds }),
  });
  return data;
};

const fetchChat = async (chatId: string, signal?: AbortSignal) => {
  const data = await request(`api/chats/${chatId}`, {
    mode: "cors",
    method: "GET",
    signal,
  });
  return data;
};

const fetchChatMetadata = async (chatId: string, signal?: AbortSignal) => {
  const data = await request(`api/chats/${chatId}`, {
    mode: "cors",
    method: "GET",
    signal,
  });
  return data;
};

const patchChat = async (chatId: string, name: string | null) => {
  const data = await request(`api/chats/${chatId}`, {
    mode: "cors",
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name,
    }),
  });
  return data;
};

const deleteChat = async (chatId: string) => {
  const data = await request(`api/chats/${chatId}`, {
    mode: "cors",
    method: "DELETE",
  });
  return data;
};

const fetchChatMessages = async (chatId: string, signal?: AbortSignal) => {
  const data = await request(`api/chats/${chatId}/messages`, {
    mode: "cors",
    method: "GET",
    signal,
  });
  return data;
};

export {
  fetchChats,
  fetchPublicChats,
  postChats,
  fetchChat,
  fetchChatMetadata,
  patchChat,
  deleteChat,
  fetchChatMessages,
};
