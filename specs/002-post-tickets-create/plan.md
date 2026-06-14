# 구현 계획: POST /api/tickets — 티켓 생성

**브랜치**: `002-post-tickets-create` | **날짜**: 2026-05-17 | **명세**: [spec.md](./spec.md)

**입력**: `/specs/002-post-tickets-create/spec.md`의 기능 명세서

---

## 요약

POST /api/tickets 엔드포인트의 **핵심 구현은 이미 완료**되어 있다.
이 계획은 다음 두 가지를 완성하는 데 집중한다:

1. **GAP-001 수정**: `createTicketSchema`의 `plannedStartDate`에 YYYY-MM-DD 정규식 추가
2. **테스트 작성**: TC-API-001의 11개 시나리오를 커버하는 서비스·스키마 테스트

**기술적 접근법**:
- Route Handler: `safeParse()` → 에러 시 즉시 400 반환 → 서비스 호출 → 201 반환
- Service Layer: `create()` + `calculatePosition()` 분리, 순수 비즈니스 로직
- Zod 스키마: `src/shared/validations/ticket.ts`에서 프런트·백엔드 공유

---

## 기술 컨텍스트

**언어/버전**: TypeScript 5.x (strict mode)
**주요 의존성**: Next.js 15 (App Router), Drizzle ORM 0.38.x, Zod 3.24.x
**저장소**: PostgreSQL — 로컬: `node-postgres` (`DATABASE_URL`)
**테스팅**: Jest 29 + React Testing Library 16
**대상 플랫폼**: Next.js 웹 앱 (Route Handler)
**성능 목표**: 티켓 생성 응답 < 3초 (SC-001)
**제약사항**: 에러 응답은 반드시 `{ error: { code, message } }` 형식
**규모/범위**: 단일 사용자 MVP, BACKLOG 칼럼 단독 기능

---

## Constitution 검증

*게이트: Phase 0 연구 전 통과 필수. Phase 1 설계 후 재검증.*

### 연구 전 검증

| 원칙 | 요구사항 | 상태 | 비고 |
|------|---------|------|------|
| I. SDD | 구현이 spec.md를 따름 | ✅ | spec.md → plan.md 순서 준수 |
| II. Type Safety | TypeScript strict, any 금지 | ✅ | tsconfig strict: true |
| III. Contract-First | API_SPEC.md 계약 준수 | ✅ | contracts/post-tickets.openapi.yaml 정의됨 |
| IV. Validated Inputs | 모든 입력 Zod 검증 | ⚠️ | GAP-001: plannedStartDate regex 누락 |
| V. Separation | Route Handler → Service → DB | ✅ | 3계층 분리 구현됨 |
| VI. TDD | 구현 전 테스트 작성 | ❌ | 테스트 전무 → 이 계획의 핵심 과제 |
| VII. Documentation First | 공식 문서 우선 참조 | ✅ | API_SPEC.md, DATA_MODEL.md 참조 |

**판정**: ⚠️ Principle IV (GAP-001), VI (테스트 미작성) 해소 필요 — 이 계획으로 해결.

### 설계 후 재검증

| 원칙 | 구현 세부사항 | 상태 |
|------|------------|------|
| IV. Validated Inputs | `plannedStartDate` regex 추가 예정 | ✅ |
| VI. TDD | 테스트 11개 작성 예정 | ✅ |

**최종 판정**: ✅ 이 계획 실행 후 모든 원칙 충족.

---

## 프로젝트 구조

### 이 기능 문서

```text
specs/002-post-tickets-create/
├── plan.md                        # 이 파일
├── research.md                    # Phase 0 — 기존 구현 감사 및 갭 분석
├── data-model.md                  # Phase 1 — 엔티티 정의, 검증 스키마
├── quickstart.md                  # Phase 1 — 단계별 구현/테스트 가이드
├── contracts/
│   └── post-tickets.openapi.yaml  # Phase 1 — OpenAPI 3.0 계약
└── checklists/
    └── requirements.md            # 명세 품질 체크리스트 (완료)
```

### 소스 코드 (저장소 루트)

```text
src/
├── shared/
│   ├── types/index.ts               ✅ Ticket, CreateTicketInput, TICKET_STATUS
│   ├── validations/ticket.ts        ⚠️ createTicketSchema (GAP-001 수정 필요)
│   └── errors/index.ts              ✅ TicketNotFoundError, ValidationError
└── server/
    ├── db/
    │   ├── schema.ts                ✅ tickets 테이블 Drizzle 스키마
    │   └── index.ts                 ✅ db 인스턴스 (node-postgres)
    └── services/
        ├── ticketService.ts         ✅ create(), calculatePosition()
        └── index.ts                 ✅ 서비스 export

app/api/tickets/
└── route.ts                         ✅ POST Route Handler (Zod + ticketService)

__tests__/
├── services/
│   └── ticketService.test.ts        ❌ 미작성 (이 계획에서 생성)
└── api/
    └── tickets.test.ts              ❌ 미작성 (이 계획에서 생성)
```

---

## Phase 0: 연구 및 갭 분석

**산출물**: ✅ [research.md](./research.md)

### 발견된 갭

#### GAP-001: `plannedStartDate` 포맷 검증 누락

- **파일**: `src/shared/validations/ticket.ts`
- **현재**: `plannedStartDate: z.string().optional()`
- **명세 기준** (API_SPEC.md): `z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional()`
- **영향**: `"2026/05/17"` 같은 잘못된 형식이 DB에 저장될 수 있음

