# Tasks: POST /api/tickets — 티켓 생성

**Input**: `specs/002-post-tickets-create/`
**Branch**: `002-post-tickets-create`
**Plan**: `specs/002-post-tickets-create/plan.md`

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 다른 파일, 의존성 없음 → 병렬 실행 가능
- **[Story]**: 태스크가 속한 유저 스토리 (US1, US2, US3)
- 각 설명에 정확한 파일 경로 포함

---

## Phase 1: Setup (기존 구현 확인)

**Purpose**: 핵심 구현이 이미 완료되어 있으므로, 이 페이즈는 구조를 빠르게 검증하는 데 집중한다.

- [ ] T001 기존 파일 존재 여부 확인 — `src/shared/validations/ticket.ts`, `src/server/services/ticketService.ts`, `app/api/tickets/route.ts`

---

## Phase 2: Foundational — GAP-001 수정 (모든 유저 스토리 차단)

**Purpose**: `plannedStartDate` 정규식 누락(GAP-001)은 Constitution IV(Validated Inputs) 위반. 테스트 작성 전에 반드시 수정해야 한다.

**⚠️ CRITICAL**: 이 페이즈 완료 전까지 테스트 작성 불가

- [ ] T002 `src/shared/validations/ticket.ts`의 `plannedStartDate` 필드에 `.regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD 형식으로 입력해주세요')` 추가
- [ ] T003 타입 체크 통과 확인 — `npx tsc --noEmit`

**Checkpoint**: GAP-001 해소 — 유저 스토리 테스트 작성 시작 가능

---

## Phase 3: User Story 1 — 제목만으로 티켓 생성 (Priority: P1) 🎯 MVP

**Goal**: 제목만 입력해도 BACKLOG 칼럼 최상단에 올바른 기본값으로 티켓이 생성된다.

**Independent Test**: 제목만 포함한 POST 요청 → HTTP 201 + status=BACKLOG, priority=MEDIUM, position이 최솟값

### Tests for User Story 1

> **TDD**: 테스트를 먼저 작성하고 GREEN인지 확인한다 (구현이 이미 완료됨).

- [ ] T004 [US1] `__tests__/services/ticketService.test.ts` 파일 생성 — `/** @jest-environment node */` 헤더, `afterEach(async () => { await db.delete(tickets) })` DB 초기화 설정 포함
- [ ] T005 [US1] TC-001-1: 제목만으로 생성 시 `status="BACKLOG"`, `priority="MEDIUM"` 검증 테스트 작성 — `__tests__/services/ticketService.test.ts`
- [ ] T006 [US1] TC-001-10: 연속 생성 시 나중 티켓의 position이 이전보다 작은지 검증 테스트 작성 — `__tests__/services/ticketService.test.ts`
- [ ] T007 [US1] TC-001-11: 생성 시 `startedAt`과 `completedAt`이 `null`인지 검증 테스트 작성 — `__tests__/services/ticketService.test.ts`
- [ ] T008 [US1] US1 테스트 실행 → GREEN 확인 — `npm run test -- __tests__/services/ticketService.test.ts`

**Checkpoint**: User Story 1 독립 검증 완료

---

## Phase 4: User Story 2 — 모든 선택 필드 포함 상세 티켓 생성 (Priority: P2)

**Goal**: description, priority, plannedStartDate, dueDate를 포함한 완전한 티켓이 정확히 저장·반환된다.

**Independent Test**: 5개 필드 모두 채운 POST 요청 → 모든 값이 응답 본문에 그대로 반환

### Tests for User Story 2

- [ ] T009 [US2] TC-001-2: 전체 필드(title, description, priority=HIGH, plannedStartDate, dueDate) 입력 시 모든 값이 응답에 반영되는지 검증 테스트 작성 — `__tests__/services/ticketService.test.ts`
- [ ] T010 [US2] US2 테스트 실행 → GREEN 확인 — `npm run test -- __tests__/services/ticketService.test.ts`

**Checkpoint**: User Story 1 + 2 모두 독립 검증 완료

---

## Phase 5: User Story 3 — 잘못된 입력 오류 안내 (Priority: P3)

**Goal**: 6가지 검증 실패 케이스에서 API_SPEC.md에 명시된 정확한 한글 에러 메시지가 반환된다.

**Independent Test**: 각 케이스별 `createTicketSchema.safeParse(input)`로 Zod 에러 메시지 직접 검증

### Tests for User Story 3

