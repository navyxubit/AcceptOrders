# 跨境接单平台 - API 接口设计

**文档版本：** v2.2
**章节归属：** 第十九章
**状态：** 技术设计 — API 规范

---

## 19.1 API 设计规范

### 19.1.1 URL 命名

```
基础路径:  /api/v1

资源命名:  复数名词，蛇形命名
示例:      /api/v1/tasks
           /api/v1/tasks/{task_id}/bids
           /api/v1/escrows/{escrow_id}/releases

RPC 风格:  /api/v1/escrows/{escrow_id}/freeze
           /api/v1/escrows/{escrow_id}/release
```

### 19.1.2 HTTP 方法

| 方法 | 语义 | 幂等 |
|------|------|------|
| `GET` | 查询资源 | ✅ |
| `POST` | 创建资源 | ❌ |
| `PUT` | 全量更新 | ✅ |
| `PATCH` | 部分更新 | ❌ |
| `DELETE` | 删除（软删除） | ✅ |

### 19.1.3 统一响应格式

```json
{
  "code": 0,
  "message": "success",
  "data": { },
  "request_id": "req_abc123"
}
```

### 19.1.4 错误码体系

| 区间 | 含义 | 示例 |
|------|------|------|
| 0 | 成功 | — |
| 1000~1999 | 参数错误 | 1001: 缺少必填参数 |
| 2000~2999 | 认证/授权 | 2001: Token 过期, 2002: 权限不足 |
| 3000~3999 | 业务规则 | 3001: 保证金不足, 3002: 状态不允许 |
| 4000~4999 | 资源不存在 | 4001: 任务不存在 |
| 5000~5999 | 系统错误 | 5000: 内部错误, 5001: 支付渠道异常 |

### 19.1.5 分页规范

```
请求:  GET /api/v1/tasks?page=1&page_size=20&sort=-created_at

响应:
{
  "code": 0,
  "data": {
    "items": [ ... ],
    "pagination": {
      "page": 1,
      "page_size": 20,
      "total": 156,
      "total_pages": 8
    }
  }
}
```

### 19.1.6 鉴权

所有 API（除登录/注册/公开信息）需要：

```
Authorization: Bearer {access_token}
```

- `access_token`：JWT，有效期 15 分钟
- `refresh_token`：有效期 7 天，用于刷新 access_token
- 大额操作（提现/修改安全设置）需附加 `X-2FA-Code` 头

---

## 19.2 核心 API 清单

### 19.2.1 用户与认证 `[User / Auth]`

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| `POST` | `/auth/register` | 用户注册 | ❌ |
| `POST` | `/auth/login` | 登录，返回 tokens | ❌ |
| `POST` | `/auth/refresh` | 刷新 access_token | ❌ (用 refresh_token) |
| `POST` | `/auth/logout` | 登出，撤销 refresh_token | ✅ |
| `POST` | `/auth/2fa/setup` | 设置二次验证 | ✅ |
| `GET` | `/users/me` | 获取当前用户信息 | ✅ |
| `PATCH` | `/users/me` | 更新个人信息 | ✅ |
| `POST` | `/users/me/kyc` | 提交实名认证 | ✅ |
| `GET` | `/users/me/kyc` | 查询认证状态 | ✅ |
| `GET` | `/users/me/balances` | 查询余额（可用/冻结/Escrow托管） | ✅ |
| `GET` | `/users/me/balance-transactions` | 余额变动流水 | ✅ |
| `GET` | `/users/{id}/profile` | 公开用户信息 | ❌ |
| `POST` | `/users/me/deactivate` | 申请注销 | ✅ |

### 19.2.2 会员 `[Member]`

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| `GET` | `/members/plans` | 套餐列表（含价格） | ❌ |
| `POST` | `/members/orders` | 购买会员 | ✅ |
| `GET` | `/members/me` | 当前会员状态 | ✅ |
| `GET` | `/members/me/orders` | 购买历史 | ✅ |
| `POST` | `/members/me/cancel-auto-renew` | 取消自动续费 | ✅ |

