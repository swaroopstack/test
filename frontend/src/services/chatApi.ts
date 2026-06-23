import { api } from "./apiClient";
import type { Conversation, FriendRequest, Message, User } from "../types";

export async function fetchConversations(): Promise<Conversation[]> {
  const { data } = await api.get<{ conversations: Conversation[] }>("/chat/list");
  return data.conversations;
}

export async function fetchConversation(id: string): Promise<Conversation> {
  const { data } = await api.get<{ conversation: Conversation }>(`/chat/${id}`);
  return data.conversation;
}

export async function createConversation(input: {
  type: "DIRECT" | "GROUP";
  memberIds: string[];
  name?: string;
  description?: string;
}): Promise<Conversation> {
  const { data } = await api.post<{ conversation: Conversation }>("/chat/create", input);
  return data.conversation;
}

export async function fetchMessages(conversationId: string, cursor?: string): Promise<Message[]> {
  const { data } = await api.get<{ messages: Message[] }>(`/messages/${conversationId}`, {
    params: cursor ? { cursor } : undefined,
  });
  return data.messages;
}

export async function editMessageRequest(id: string, content: string): Promise<Message> {
  const { data } = await api.put<{ message: Message }>(`/messages/${id}`, { content });
  return data.message;
}

export async function deleteMessageRequest(id: string): Promise<void> {
  await api.delete(`/messages/${id}`);
}

export async function searchUsers(query: string): Promise<User[]> {
  const { data } = await api.get<{ users: User[] }>("/users", { params: { search: query } });
  return data.users;
}

export async function fetchFriends(): Promise<User[]> {
  const { data } = await api.get<{ friends: User[] }>("/friends/list");
  return data.friends;
}

export async function fetchIncomingRequests(): Promise<FriendRequest[]> {
  const { data } = await api.get<{ requests: FriendRequest[] }>("/friends/requests");
  return data.requests;
}

export async function sendFriendRequestApi(receiverId: string): Promise<FriendRequest> {
  const { data } = await api.post<{ request: FriendRequest }>("/friends/request", { receiverId });
  return data.request;
}

export async function acceptFriendRequestApi(requestId: string): Promise<FriendRequest> {
  const { data } = await api.post<{ request: FriendRequest }>("/friends/accept", { requestId });
  return data.request;
}

export async function rejectFriendRequestApi(requestId: string): Promise<FriendRequest> {
  const { data } = await api.post<{ request: FriendRequest }>("/friends/reject", { requestId });
  return data.request;
}
