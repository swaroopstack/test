export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  avatar: string | null;
  bio: string | null;
  statusMessage: string | null;
  isOnline: boolean;
  lastSeenAt: string;
  createdAt: string;
}

export interface FriendRequest {
  id: string;
  senderId: string;
  receiverId: string;
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  createdAt: string;
  sender?: Pick<User, "id" | "username" | "name" | "avatar">;
  receiver?: Pick<User, "id" | "username" | "name" | "avatar">;
}

export type ConversationType = "DIRECT" | "GROUP";

export interface ConversationMember {
  id: string;
  conversationId: string;
  userId: string;
  role: "MEMBER" | "ADMIN";
  joinedAt: string;
  lastReadAt: string;
  user: Pick<User, "id" | "name" | "username" | "avatar" | "isOnline" | "lastSeenAt">;
}

export interface Conversation {
  id: string;
  type: ConversationType;
  name: string | null;
  avatar: string | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  members: ConversationMember[];
  messages?: Message[]; // present (length<=1) when loaded via the list endpoint
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  type: "TEXT" | "IMAGE" | "FILE" | "SYSTEM";
  replyToId: string | null;
  isEdited: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  sender: Pick<User, "id" | "name" | "username" | "avatar">;
  replyTo?: { id: string; content: string; senderId: string } | null;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}
