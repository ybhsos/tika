# 프런트엔드 구현 태스크

> 컴포넌트 명세: [COMPONENT_SPEC.md](./COMPONENT_SPEC.md) · 테스트 케이스: [TEST_CASES.md](./TEST_CASES.md)

---

## 현황 요약

| 항목 | 상태 |
|------|------|
| 컴포넌트 코드 (모든 Phase) | ✅ 완료 |
| 테스트 코드 (`__tests__/`) | ❌ 미작성 |
| 스타일 (`globals.css`) | ✅ 완료 |

**다음 할 일**: 아래 TDD 체크리스트 순서대로 테스트를 작성하고, 실패 시 구현을 수정한다.

---

## 의존성 그래프

```
Button ────────────────────────────────────────┐
Badge ─────────────────────────────────────────┤
Modal ──────┬──────────────────────────────────┤
            ├── ConfirmDialog ─────────────────┤
            │                                  │
TicketCard ─┤                                  │
ColumnHeader┼── Column ── Board ───────────────┤
            │                                  │
TicketDetailView ──┐                           │
TicketForm ────────┼── TicketModal ────────────┤
                   │                           │
ticketApi ── useTickets ───────────────────────┤
                                               │
BoardHeader ──┤                                │
FilterBar ────┼── BoardContainer ──── page.tsx
```

---

## Phase 1: UI 기본 컴포넌트

### 1-1 Button · `src/client/components/ui/Button.tsx`

코드: ✅ · 명세: COMPONENT_SPEC §3 · 테스트 환경: jsdom

| # | 테스트 케이스 | 상태 |
|---|--------------|------|
| T01 | variant 미지정 시 `btn-primary` 클래스 적용 | [ ] |
| T02 | variant="secondary" → `btn-secondary` 클래스 적용 | [ ] |
| T03 | variant="danger" → `btn-danger` 클래스 적용 | [ ] |
| T04 | variant="ghost" → `btn-ghost` 클래스 적용 | [ ] |
| T05 | size="sm" → `btn-sm` 클래스 적용 | [ ] |
| T06 | size="lg" → `btn-lg` 클래스 적용 | [ ] |
| T07 | size 미지정 시 `btn-md` 클래스 적용 | [ ] |
| T08 | onClick 핸들러 호출 확인 | [ ] |
| T09 | isLoading=true → `disabled` 속성 + "처리중..." 텍스트 | [ ] |
| T10 | isLoading=true 시 클릭해도 onClick 미호출 | [ ] |
| T11 | children 텍스트 렌더링 | [ ] |
| T12 | type="submit" 속성 전달 | [ ] |

---

### 1-2 Badge · `src/client/components/ui/Badge.tsx`

코드: ✅ · 명세: COMPONENT_SPEC §3 · 테스트 환경: jsdom

**PriorityBadge**

| # | 테스트 케이스 | 상태 |
|---|--------------|------|
| T01 | LOW → `badge-priority-low` 클래스 + "낮음" 텍스트 | [ ] |
| T02 | MEDIUM → `badge-priority-medium` 클래스 + "보통" 텍스트 | [ ] |
| T03 | HIGH → `badge-priority-high` 클래스 + "높음" 텍스트 | [ ] |
| T04 | `data-priority` 속성에 원시값(LOW/MEDIUM/HIGH) 설정 | [ ] |

**DueDateBadge**

| # | 테스트 케이스 | 상태 |
|---|--------------|------|
| T05 | dueDate 문자열 렌더링 | [ ] |
| T06 | isOverdue=true → `data-overdue="true"` 속성 | [ ] |
| T07 | isOverdue=false → `data-overdue` 속성 없음 | [ ] |

---

### 1-3 Modal · `src/client/components/ui/Modal.tsx`

코드: ✅ · 명세: COMPONENT_SPEC §3 · 테스트 환경: jsdom

| # | 테스트 케이스 | 상태 |
|---|--------------|------|
| T01 | isOpen=false → null 렌더링 | [ ] |
| T02 | isOpen=true → `.modal-overlay` + `.modal-content` 표시 | [ ] |
| T03 | ESC 키 입력 → onClose 호출 | [ ] |
| T04 | 오버레이(`.modal-overlay`) 클릭 → onClose 호출 | [ ] |
| T05 | 컨텐츠(`.modal-content`) 클릭 → onClose 미호출 | [ ] |

---

