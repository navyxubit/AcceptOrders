/**
 * API type definitions for AcceptOrders — aligned with docs/19_API接口设计.md
 * and docs/18_数据库设计.md. Shared between frontend and (eventually) generated
 * from OpenAPI spec.
 */

// ── Common ──

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

export interface ApiErrorResponse {
  code: number;
  message: string;
  request_id: string;
}

// ── User ──

export type AccountType = "EMPLOYER" | "FREELANCER";

export interface User {
  id: string;
  account_type: AccountType;
  email: string;
  display_name: string;
  avatar_url?: string;
  bio?: string;
  location?: string;
  languages: string[];
  verified: boolean;
  level: number;
  credit_score: number;
  member_tier: MemberTier;
  created_at: string;
}

export interface UserProfile extends User {
  completed_tasks: number;
  rating: number;
  review_count: number;
  response_time_hours: number;
  close_rate: number;
  on_time_delivery_rate: number;
  repeat_hire_rate: number;
  skills: string[];
  portfolio: PortfolioItem[];
  guarantees: Guarantee[];
}

export interface PortfolioItem {
  id: string;
  title: string;
  category: string;
  image_url: string;
  rating?: number;
  created_at: string;
}

export interface Guarantee {
  type: "completion" | "originality" | "after_sale";
  level: number;
  max_level: number;
  amount: number;
  currency: string;
}

// ── Auth ──

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  account_type: AccountType;
  email: string;
  password: string;
  display_name?: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  expires_in: number;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

// ── Membership ──

export type MemberTier = "NORMAL" | "VIP1" | "VIP2" | "SVIP1" | "SVIP2";

export interface Membership {
  tier: MemberTier;
  commission_rate: number;
  max_bid_amount: number;
  features: string[];
  expires_at?: string;
}

// ── Task ──

export type OrderType = "DOMESTIC" | "INTERNATIONAL";
export type TaskMode = "BID" | "FIXED_PRICE" | "HOURLY";
export type TaskStatus =
  | "DRAFT"
  | "PUBLISHED"
  | "BIDDING"
  | "IN_PROGRESS"
  | "DELIVERED"
  | "COMPLETED"
  | "CANCELLED"
  | "DISPUTED";

export type ReleasePattern = "4321" | "5050" | "full" | "custom";

export interface TaskCategory {
  id: string;
  name: string;
  subcategories: TaskSubcategory[];
}

export interface TaskSubcategory {
  id: string;
  name: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  category_id: string;
  category_name: string;
  subcategory_id: string;
  order_type: OrderType;
  mode: TaskMode;
  status: TaskStatus;

  budget: number;
  currency: string;
  release_pattern: ReleasePattern;

  employer_id: string;
  employer_name: string;
  employer_avatar?: string;

  bid_count: number;
  required_level: number;

  delivery_deadline_days: number;
  bidding_deadline?: string;
  acceptance_deadline_days?: number;

  tags: string[];
  attachments: Attachment[];

  requires_nda: boolean;
  created_at: string;
  updated_at: string;
}

export interface Attachment {
  id: string;
  filename: string;
  size_bytes: number;
  url: string;
}

export interface CreateTaskRequest {
  title: string;
  description: string;
  category_id: string;
  subcategory_id: string;
  order_type: OrderType;
  mode: TaskMode;
  budget: number;
  currency?: string;
  release_pattern: ReleasePattern;
  custom_release_stages?: ReleaseStage[];
  delivery_deadline_days: number;
  required_level: number;
  tags: string[];
  requires_nda: boolean;
}

export interface ReleaseStage {
  ratio: number; // 0-1
  label: string;
}

// ── Bid ──

export type BidStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "WITHDRAWN";

export interface Bid {
  id: string;
  task_id: string;
  task_title: string;
  freelancer_id: string;
  freelancer_name: string;
  freelancer_avatar?: string;
  freelancer_level: number;
  freelancer_credit_score: number;
  freelancer_rating: number;
  freelancer_review_count: number;

