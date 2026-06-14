# 기술 연구: POST /api/tickets 구현 (002-post-tickets-create)

**기능**: 티켓 생성 API
**날짜**: 2026-05-17
**목적**: 아키텍처 결정 확인 및 기존 구현 갭 분석

---

## 1. 기존 구현 상태 감사

### 구현 완료 파일

| 파일 | 상태 | 역할 |
|------|------|------|
| `src/shared/validations/ticket.ts` | ✅ 구현됨 | `createTicketSchema` Zod 스키마 |
| `src/shared/errors/index.ts` | ✅ 구현됨 | `TicketNotFoundError`, `ValidationError` |
| `src/server/services/ticketService.ts` | ✅ 구현됨 | `create()`, `calculatePosition()` |
| `app/api/tickets/route.ts` | ✅ 구현됨 | POST/GET Route Handler |
| `src/server/db/schema.ts` | ✅ 구현됨 | tickets 테이블 Drizzle 스키마 |
| `__tests__/` | ❌ 없음 | 테스트 파일 전무 |

### 갭 분석

#### GAP-001: `plannedStartDate` 포맷 검증 누락

**현재**:
```typescript
plannedStartDate: z.string().optional(),
```

**API_SPEC.md 기준**:
```typescript
plannedStartDate: z.string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .optional(),
```
→ `"2026/05/17"`, `"20260517"` 같은 잘못된 형식이 통과되는 버그

#### GAP-002: 테스트 전무

TC-API-001 기준 11개 시나리오가 모두 미검증 상태.
Constitution Principle VI (TDD) 위반.

---

## 2. Route Handler 검증 패턴

### 결정사항
`safeParse()` 사용 (이미 구현됨, 올바른 결정)

### 근거
- 예외 throw 없이 discriminated union 반환
- `result.data`가 타입 안전하게 추론됨
- 에러 응답 형식 커스터마이징 용이

### 현재 구현 패턴
```typescript
const result = createTicketSchema.safeParse(body);
if (!result.success) {
  return NextResponse.json(
    { error: { code: 'VALIDATION_ERROR', message: result.error.errors[0].message } },
    { status: 400 }
  );
}
const ticket = await ticketService.create(result.data);
return NextResponse.json(ticket, { status: 201 });
```
→ API_SPEC.md 에러 응답 형식 `{ error: { code, message } }`와 일치 ✅

---

## 3. Service 레이어 아키텍처

### 결정사항
객체 기반 서비스 모듈 패턴 (이미 구현됨)

### 3계층 경계
```
Route Handler (app/api/tickets/route.ts)
  └── 검증 (Zod), HTTP 응답 형식화만 담당
       ↓
Service Layer (src/server/services/ticketService.ts)
  └── 비즈니스 로직, position 계산, DB 쿼리
       ↓
Database (src/server/db/)
  └── Drizzle ORM, schema
```
→ Constitution Principle V (Separation of Concerns) 준수 ✅

---

## 4. Position 계산 로직

### 결정사항
정수 기반 fractional indexing (이미 구현됨)

### 현재 구현
```typescript
async calculatePosition(status: TicketStatus): Promise<number> {
  const result = await db
    .select({ minPosition: min(tickets.position) })
    .from(tickets)
    .where(eq(tickets.status, status));

  const minPosition = result[0]?.minPosition;
  return minPosition !== null ? minPosition - 1024 : 0;
}
```

### 공식 기준 (REQUIREMENTS.md FR-001)
- 칼럼이 비어 있으면: position = **0**
- 칼럼에 티켓이 있으면: position = min(position) − 1024

> **주의**: `spec.md` US1 시나리오 3에 "빈 칼럼 → −1024"로 잘못 기재됨.
> REQUIREMENTS.md가 우선한다 — 빈 칼럼 첫 티켓의 position은 **0**.

---

## 5. 핵심 결정 요약

| 결정 | 선택 | 근거 |
|------|------|------|
| 검증 방식 | Zod `safeParse()` | 타입 안전, 명시적 에러 처리 |
| 서비스 패턴 | 객체 모듈 (ticketService) | 단순, 테스트 용이 |
| position 알고리즘 | 정수 fractional indexing | MVP 충분, 재정렬 트리거 보유 |
| 에러 전파 | 서비스: 도메인 에러 throw → Route Handler: HTTP 변환 | 계층 분리 준수 |

---

**연구 완료**: Phase 1 설계 진행 가능