### 1-4 ConfirmDialog · `src/client/components/ui/ConfirmDialog.tsx`

코드: ✅ · 명세: COMPONENT_SPEC §3 · 테스트 환경: jsdom

| # | 테스트 케이스 | 상태 |
|---|--------------|------|
| T01 | isOpen=false → 렌더링 안 됨 | [ ] |
| T02 | message prop 텍스트 화면에 표시 | [ ] |
| T03 | "확인" 버튼 클릭 → onConfirm 호출 | [ ] |
| T04 | "취소" 버튼 클릭 → onCancel 호출 | [ ] |
| T05 | "확인" 버튼에 `btn-danger` 클래스 | [ ] |

---

## Phase 2: Board 컴포넌트

### 2-1 TicketCard · `src/client/components/ticket/TicketCard.tsx`

코드: ✅ · 명세: COMPONENT_SPEC §2.6 · 테스트 환경: jsdom

| # | 테스트 케이스 | 상태 |
|---|--------------|------|
| T01 (C001-1) | 제목, PriorityBadge, DueDateBadge 렌더링 | [ ] |
| T02 (C001-2) | isOverdue=true → `data-overdue="true"` 속성 | [ ] |
| T03 (C001-3) | status=DONE → `.ticket-card--done` 클래스 | [ ] |
| T04 (C001-4) | dueDate=null → DueDateBadge 미렌더링 | [ ] |
| T05 (C001-5) | 클릭 → onClick 호출 | [ ] |
| T06 (C001-6) | 긴 제목 → `.ticket-card-title` 말줄임 (CSS 확인) | [ ] |
| T07 (C001-7) | 우선순위별 뱃지 클래스 확인 (LOW/MEDIUM/HIGH) | [ ] |
| T08 | `role="button"` + `aria-label="티켓: {title}"` | [ ] |
| T09 | Enter 키 → onClick 호출 | [ ] |

---

### 2-2 ColumnHeader · `src/client/components/board/ColumnHeader.tsx`

코드: ✅ · 명세: COMPONENT_SPEC §2.5 · 테스트 환경: jsdom

| # | 테스트 케이스 | 상태 |
|---|--------------|------|
| T01 | BACKLOG → "백로그" 텍스트 렌더링 | [ ] |
| T02 | TODO → "할 일", IN_PROGRESS → "진행 중", DONE → "완료" | [ ] |
| T03 | count prop → `.column-count`에 숫자 표시 | [ ] |
| T04 | `.column-header-title` 클래스 적용 확인 | [ ] |

> **⚠️ 구현 GAP**: 현재 `<span>` 에 `column-header-title` 클래스가 없음. 테스트 작성 후 수정 필요.

---

### 2-3 Column · `src/client/components/board/Column.tsx`

코드: ✅ · 명세: COMPONENT_SPEC §2.5 · 테스트 환경: jsdom

| # | 테스트 케이스 | 상태 |
|---|--------------|------|
| T01 (C002-1) | tickets 있을 때 TicketCard 목록 렌더링 | [ ] |
| T02 (C002-2) | tickets=[] → "이 칼럼에 티켓이 없습니다" 표시 | [ ] |
| T03 (C002-3) | ColumnHeader에 status 한글명 + ticket 수 전달 | [ ] |
| T04 | `data-status` 속성으로 status 값 설정 | [ ] |
| T05 | 카드 클릭 → onTicketClick 호출 (클릭된 ticket 전달) | [ ] |
| T06 | useDroppable `id`가 status로 설정됨 | [ ] |

---

### 2-4 Board · `src/client/components/board/Board.tsx`

코드: ✅ · 명세: COMPONENT_SPEC §2.4 · 테스트 환경: jsdom

| # | 테스트 케이스 | 상태 |
|---|--------------|------|
| T01 (C003-1) | 4개 Column 렌더링 (BACKLOG, TODO, IN_PROGRESS, DONE) | [ ] |
| T02 (C003-2) | BACKLOG Column이 `.board-sidebar` 안에 위치 | [ ] |
| T03 | TODO/IN_PROGRESS/DONE이 `.board-main` 안에 위치 | [ ] |
| T04 | filterBar prop이 `.board-main` 상단에 렌더링 | [ ] |

---

## Phase 3: Ticket 컴포넌트

### 3-1 TicketDetailView · `src/client/components/ticket/TicketDetailView.tsx`