### 19.2.3 保证金 `[Deposit]`

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| `GET` | `/deposits/me` | 我的保证金账户（三保证） | ✅ |
| `POST` | `/deposits/recharge` | 缴纳/追加保证金 | ✅ |
| `GET` | `/deposits/me/logs` | 保证金变动流水 | ✅ |
| `POST` | `/deposits/me/withdraw` | 退还保证金（满足条件时） | ✅ |

### 19.2.4 任务 `[Task]`

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| `POST` | `/tasks` | 发布任务 | ✅ (雇主) |
| `GET` | `/tasks` | 任务列表（搜索/筛选） | ❌ |
| `GET` | `/tasks/{id}` | 任务详情 | ❌ |
| `PATCH` | `/tasks/{id}` | 更新任务（仅草稿/已发布） | ✅ (雇主) |
| `DELETE` | `/tasks/{id}` | 删除任务（软删除） | ✅ (雇主) |
| `POST` | `/tasks/{id}/publish` | 发布草稿任务 | ✅ (雇主) |
| `POST` | `/tasks/{id}/cancel` | 取消任务 | ✅ (雇主) |
| `GET` | `/tasks/me/employer` | 我发布的任务 | ✅ |
| `POST` | `/tasks/{id}/bids` | 投标 | ✅ (威客) |
| `GET` | `/tasks/{id}/bids` | 查看投标列表 | ✅ (雇主或威客本人) |
| `PUT` | `/tasks/{id}/bids/{bid_id}` | 更新投标内容 | ✅ (威客本人) |
| `POST` | `/tasks/{id}/bids/{bid_id}/select` | 选标（雇主选中） | ✅ (雇主) |
| `POST` | `/tasks/{id}/bids/{bid_id}/confirm` | 确认托管信息 | ✅ (威客) |
| `GET` | `/tasks/me/freelancer` | 我投标/中标的任务 | ✅ |

### 19.2.5 交付 `[Delivery]`

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| `POST` | `/tasks/{id}/deliveries` | 提交交付物 | ✅ (威客) |
| `GET` | `/tasks/{id}/deliveries` | 交付历史 | ✅ |
| `POST` | `/deliveries/{id}/accept` | 验收通过 | ✅ (雇主) |
| `POST` | `/deliveries/{id}/reject` | 验收拒绝（附理由） | ✅ (雇主) |
| `POST` | `/tasks/{id}/extensions` | 申请延期 | ✅ (威客) |
| `PUT` | `/extensions/{id}` | 审核延期（同意/拒绝） | ✅ (雇主) |
| `POST` | `/deliveries/{id}/preview` | 提交交付预览 | ✅ (威客) |

### 19.2.6 Escrow `[Escrow]`

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| `POST` | `/escrows` | 创建 Escrow 托管（雇主付款后自动触发） | 系统 |
| `GET` | `/escrows/{id}` | 查询 Escrow 状态 | ✅ |
| `POST` | `/escrows/{id}/confirm` | 威客确认托管金额和释放比例 | ✅ (威客) |
| `POST` | `/escrows/{id}/release` | 触发资金释放 | ✅ (雇主验收后) |
| `POST` | `/escrows/{id}/refund` | 触发退款 | ✅ (雇主/系统) |
| `POST` | `/escrows/{id}/freeze` | 纠纷冻结 | ✅ (系统/仲裁) |
| `POST` | `/escrows/{id}/unfreeze` | 纠纷解冻 | ✅ (系统/仲裁) |
| `GET` | `/escrows/{id}/releases` | 释放记录列表 | ✅ |
| `GET` | `/escrows/{id}/history` | 状态变更历史 | ✅ |

### 19.2.7 支付 `[Payment]`

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| `POST` | `/payments/orders` | 创建支付订单 | ✅ |
| `GET` | `/payments/orders/{id}` | 查询支付状态 | ✅ |
| `POST` | `/payments/callback/{channel}` | 支付渠道回调（Webhook） | HMAC 签名 |
| `POST` | `/withdrawals` | 申请提现 | ✅ |
| `GET` | `/withdrawals` | 提现记录 | ✅ |
| `GET` | `/exchange-rate` | 查询当前平台汇率 | ❌ |