#### GAP-002: 테스트 전무

- TC-API-001 기준 11개 시나리오 미검증
- Constitution Principle VI (TDD) 위반

### 아키텍처 결정 확인

| 결정 | 구현 상태 | 평가 |
|------|----------|------|
| `safeParse()` 검증 | ✅ 구현됨 | Constitution IV 준수 |
| 서비스 레이어 분리 | ✅ 구현됨 | Constitution V 준수 |
| `{ error: { code, message } }` 형식 | ✅ 구현됨 | API_SPEC.md 일치 |
| 정수 fractional indexing | ✅ 구현됨 | position 재정렬 지원 |

---

## Phase 1: 설계 및 계약

### 데이터 모델

**산출물**: ✅ [data-model.md](./data-model.md)

**Ticket 엔티티 — POST /api/tickets 관점**:

| 입력 필드 | 타입 | 필수 | 기본값 |
|-----------|------|------|--------|
| title | string | ✅ | - |
| description | string | ❌ | null |
| priority | LOW\|MEDIUM\|HIGH | ❌ | MEDIUM |
| plannedStartDate | YYYY-MM-DD | ❌ | null |
| dueDate | YYYY-MM-DD | ❌ | null |

**시스템 설정 필드**:
- `status` = `"BACKLOG"` (고정)
- `position` = 빈 칼럼이면 `0`, 아니면 `min(BACKLOG) − 1024`
- `startedAt` = `null` (고정)
- `completedAt` = `null` (고정)
- `createdAt` = `updatedAt` = `now()`

### API 계약

**산출물**: ✅ [contracts/post-tickets.openapi.yaml](./contracts/post-tickets.openapi.yaml)

**성공 응답 (201 Created)**:
```json
{
  "id": 1,
  "title": "로그인 페이지 구현",
  "description": null,
  "status": "BACKLOG",
  "priority": "MEDIUM",
  "position": 0,
  "plannedStartDate": null,
  "dueDate": null,
  "startedAt": null,
  "completedAt": null,
  "createdAt": "2026-05-17T09:00:00.000Z",
  "updatedAt": "2026-05-17T09:00:00.000Z"
}
```

**에러 응답 (400)** — 6가지 케이스:

| 조건 | message |
|------|---------|
| title 누락 / 빈 값 / 공백만 | "제목을 입력해주세요" |
| title 200자 초과 | "제목은 200자 이내로 입력해주세요" |
| description 1000자 초과 | "설명은 1000자 이내로 입력해주세요" |
| priority 허용값 외 | "우선순위는 LOW, MEDIUM, HIGH 중 선택해주세요" |
| dueDate 과거 날짜 | "종료예정일은 오늘 이후 날짜를 선택해주세요" |

### Quickstart 가이드

**산출물**: ✅ [quickstart.md](./quickstart.md)

**구현 단계**:
1. GAP-001 수정 — 5분
2. 서비스 테스트 작성 (TC 001-1, 2, 10, 11) — 40분
3. 스키마 검증 테스트 작성 (TC 001-3~9) — 20분
4. 전체 검증 — 10분

**총 예상 시간**: 1시간 15분

---

## Phase 2: 태스크 목록

*`/speckit-tasks`로 상세 태스크 생성 가능.*

### 즉시 수행 가능 작업

| 우선 | 파일 | 작업 | 예상 시간 |
|------|------|------|----------|
| P0 | `src/shared/validations/ticket.ts` | GAP-001: `plannedStartDate` regex 추가 | 5분 |
| P1 | `__tests__/services/ticketService.test.ts` | TC 001-1, 2, 10, 11 서비스 테스트 | 40분 |
| P1 | `__tests__/api/tickets.test.ts` | TC 001-3~9 검증 실패 테스트 | 20분 |

### 완료 기준

```bash
npx tsc --noEmit   # ✅ 타입 에러 없음
npm run test       # ✅ 11개 테스트 케이스 PASS
npm run build      # ✅ 빌드 성공
```

---

## 리스크

| 리스크 | 가능성 | 영향 | 완화방안 |
|--------|--------|------|---------|
| GAP-001 수정이 기존 코드에 영향 | 낮음 | 낮음 | 프런트엔드 항상 YYYY-MM-DD 전송 |
| position 동시성 충돌 | 낮음 | 낮음 | 단일 사용자 MVP, PostgreSQL 순차 처리 |
| 서비스 테스트 DB 연결 실패 | 중간 | 중간 | `.env.test` + `/** @jest-environment node */` |

---

## 의존성

**외부** (이미 설치됨): `drizzle-orm`, `zod`, `pg`, `jest`, `@testing-library/react`

**내부** (모두 존재):
- `src/server/db/schema.ts` ✅
- `src/shared/types/index.ts` ✅
- `src/shared/errors/index.ts` ✅

**차단 요소**: 없음

---

## 참조

- [기능 명세](./spec.md) | [연구](./research.md) | [데이터 모델](./data-model.md)
- [API 계약](./contracts/post-tickets.openapi.yaml) | [Quickstart](./quickstart.md)
- [API_SPEC.md](../../docs/API_SPEC.md) | [REQUIREMENTS.md](../../docs/REQUIREMENTS.md)
- [TEST_CASES.md](../../docs/TEST_CASES.md) | [Constitution](../../.specify/memory/constitution.md)

---

**계획 상태**: ✅ 완료 — `/speckit-tasks`로 태스크 생성 또는 직접 구현 시작 가능