코드: ✅ · 명세: COMPONENT_SPEC §2.7 · 테스트 환경: jsdom

| # | 테스트 케이스 | 상태 |
|---|--------------|------|
| T01 | status → 한글명 표시 ("백로그" / "할 일" 등) | [ ] |
| T02 | startedAt / completedAt / createdAt 날짜 표시 (YYYY-MM-DD) | [ ] |
| T03 | null 값 필드 → "-" 표시 | [ ] |

> **⚠️ 구현 GAP**: `globals.css`의 `.ticket-detail-section/.ticket-detail-row` 클래스를 사용하지 않고 `.form-field/.form-readonly`를 사용 중. 시각적 정렬 요구 시 마크업 수정 필요.

---

### 3-2 TicketForm · `src/client/components/ticket/TicketForm.tsx`

코드: ✅ · 명세: COMPONENT_SPEC §2.8 · 테스트 환경: jsdom

| # | 테스트 케이스 | 상태 |
|---|--------------|------|
| T01 (C004-1) | 생성 모드: 빈 필드 + priority 기본값 "MEDIUM" | [ ] |
| T02 (C004-2) | 수정 모드: initialData 값으로 필드 초기화 | [ ] |
| T03 (C004-3) | 빈 제목 제출 → "제목을 입력해주세요" 에러 표시 | [ ] |
| T04 (C004-4) | 과거 dueDate → "종료예정일은 오늘 이후 날짜를 선택해주세요" | [ ] |
| T05 (C004-5) | plannedStartDate date input 렌더링 | [ ] |
| T06 (C004-6) | 유효한 데이터 제출 → onSubmit 호출 + 데이터 일치 | [ ] |
| T07 (C004-7) | isLoading=true → 버튼 비활성화 + "처리중..." 텍스트 | [ ] |

---

### 3-3 TicketModal · `src/client/components/ticket/TicketModal.tsx`

코드: ✅ · 명세: COMPONENT_SPEC §2.7 · 테스트 환경: jsdom

| # | 테스트 케이스 | 상태 |
|---|--------------|------|
| T01 (C005-1) | isOpen=false → 렌더링 안 됨 | [ ] |
| T02 (C005-2) | TicketDetailView 렌더링 (읽기 전용 필드 포함) | [ ] |
| T03 (C005-3) | TicketForm이 ticket 데이터로 초기화 | [ ] |
| T04 (C005-4) | ESC 키 → onClose 호출 | [ ] |
| T05 (C005-5) | 오버레이 클릭 → onClose 호출 | [ ] |
| T06 (C005-6) | "삭제" → ConfirmDialog 표시 → "확인" → onDelete 호출 | [ ] |
| T07 | TicketForm 제출 → onUpdate(ticket.id, data) 호출 | [ ] |

---

## Phase 4: 데이터 레이어

### 4-1 ticketApi · `src/client/api/ticketApi.ts`

코드: ✅ · 명세: COMPONENT_SPEC §4 · 테스트 환경: jsdom (fetch mock)

| # | 테스트 케이스 | 상태 |
|---|--------------|------|
| T01 | getBoard: `GET /api/tickets` 호출 + BoardData 반환 | [ ] |
| T02 | create: `POST /api/tickets` + body JSON 직렬화 + Ticket 반환 | [ ] |
| T03 | update: `PATCH /api/tickets/:id` + body + Ticket 반환 | [ ] |
| T04 | remove: `DELETE /api/tickets/:id` 호출 | [ ] |
| T05 | reorder: `PATCH /api/tickets/reorder` + body + 결과 반환 | [ ] |
| T06 | complete: `PATCH /api/tickets/:id/complete` + Ticket 반환 | [ ] |
| T07 | 4xx/5xx 응답 → `error.message` throw (error.code 포함) | [ ] |
| T08 | Content-Type: application/json 헤더 확인 | [ ] |

---

### 4-2 useTickets · `src/client/hooks/useTickets.ts`

코드: ✅ · 명세: COMPONENT_SPEC §4 · 테스트 환경: jsdom (ticketApi mock)

