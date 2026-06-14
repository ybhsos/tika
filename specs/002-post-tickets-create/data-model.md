# 데이터 모델: POST /api/tickets (002-post-tickets-create)

**날짜**: 2026-05-17
**참조**: `docs/DATA_MODEL.md`, `src/server/db/schema.ts`

---

## 엔티티: Ticket

### 필드 정의

| 필드 | DB 타입 | TS 타입 | 입력 주체 | 생성 시 값 |
|------|---------|---------|----------|-----------|
| id | SERIAL PK | number | 시스템 | 자동 증가 |
| title | VARCHAR(200) NOT NULL | string | 사용자 (필수) | 요청값 |
| description | TEXT | string \| null | 사용자 (선택) | 요청값 \| null |
| status | VARCHAR(20) NOT NULL | TicketStatus | 시스템 고정 | `"BACKLOG"` |
| priority | VARCHAR(10) NOT NULL | TicketPriority | 사용자 (선택) | 요청값 \| `"MEDIUM"` |
| position | INTEGER NOT NULL | number | 시스템 계산 | `min(BACKLOG) − 1024` 또는 `0` |
| plannedStartDate | DATE | string \| null | 사용자 (선택) | 요청값 \| null |
| dueDate | DATE | string \| null | 사용자 (선택) | 요청값 \| null |
| startedAt | TIMESTAMP | Date \| null | 시스템 | `null` |
| completedAt | TIMESTAMP | Date \| null | 시스템 | `null` |
| createdAt | TIMESTAMP NOT NULL | Date | 시스템 | `now()` |
| updatedAt | TIMESTAMP NOT NULL | Date | 시스템 | `now()` |

### 비즈니스 규칙

1. `status`는 항상 `BACKLOG`로 고정 (사용자 입력 무시)
2. `position` = 빈 칼럼이면 `0`, 아니면 `min(BACKLOG position) − 1024`
3. `startedAt`, `completedAt`은 생성 시 반드시 `null`
4. `priority` 미입력 시 기본값 `"MEDIUM"` 적용
5. `dueDate`는 오늘 이후(오늘 포함) 날짜만 허용
6. `plannedStartDate`, `dueDate`는 `YYYY-MM-DD` 형식 강제

### 상태 및 우선순위 상수

```typescript
// src/shared/types/index.ts
export const TICKET_STATUS = {
  BACKLOG: 'BACKLOG',
  TODO: 'TODO',
  IN_PROGRESS: 'IN_PROGRESS',
  DONE: 'DONE',
} as const;

export const TICKET_PRIORITY = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
} as const;
```

---

## 요청 → 응답 데이터 흐름

```
POST Body (CreateTicketInput)
  title: string           ─────────────────→ tickets.title
  description?: string    ─────────────────→ tickets.description (null if omitted)
  priority?: TicketPriority ───────────────→ tickets.priority (MEDIUM if omitted)
  plannedStartDate?: string ───────────────→ tickets.planned_start_date (null if omitted)
  dueDate?: string        ─────────────────→ tickets.due_date (null if omitted)
                          시스템 계산
                          status = BACKLOG  → tickets.status
                          position = calc   → tickets.position
                          startedAt = null  → tickets.started_at
                          completedAt = null → tickets.completed_at
                          createdAt = now() → tickets.created_at
                          updatedAt = now() → tickets.updated_at

→ HTTP 201 + Ticket (전체 필드)
```

---

## 검증 스키마 (Zod)

위치: `src/shared/validations/ticket.ts`

```typescript
export const createTicketSchema = z.object({
  title: z.string({ required_error: '제목을 입력해주세요' })
    .min(1, '제목을 입력해주세요')
    .max(200, '제목은 200자 이내로 입력해주세요')
    .refine((val) => val.trim().length > 0, '제목을 입력해주세요'),
  description: z.string()
    .max(1000, '설명은 1000자 이내로 입력해주세요')
    .optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH'], {
    errorMap: () => ({ message: '우선순위는 LOW, MEDIUM, HIGH 중 선택해주세요' }),
  }).optional(),
  plannedStartDate: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD 형식으로 입력해주세요')  // ← 필수
    .optional(),
  dueDate: z.string()
    .optional()
    .refine(
      (val) => !val || val >= new Date().toISOString().split('T')[0],
      '종료예정일은 오늘 이후 날짜를 선택해주세요'
    ),
});
```

> **GAP-001**: 현재 `plannedStartDate`에 `.regex()` 없음 → 수정 필요

---

## 인덱스

| 인덱스 | 컬럼 | 용도 |
|--------|------|------|
| `idx_tickets_status_position` | (status, position) | position 계산 쿼리 최적화 |
| `idx_tickets_due_date` | (due_date) | 오버듀 필터 |
| `idx_tickets_completed_at` | (completed_at) | Done 24시간 필터 |