### 19.2.8 评价 `[Review]`

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| `POST` | `/tasks/{id}/reviews` | 提交评价 | ✅ |
| `GET` | `/users/{id}/reviews` | 用户评价列表 | ❌ |
| `POST` | `/reviews/{id}/appeal` | 评价申诉 | ✅ |
| `GET` | `/users/{id}/credit` | 信誉分与等级 | ❌ |

### 19.2.9 仲裁 `[Arbitration]`

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| `POST` | `/arbitrations` | 发起仲裁 | ✅ |
| `GET` | `/arbitrations/{id}` | 仲裁详情 | ✅ |
| `POST` | `/arbitrations/{id}/evidences` | 提交举证材料 | ✅ |
| `GET` | `/arbitrations/{id}/evidences` | 查看举证材料 | ✅ |
| `POST` | `/arbitrations/{id}/verdict` | 提交裁决（仲裁员） | ✅ (仲裁员) |
| `POST` | `/arbitrations/{id}/appeal` | 申诉 | ✅ |
| `GET` | `/arbitrations/me` | 我的仲裁列表 | ✅ |

### 19.2.10 通知 `[Notification]`

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| `GET` | `/notifications` | 通知列表 | ✅ |
| `POST` | `/notifications/read` | 批量标记已读 | ✅ |
| `GET` | `/notifications/unread-count` | 未读数量 | ✅ |
| `PATCH` | `/notifications/settings` | 通知偏好设置 | ✅ |

### 19.2.11 IM `[IM]`

| 协议 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| `WSS` | `/ws/im?token={jwt}` | WebSocket 长连接 | JWT in query |
| `GET` | `/conversations` | 会话列表 | ✅ |
| `GET` | `/conversations/{id}/messages` | 消息历史 | ✅ |
| `POST` | `/messages/{id}/report` | 举报消息 | ✅ |

### 19.2.12 客服工单 `[Ticket]`

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| `POST` | `/tickets` | 创建工单 | ✅ |
| `GET` | `/tickets` | 我的工单列表 | ✅ |
| `GET` | `/tickets/{id}` | 工单详情（含消息） | ✅ |
| `POST` | `/tickets/{id}/messages` | 追加工单消息 | ✅ |
| `POST` | `/tickets/{id}/close` | 关闭工单 | ✅ |

### 19.2.13 公共 `[Public]`

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| `GET` | `/categories` | 类目树 | ❌ |
| `GET` | `/skills` | 技能标签列表 | ❌ |
| `GET` | `/configs/public` | 公开配置（佣金率/套餐价格等） | ❌ |
| `GET` | `/languages` | 支持语言列表 | ❌ |

---

## 19.3 核心 API 详细设计

### 19.3.1 任务发布

```
POST /api/v1/tasks

Request:
{
  "title": "电商LOGO设计",
  "description": "需要设计一个...",
  "task_type": "BID",
  "order_type": "INTERNATIONAL",
  "category_l1": "C01",
  "category_l2": "LOGO设计",
  "budget_fixed": 1000.00,
  "currency": "CNY",
  "bid_deadline": "2026-06-15T23:59:59Z",
  "delivery_deadline": "2026-07-01T23:59:59Z",
  "required_level": 2,
  "tags": ["LOGO","电商","简约"],
  "is_nda": false,
  "attachments": [
    { "name": "参考.png", "url": "https://..." }
  ],
  "delivery_requirements": "需交付PNG+AI源文件",
  "release_pattern": "4321"
}

Response (201):
{
  "code": 0,
  "data": {
    "task_id": "123456",
    "status": "PUBLISHED",
    "created_at": "2026-06-01T10:00:00Z"
  }
}
```

### 19.3.2 投标

```
POST /api/v1/tasks/123456/bids

Request:
{
  "bid_amount": 950.00,
  "proposal": "我有5年LOGO设计经验，曾为...",
  "duration_days": 14
}

Response (201):
{
  "code": 0,
  "data": {
    "bid_id": "789",
    "freeze_amount": 50.00,   // 投标冻结金额
    "status": "PENDING"
  }
}

Errors:
  3001: 保证金余额不足
  3003: 威客等级不足
  3004: 不满足国际单准入条件
```