| # | 테스트 케이스 | 상태 |
|---|--------------|------|
| T01 | initialData로 board 상태 초기화 | [ ] |
| T02 | create 호출 → ticketApi.create → getBoard로 board 갱신 | [ ] |
| T03 | update 호출 → ticketApi.update → board 갱신 | [ ] |
| T04 | remove 호출 → ticketApi.remove → board 갱신 | [ ] |
| T05 | reorder: 낙관적 업데이트 → API 호출 → 성공 시 확정 | [ ] |
| T06 | reorder: API 실패 → 이전 board 상태로 롤백 | [ ] |
| T07 | complete: 낙관적 업데이트 → API 호출 → 성공 시 확정 | [ ] |
| T08 | complete: API 실패 → 이전 board 상태로 롤백 | [ ] |
| T09 | API 호출 중 isLoading=true | [ ] |
| T10 | API 실패 시 error 상태에 메시지 설정 | [ ] |

---

## Phase 5: 컨테이너

### 5-1 BoardHeader · `src/client/components/board/BoardHeader.tsx`

코드: ✅ · 명세: COMPONENT_SPEC §2.2 · 테스트 환경: jsdom

| # | 테스트 케이스 | 상태 |
|---|--------------|------|
| T01 | "Tika" 타이틀(`.board-title`) 렌더링 | [ ] |
| T02 | "새 업무" 버튼 클릭 → onCreateClick 호출 | [ ] |
| T03 | 검색 input이 `disabled` 속성으로 비활성 | [ ] |
| T04 | 검색 input placeholder 텍스트 표시 | [ ] |

---

### 5-2 FilterBar · `src/client/components/board/FilterBar.tsx`

코드: ✅ · 명세: COMPONENT_SPEC §2.3 · 테스트 환경: jsdom

| # | 테스트 케이스 | 상태 |
|---|--------------|------|
| T01 | "이번주 업무" 버튼 + counts.thisWeek 수 표시 | [ ] |
| T02 | "일정 초과" 버튼 + counts.overdue 수 표시 | [ ] |
| T03 | 비활성 버튼 → `data-active` 속성 없음 | [ ] |
| T04 | "이번주 업무" 클릭 → onFilterChange('thisWeek') 호출 | [ ] |
| T05 | 이미 활성화된 필터 재클릭 → onFilterChange('all') 호출 | [ ] |
| T06 | activeFilter='thisWeek' → "이번주 업무" 버튼에 `data-active="true"` | [ ] |

---

### 5-3 BoardContainer · `src/client/components/board/BoardContainer.tsx`

코드: ✅ · 명세: COMPONENT_SPEC §2.1 · 테스트 환경: jsdom (useTickets mock)

| # | 테스트 케이스 | 상태 |
|---|--------------|------|
| T01 | BoardHeader 렌더링 확인 | [ ] |
| T02 | FilterBar 렌더링 확인 | [ ] |
| T03 | Board 4칼럼 렌더링 확인 | [ ] |
| T04 | "새 업무" 클릭 → 생성 모달 열림 | [ ] |
| T05 | 카드 클릭 → TicketModal 열림 (해당 ticket 표시) | [ ] |
| T06 | overdue 필터 활성 → isOverdue 카드만 TODO/IN_PROGRESS에 표시 | [ ] |

---

## 구현 시 주의사항

### CSS 클래스 GAP (테스트 실패 예상 항목)

| 컴포넌트 | 문제 | 수정 방법 |
|----------|------|----------|
| `ColumnHeader` | `<span>` 에 `column-header-title` 클래스 없음 | `className="column-header-title"` 추가 |
| `TicketDetailView` | `globals.css`의 `.ticket-detail-*` 클래스 미사용 | `.form-field` → `.ticket-detail-row` 등으로 교체 (선택적) |

### 테스트 파일 생성 위치

```
__tests__/
├── components/
│   ├── Button.test.tsx
│   ├── Badge.test.tsx
│   ├── Modal.test.tsx
│   ├── ConfirmDialog.test.tsx
│   ├── TicketCard.test.tsx
│   ├── ColumnHeader.test.tsx
│   ├── Column.test.tsx
│   ├── Board.test.tsx
│   ├── TicketDetailView.test.tsx
│   ├── TicketForm.test.tsx
│   ├── TicketModal.test.tsx
│   ├── BoardHeader.test.tsx
│   ├── FilterBar.test.tsx
│   └── BoardContainer.test.tsx
├── hooks/
│   └── useTickets.test.ts
└── api/
    └── ticketApi.test.ts          # 프런트엔드 API 클라이언트 테스트
```

> **환경 주의**: 모든 프런트엔드 테스트는 jsdom 환경 (기본값). 파일 상단에 `/** @jest-environment node */` 불필요.
