/**
 * TanStack Query hooks for AcceptOrders API.
 * Each hook encapsulates a single API endpoint with proper typing,
 * caching strategy, and error handling.
 */

"use client";

import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from "@tanstack/react-query";
import { api } from "./client";
import type {
  User,
  UserProfile,
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  Task,
  TaskListParams,
  CreateTaskRequest,
  Bid,
  CreateBidRequest,
  Escrow,
  EscrowStage,
  Review,
  Notification,
  Conversation,
  Message,
  PaginatedResponse,
} from "./types";

// ── Auth ──

export function useLogin() {
  return useMutation({
    mutationFn: (data: LoginRequest) =>
      api.post<AuthResponse>("/auth/login", data),
    onSuccess: (data) => {
      if (typeof window !== "undefined") {
        localStorage.setItem("access_token", data.tokens.access_token);
        localStorage.setItem("refresh_token", data.tokens.refresh_token);
      }
    },
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: (data: RegisterRequest) =>
      api.post<AuthResponse>("/auth/register", data),
    onSuccess: (data) => {
      if (typeof window !== "undefined") {
        localStorage.setItem("access_token", data.tokens.access_token);
        localStorage.setItem("refresh_token", data.tokens.refresh_token);
      }
    },
  });
}

export function useCurrentUser() {
  return useQuery({
    queryKey: ["user", "me"],
    queryFn: () => api.get<User>("/users/me"),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}

// ── Tasks ──

export function useTasks(params: TaskListParams = {}) {
  return useQuery({
    queryKey: ["tasks", params],
    queryFn: () =>
      api.get<PaginatedResponse<Task>>("/tasks", params as Record<string, string>),
    staleTime: 30 * 1000, // 30s per doc spec for lists
    placeholderData: (prev) => prev, // keep previous data while refetching
  });
}

export function useTask(taskId: string | undefined) {
  return useQuery({
    queryKey: ["task", taskId],
    queryFn: () => api.get<Task>(`/tasks/${taskId}`),
    enabled: !!taskId,
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateTaskRequest) =>
      api.post<Task>("/tasks", data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
}

// ── Bids ──

export function useBids(taskId: string) {
  return useQuery({
    queryKey: ["bids", taskId],
    queryFn: () => api.get<Bid[]>(`/tasks/${taskId}/bids`),
    staleTime: 15 * 1000,
  });
}

export function useMyBids() {
  return useQuery({
    queryKey: ["bids", "my"],
    queryFn: () => api.get<Bid[]>("/bids/my"),
    staleTime: 30 * 1000,
  });
}

export function useCreateBid() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateBidRequest) =>
      api.post<Bid>(`/tasks/${data.task_id}/bids`, data),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["bids", vars.task_id] });
      qc.invalidateQueries({ queryKey: ["bids", "my"] });
    },
  });
}

export function useAcceptBid() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (bidId: string) =>
      api.put<{ bid: Bid; escrow: Escrow; stages: EscrowStage[] }>(`/bids/${bidId}/accept`),
    onSuccess: (_, bidId) => {
      qc.invalidateQueries({ queryKey: ["bids"] });
      qc.invalidateQueries({ queryKey: ["escrow"] });
      qc.invalidateQueries({ queryKey: ["task"] });
      qc.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
}

// ── Escrow ──

export function useEscrow(taskId: string | undefined) {
  return useQuery({
    queryKey: ["escrow", taskId],
    queryFn: () => api.get<{ escrow: Escrow; stages: EscrowStage[] }>(`/escrows/${taskId}`),
    enabled: !!taskId,
    staleTime: 60 * 1000,
  });
}

export function useReleaseEscrow() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      escrowId,
      stageIndex,
    }: {
      escrowId: string;
      stageIndex: number;
    }) => api.post<EscrowStage>(`/escrows/${escrowId}/release`, { stage_index: stageIndex }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["escrow", vars.escrowId] });
    },
  });
}

// ── Reviews ──

export function useReviews(userId: string) {
  return useQuery({
    queryKey: ["reviews", userId],
    queryFn: () => api.get<Review[]>(`/reviews/${userId}`),
    staleTime: 5 * 60 * 1000,
  });
}

// ── Notifications ──

export function useNotifications() {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: () => api.get<Notification[]>("/notifications"),
    staleTime: 15 * 1000,
    refetchInterval: 30 * 1000, // poll every 30s
  });
}

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      api.patch<void>(`/notifications/${id}/read`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

// ── Freelancers ──

export function useFreelancers(params: Record<string, string> = {}) {
  return useQuery({
    queryKey: ["freelancers", params],
    queryFn: () =>
      api.get<PaginatedResponse<UserProfile>>("/freelancers", params),
    staleTime: 60 * 1000,
  });
}

export function useFreelancer(id: string | undefined) {
  return useQuery({
    queryKey: ["freelancer", id],
    queryFn: () => api.get<UserProfile>(`/freelancers/${id}`),
    enabled: !!id,
    staleTime: 10 * 60 * 1000, // 10 min — profiles change slowly
  });
}

// ── IM ──

export function useConversations() {
  return useQuery({
    queryKey: ["conversations"],
    queryFn: () => api.get<Conversation[]>("/im/conversations"),
    staleTime: 15 * 1000,
  });
}

export function useMessages(conversationId: string | undefined) {
  return useInfiniteQuery({
    queryKey: ["messages", conversationId],
    queryFn: ({ pageParam = 0 }) =>
      api.get<PaginatedResponse<Message>>(
        `/im/conversations/${conversationId}/messages?page=${pageParam}&page_size=50`
      ),
    getNextPageParam: (lastPage) => {
      const nextPage = lastPage.page + 1;
      return nextPage * lastPage.page_size < lastPage.total ? nextPage : undefined;
    },
    enabled: !!conversationId,
    initialPageParam: 0,
    staleTime: 30 * 1000,
  });
}