  amount: number;
  currency: string;
  duration_days: number;
  proposal: string;

  status: BidStatus;
  deposit_amount: number;
  deposit_frozen: boolean;

  created_at: string;
}

export interface CreateBidRequest {
  task_id: string;
  amount: number;
  duration_days: number;
  proposal: string;
}

// ── Escrow ──

export type EscrowStatus =
  | "PENDING_DEPOSIT"
  | "HELD"
  | "PARTIALLY_RELEASED"
  | "FULLY_RELEASED"
  | "REFUNDED"
  | "PARTIALLY_REFUNDED"
  | "DISPUTE_FROZEN"
  | "EXPIRED";

export type StageStatus = "released" | "held" | "frozen" | "pending";

export interface Escrow {
  id: string;
  task_id: string;
  employer_id: string;
  freelancer_id: string;
  total_amount: number;
  currency: string;
  commission: number;

  status: EscrowStatus;
  stages: EscrowStage[];

  amount_released: number;
  amount_remaining: number;

  created_at: string;
  updated_at: string;
}

export interface EscrowStage {
  ratio: number;
  label: string;
  status: StageStatus;
  amount: number;
  released_at?: string;
}

// ── Payment ──

export type PaymentChannel = "ALIPAY" | "WECHAT" | "PAYPAL" | "STRIPE" | "BANK_TRANSFER";

export interface PaymentOrder {
  id: string;
  channel: PaymentChannel;
  amount: number;
  currency: string;
  status: "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";
  channel_order_id?: string;
  created_at: string;
}

export interface Withdrawal {
  id: string;
  channel: PaymentChannel;
  amount: number;
  currency: string;
  fee: number;
  status: "PENDING" | "PROCESSING" | "SUCCESS" | "FAILED";
  created_at: string;
}

// ── Review ──

export interface Review {
  id: string;
  task_id: string;
  task_title: string;
  reviewer_id: string;
  reviewer_name: string;
  reviewee_id: string;
  rating: number; // 1-5
  comment: string;
  amount: number;
  currency: string;
  created_at: string;
}

// ── Notification ──

export type NotificationType =
  | "BID_RECEIVED"
  | "BID_ACCEPTED"
  | "BID_REJECTED"
  | "ESCROW_RELEASED"
  | "TASK_COMPLETED"
  | "REVIEW_RECEIVED"
  | "MESSAGE_RECEIVED"
  | "DISPUTE_FILED"
  | "SYSTEM";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  read: boolean;
  metadata?: Record<string, string>;
  created_at: string;
}

// ── IM ──

export interface Conversation {
  id: string;
  participant_id: string;
  participant_name: string;
  participant_avatar?: string;
  task_id?: string;
  task_title?: string;
  last_message?: Message;
  unread_count: number;
  updated_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  translated_content?: string;
  created_at: string;
}

// ── Deposit / Guarantee ──

export interface DepositAccount {
  user_id: string;
  available_balance: number;
  frozen_balance: number;
  escrow_balance: number;
  guarantees: DepositGuarantee[];
}

export interface DepositGuarantee {
  type: "completion" | "originality" | "after_sale";
  level: number;
  amount: number;
  currency: string;
}

// ── Config ──

export interface RateLimitConfig {
  bid_per_hour: number;
  bid_per_day: number;
  message_per_minute: number;
  task_publish_per_day: number;
}

// ── Page params ──

export interface TaskListParams {
  page?: number;
  page_size?: number;
  category_id?: string;
  status?: TaskStatus;
  order_type?: OrderType;
  mode?: TaskMode;
  min_budget?: number;
  max_budget?: number;
  sort?: string;
  q?: string;
}

export interface FreelancerListParams {
  page?: number;
  page_size?: number;
  skill?: string;
  min_level?: number;
  min_credit?: number;
  min_rating?: number;
  sort?: string;
  q?: string;
}