### 19.3.3 Escrow 释放

```
POST /api/v1/escrows/123/release

Request:
{
  "delivery_id": 456,
  "release_ratio": 0.40          // 对应于 release_pattern 的当前阶段
}

Response:
{
  "code": 0,
  "data": {
    "release_id": 789,
    "release_amount": 400.00,
    "commission": 20.00,         // 5%佣金
    "freelancer_net": 380.00,
    "escrow_status": "PARTIALLY_RELEASED",
    "amount_released": 400.00,
    "amount_remaining": 600.00
  }
}

Errors:
  3002: Escrow 状态不允许释放
  3005: 验收时限未到
```

### 19.3.4 支付回调（幂等）

```
POST /api/v1/payments/callback/alipay

Headers:
  X-Alipay-Signature: {HMAC-SHA256}

Request:
{
  "channel": "ALIPAY",
  "channel_order_id": "ALIP202606011234",
  "status": "SUCCESS",
  "amount": 1000.00,
  "paid_at": "2026-06-01T10:05:00Z"
}

Response:
{
  "code": 0,
  "message": "ok"
}

幂等保证: channel_order_id 唯一约束
```

### 19.3.5 WebSocket IM 协议

```
Client → Server (发送消息):
{
  "type": "message",
  "payload": {
    "conversation_id": 123,
    "msg_type": "TEXT",
    "content": "请问LOGO的颜色有偏好吗？",
    "client_msg_id": "uuid-abc"   // 客户端生成，去重用
  }
}

Server → Client (消息送达确认):
{
  "type": "ack",
  "payload": {
    "client_msg_id": "uuid-abc",
    "message_id": 456789,
    "status": "SENT",
    "created_at": "2026-06-01T10:10:00Z"
  }
}

Server → Client (新消息推送):
{
  "type": "new_message",
  "payload": {
    "conversation_id": 123,
    "message_id": 456790,
    "sender_id": 42,
    "sender_nickname": "设计师小王",
    "msg_type": "TEXT",
    "content": "偏向蓝色系，简约风格",
    "created_at": "2026-06-01T10:11:00Z"
  }
}

Server → Client (系统消息):
{
  "type": "system",
  "payload": {
    "conversation_id": 123,
    "event": "ESCROW_DEPOSITED",
    "content": "雇主已完成 ¥1,000 资金托管，请在48小时内确认并开始工作",
    "reference_id": 123,
    "created_at": "2026-06-01T10:05:00Z"
  }
}
```

---

## 19.4 鉴权与安全

### 19.4.1 JWT 结构

```json
{
  "sub": "user_id_123",
  "type": "FREELANCER",
  "security_lvl": 3,
  "iat": 1717200000,
  "exp": 1717200900,
  "jti": "unique-token-id"
}
```

### 19.4.2 API 限流

| 端点类型 | 限制 | 说明 |
|---------|------|------|
| 全局 | 100 req/min per user | 基础限流 |
| `/auth/login` | 10 req/min per IP | 防暴力破解 |
| `/tasks POST` | 10 req/hour per user | 防刷任务 |
| `/tasks/{id}/bids POST` | 30 req/hour per user | 防刷投标 |
| `/ws/im` | 20 msg/min per user | IM 限流 |

### 19.4.3 大额操作二次验证

| 操作 | 触发条件 | 验证方式 |
|------|---------|---------|
| 提现 | 金额 > ¥5,000 | 短信/邮箱验证码 |
| Escrow 托管 | 金额 > ¥10,000 | 短信/邮箱验证码 |
| 修改安全设置 | 任何 | 二次验证 |

---

## 文档关联

本章节与以下独立文档关联：
- [16_技术架构设计](./16_技术架构设计.md) - 通信架构
- [18_数据库设计](./18_数据库设计.md) - 表结构与 API 对应
- [14_API开放平台](./14_API开放平台.md) - 开放 API 的 OAuth 2.0
- [15_系统配置中心](./15_系统配置中心.md) - API 限流配置