- [ ] T011 [US3] `__tests__/api/tickets.test.ts` 파일 생성 — `createTicketSchema` import, 파일 상단에 `/** @jest-environment node */` (선택사항, DB 미사용이므로 jsdom도 가능)
- [ ] T012 [US3] TC-001-3: `{}` (title 없음) → `"제목을 입력해주세요"` 검증 테스트 작성 — `__tests__/api/tickets.test.ts`
- [ ] T013 [US3] TC-001-4: `{ title: "" }` (빈 문자열) → `"제목을 입력해주세요"` 검증 테스트 작성 — `__tests__/api/tickets.test.ts`
- [ ] T014 [US3] TC-001-5: `{ title: "   " }` (공백만) → `"제목을 입력해주세요"` 검증 테스트 작성 — `__tests__/api/tickets.test.ts`
- [ ] T015 [US3] TC-001-6: `{ title: "a".repeat(201) }` (201자) → `"제목은 200자 이내로 입력해주세요"` 검증 테스트 작성 — `__tests__/api/tickets.test.ts`
- [ ] T016 [US3] TC-001-7: `{ title: "ok", description: "a".repeat(1001) }` → `"설명은 1000자 이내로 입력해주세요"` 검증 테스트 작성 — `__tests__/api/tickets.test.ts`
- [ ] T017 [US3] TC-001-8: `{ title: "ok", priority: "URGENT" }` → `"우선순위는 LOW, MEDIUM, HIGH 중 선택해주세요"` 검증 테스트 작성 — `__tests__/api/tickets.test.ts`
- [ ] T018 [US3] TC-001-9: `{ title: "ok", dueDate: "2020-01-01" }` (과거 날짜) → `"종료예정일은 오늘 이후 날짜를 선택해주세요"` 검증 테스트 작성 — `__tests__/api/tickets.test.ts`
- [ ] T019 [US3] US3 테스트 실행 → GREEN 확인 — `npm run test -- __tests__/api/tickets.test.ts`

**Checkpoint**: 모든 유저 스토리 독립 검증 완료

---

## Phase 6: Polish & 최종 검증

**Purpose**: 전체 통합 검증 및 빌드 확인

- [ ] T020 [P] 전체 테스트 실행 → 11개 케이스 전부 PASS — `npm run test`
- [ ] T021 [P] 타입 체크 → 에러 0개 — `npx tsc --noEmit`
- [ ] T022 빌드 성공 확인 — `npm run build`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: 즉시 시작 가능
- **Foundational (Phase 2)**: Phase 1 완료 후 → **모든 유저 스토리 차단**
- **US1 (Phase 3)**: Foundational 완료 후 시작
- **US2 (Phase 4)**: US1 완료 후 시작 (같은 파일 `ticketService.test.ts` 사용)
- **US3 (Phase 5)**: Foundational 완료 후 시작 (US1/US2와 다른 파일 사용)
- **Polish (Phase 6)**: US1 + US2 + US3 모두 완료 후

### User Story Dependencies

- **US1 (P1)**: Phase 2 완료 후 독립 시작 가능
- **US2 (P2)**: US1과 같은 파일 사용 — US1 테스트 완료 후 순차 추가
- **US3 (P3)**: Phase 2 완료 후 US1/US2와 병렬 시작 가능 (다른 파일)

### Parallel Opportunities

```bash
# Phase 2 완료 후 동시 진행 가능:
# Thread A: US1 → US2 (ticketService.test.ts)
# Thread B: US3 (tickets.test.ts)

# Thread A:
npm run test -- __tests__/services/ticketService.test.ts

# Thread B (동시에):
npm run test -- __tests__/api/tickets.test.ts
```

---

## Implementation Strategy

### MVP First (US1만)

1. Phase 1: 기존 구조 확인
2. Phase 2: GAP-001 수정 (T002-T003)
3. Phase 3: US1 테스트 4개 (T004-T008)
4. **STOP and VALIDATE**: `npm run test -- __tests__/services/ticketService.test.ts` → GREEN
5. US2, US3 순차 추가

### Incremental Delivery

1. Setup + Foundational → 기반 준비
2. US1 완료 → 기본 생성 동작 검증
3. US2 완료 → 전체 필드 생성 검증
4. US3 완료 → 모든 검증 오류 케이스 보장

---

## 완료 기준

```bash
npx tsc --noEmit   # ✅ 타입 에러 없음
npm run test       # ✅ 11개 테스트 케이스 PASS
npm run build      # ✅ 빌드 성공
```

| 스토리 | 테스트 수 | 파일 |
|--------|----------|------|
| US1 | 3개 (TC-001-1, 001-10, 001-11) | `__tests__/services/ticketService.test.ts` |
| US2 | 1개 (TC-001-2) | `__tests__/services/ticketService.test.ts` |
| US3 | 7개 (TC-001-3 ~ 001-9) | `__tests__/api/tickets.test.ts` |
| **합계** | **11개** | |

---

## Notes

- [P] = 다른 파일, 의존성 없음 → 병렬 실행 가능
- GAP-001(T002)은 모든 테스트 전에 반드시 완료
- 서비스 테스트는 실제 DB(`tika_test`) 사용 → `/** @jest-environment node */` 필수
- 스키마 단위 테스트는 DB 불필요 → `createTicketSchema.safeParse()` 직접 호출
- `npm run test`는 `--runInBand` 포함 (package.json) → 순차 실행으로 DB race condition 방지
