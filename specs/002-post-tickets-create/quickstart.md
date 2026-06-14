# Quickstart: POST /api/tickets 구현 가이드

**날짜**: 2026-05-17
**예상 소요 시간**: 1시간 (구현 완료, 테스트 작성 위주)

---

## 현재 상태

| 단계 | 파일 | 상태 |
|------|------|------|
| 1 | `src/shared/errors/index.ts` | ✅ 완료 |
| 2 | `src/shared/validations/ticket.ts` | ⚠️ GAP-001 수정 필요 |
| 3 | `src/server/services/ticketService.ts` | ✅ 완료 |
| 4 | `app/api/tickets/route.ts` | ✅ 완료 |
| 5 | `__tests__/services/ticketService.test.ts` | ❌ 미작성 |
| 6 | `__tests__/api/tickets.test.ts` | ❌ 미작성 |

---

## Step 1: GAP-001 수정 — plannedStartDate 정규식 추가 (5분)

`src/shared/validations/ticket.ts`의 `createTicketSchema`에서:

```typescript
// 변경 전
plannedStartDate: z.string().optional(),

// 변경 후
plannedStartDate: z.string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD 형식으로 입력해주세요')
  .optional(),
```

검증: `npx tsc --noEmit`

---

## Step 2: 서비스 테스트 작성 (RED) — 40분

**파일**: `__tests__/services/ticketService.test.ts`

```typescript
/** @jest-environment node */
import { ticketService } from '@/server/services/ticketService';
import { db } from '@/server/db';
import { tickets } from '@/server/db/schema';

// 각 테스트 후 DB 초기화
afterEach(async () => {
  await db.delete(tickets);
});
```

**작성할 테스트 케이스** (TEST_CASES.md TC-API-001 기준):

| TC ID | 설명 | 핵심 검증 |
|-------|------|----------|
| 001-1 | 필수 필드만으로 생성 | status=BACKLOG, priority=MEDIUM |
| 001-2 | 전체 필드로 생성 | 모든 필드 반영 |
| 001-10 | position 자동 할당 | 연속 생성 시 나중이 더 작은 position |
| 001-11 | startedAt/completedAt 초기값 | 생성 시 모두 null |

→ `npm run test -- __tests__/services/ticketService.test.ts` 실행 → **RED 확인**

---

## Step 3: 검증 스키마 단위 테스트 작성 (RED) — 20분

**파일**: `__tests__/api/tickets.test.ts` (또는 별도 `__tests__/validations/ticket.test.ts`)

**작성할 테스트 케이스**:

| TC ID | 입력 | 기대 결과 |
|-------|------|-----------|
| 001-3 | `{}` (title 없음) | 400 + "제목을 입력해주세요" |
| 001-4 | `{ title: "" }` | 400 + "제목을 입력해주세요" |
| 001-5 | `{ title: "   " }` | 400 + "제목을 입력해주세요" |
| 001-6 | `{ title: "a".repeat(201) }` | 400 + "제목은 200자 이내로 입력해주세요" |
| 001-7 | `{ title: "ok", description: "a".repeat(1001) }` | 400 + "설명은 1000자 이내로 입력해주세요" |
| 001-8 | `{ title: "ok", priority: "URGENT" }` | 400 + "우선순위는 LOW, MEDIUM, HIGH 중 선택해주세요" |
| 001-9 | `{ title: "ok", dueDate: "2020-01-01" }` | 400 + "종료예정일은 오늘 이후 날짜를 선택해주세요" |

---

## Step 4: GREEN — 구현 확인

구현이 이미 완료되어 있으므로 테스트가 통과하는지 확인:

```bash
npm run test -- --testPathPattern="ticketService|tickets"
```

---

## Step 5: 최종 검증

```bash
npx tsc --noEmit    # 타입 체크
npm run test        # 전체 테스트
npm run build       # 빌드
```

수동 테스트:
```bash
# 정상 생성
curl -X POST http://localhost:3000/api/tickets \
  -H "Content-Type: application/json" \
  -d '{"title":"테스트 티켓"}'

# 검증 실패
curl -X POST http://localhost:3000/api/tickets \
  -H "Content-Type: application/json" \
  -d '{"title":""}'
```

---

## 구현 완료 기준

- [ ] GAP-001 수정 완료 (`plannedStartDate` 정규식)
- [ ] 서비스 테스트 11개 케이스 모두 PASS
- [ ] 스키마 검증 테스트 7개 케이스 모두 PASS
- [ ] `npx tsc --noEmit` 통과
- [ ] `npm run build` 통과
