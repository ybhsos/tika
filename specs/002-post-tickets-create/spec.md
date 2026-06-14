# 기능 명세: POST /api/tickets — 티켓 생성

**기능 브랜치**: `002-post-tickets-create`

**생성일**: 2026-05-17

**상태**: 초안

**입력**: API_SPEC.md의 POST /api/tickets 명세를 확인하고 구현에 필요한 요구사항을 정리해줘.

---

## 사용자 시나리오 및 테스트 *(필수)*

### 사용자 스토리 1 - 제목만으로 빠르게 티켓 생성 (우선순위: P1)

사용자는 지금 떠오른 할 일을 빠르게 기록하고 싶다.
제목만 입력해도 합리적인 기본값으로 Backlog 최상단에 티켓이 생성되어야 한다.

**이 우선순위인 이유**: 티켓 생성은 칸반 보드의 핵심 진입점이다. 이것 없이는 다른 모든 기능(수정, 이동, 완료, 삭제)이 불가능하다.

**독립 테스트**: 제목만 포함한 POST 요청을 보내, status=BACKLOG·priority=MEDIUM·position이 칼럼 최상단인 티켓이 201로 반환되는지 확인한다.

**수락 시나리오**:

1. **Given** 사용자가 제목 "로그인 페이지 구현"만 입력하면, **When** 생성 요청을 보내면, **Then** HTTP 201과 함께 id·createdAt·updatedAt이 채워진 완전한 티켓 데이터가 반환된다
2. **Given** 새 티켓이 생성되면, **When** 위치를 확인하면, **Then** BACKLOG 칼럼의 기존 최솟값 position보다 1024 작은 값이 배정된다
3. **Given** 빈 BACKLOG 칼럼에 첫 티켓이 생성되면, **When** position을 확인하면, **Then** position은 0 − 1024 = −1024가 된다
4. **Given** 새 티켓이 생성되면, **When** status를 확인하면, **Then** 요청값에 상관없이 항상 "BACKLOG"이다

---

### 사용자 스토리 2 - 모든 선택 필드를 포함한 상세 티켓 생성 (우선순위: P2)

사용자는 설명, 우선순위, 시작예정일, 종료예정일까지 모두 입력하여 상세한 티켓을 남기고 싶다.

**이 우선순위인 이유**: 선택 필드는 P1 이후에 검증해도 핵심 기능이 동작한다. 그러나 일정 관리를 위해 필수적이다.

**독립 테스트**: 5개 필드를 모두 채운 POST 요청으로 각 값이 정확히 저장·반환되는지 확인한다.

**수락 시나리오**:

1. **Given** 사용자가 title·description·priority=HIGH·plannedStartDate·dueDate를 모두 입력하면, **When** 생성 요청을 보내면, **Then** 모든 값이 응답 본문에 그대로 반환된다
2. **Given** priority를 생략하면, **When** 생성 요청을 보내면, **Then** 응답의 priority는 "MEDIUM"이다
3. **Given** plannedStartDate만 입력하고 dueDate는 생략하면, **When** 생성 요청을 보내면, **Then** dueDate는 null로 반환된다

---

### 사용자 스토리 3 - 잘못된 입력에 대한 명확한 오류 안내 (우선순위: P3)

사용자가 잘못된 데이터(빈 제목, 너무 긴 텍스트, 과거 날짜, 허용되지 않는 값 등)를 입력했을 때 시스템은 무엇이 잘못됐는지 명확히 알려줘야 한다.

**이 우선순위인 이유**: 검증 실패 케이스는 정상 흐름이 완성된 뒤 추가해도 시스템이 동작한다. 그러나 사용자 경험과 데이터 품질을 위해 필수다.

**독립 테스트**: 각 검증 실패 케이스별 POST 요청으로 HTTP 400과 API_SPEC.md에 명시된 정확한 에러 코드·메시지가 반환되는지 확인한다.

**수락 시나리오**:

1. **Given** title을 생략하면, **When** 생성 요청을 보내면, **Then** HTTP 400 + `{ "error": { "code": "VALIDATION_ERROR", "message": "제목을 입력해주세요" } }`
2. **Given** title이 공백 문자만이면, **When** 생성 요청을 보내면, **Then** HTTP 400 + `{ "error": { "code": "VALIDATION_ERROR", "message": "제목을 입력해주세요" } }`
3. **Given** title이 201자이면, **When** 생성 요청을 보내면, **Then** HTTP 400 + `{ "error": { "code": "VALIDATION_ERROR", "message": "제목은 200자 이내로 입력해주세요" } }`
4. **Given** description이 1001자이면, **When** 생성 요청을 보내면, **Then** HTTP 400 + `{ "error": { "code": "VALIDATION_ERROR", "message": "설명은 1000자 이내로 입력해주세요" } }`
5. **Given** priority가 "URGENT"이면, **When** 생성 요청을 보내면, **Then** HTTP 400 + `{ "error": { "code": "VALIDATION_ERROR", "message": "우선순위는 LOW, MEDIUM, HIGH 중 선택해주세요" } }`
6. **Given** dueDate가 어제 날짜이면, **When** 생성 요청을 보내면, **Then** HTTP 400 + `{ "error": { "code": "VALIDATION_ERROR", "message": "종료예정일은 오늘 이후 날짜를 선택해주세요" } }`

---

### 엣지 케이스

- BACKLOG가 비어 있을 때 position은 어떻게 계산되는가? → 기준값이 없으므로 0 − 1024 = −1024
- 동시에 여러 요청이 들어올 경우 position 중복이 발생하는가? → position은 DB 트랜잭션 내에서 계산되어야 함
- plannedStartDate에 YYYY-MM-DD 형식이 아닌 값이 들어오면? → VALIDATION_ERROR
- dueDate가 오늘과 동일한 날짜이면? → 허용됨 (오늘 이후 = 오늘 포함)

---

## 요구사항 *(필수)*

### 기능 요구사항

- **FR-001**: 시스템은 `POST /api/tickets`로 title(필수)·description·priority·plannedStartDate·dueDate를 포함한 JSON 본문을 수신해야 한다
- **FR-002**: 시스템은 title이 1자 이상 200자 이하이고 공백만으로 구성되지 않았는지 검증해야 한다
- **FR-003**: 시스템은 description이 제공된 경우 1000자 이하인지 검증해야 한다
- **FR-004**: 시스템은 priority가 제공된 경우 LOW | MEDIUM | HIGH 중 하나인지 검증해야 한다
- **FR-005**: 시스템은 priority가 생략된 경우 "MEDIUM"을 기본값으로 사용해야 한다
- **FR-006**: 시스템은 plannedStartDate가 제공된 경우 YYYY-MM-DD 형식인지 검증해야 한다
- **FR-007**: 시스템은 dueDate가 제공된 경우 YYYY-MM-DD 형식이고 오늘 이후(오늘 포함)인지 검증해야 한다
- **FR-008**: 시스템은 생성된 티켓의 status를 항상 "BACKLOG"로 설정해야 한다
- **FR-009**: 시스템은 position을 `min(BACKLOG의 기존 position들) − 1024`로 계산해야 한다; BACKLOG가 비어 있으면 −1024
- **FR-010**: 시스템은 생성된 티켓의 startedAt과 completedAt을 null로 설정해야 한다
- **FR-011**: 시스템은 createdAt과 updatedAt을 생성 시각으로 자동 설정해야 한다
- **FR-012**: 검증 성공 시 시스템은 완전한 티켓 데이터와 함께 HTTP 201을 반환해야 한다
- **FR-013**: 검증 실패 시 시스템은 `{ "error": { "code": "VALIDATION_ERROR", "message": "..." } }` 형식으로 HTTP 400을 반환해야 한다; 에러 메시지는 API_SPEC.md에 명시된 한글 문구와 정확히 일치해야 한다
- **FR-014**: 시스템은 `src/shared/validations/ticket.ts`에 정의된 Zod 스키마를 사용하여 요청을 검증해야 한다

### 주요 엔티티

- **Ticket**: 사용자가 관리하는 작업 항목
  - 식별: `id` (자동 증가)
  - 콘텐츠: `title` (필수, 사용자 입력), `description` (선택, 사용자 입력)
  - 상태: `status` (시스템 고정 = BACKLOG), `position` (시스템 계산)
  - 우선순위: `priority` (사용자 선택 또는 기본값 MEDIUM)
  - 일정: `plannedStartDate` (선택, 사용자 입력, DATE), `dueDate` (선택, 사용자 입력, DATE)
  - 워크플로: `startedAt` (생성 시 null), `completedAt` (생성 시 null)
  - 감사: `createdAt`, `updatedAt` (시스템 자동 설정)

---

## 성공 기준 *(필수)*

### 측정 가능한 결과

- **SC-001**: 유효한 요청은 3초 이내에 생성된 티켓 데이터와 함께 응답을 받는다
- **SC-002**: 생성된 티켓은 항상 BACKLOG 칼럼 최상단(가장 작은 position)에 위치한다
- **SC-003**: 모든 검증 오류 메시지는 API_SPEC.md에 명시된 한글 문구와 100% 일치한다
- **SC-004**: 6가지 검증 오류 케이스(FR-002~FR-007)가 모두 개별적으로 테스트되고 통과한다
- **SC-005**: 동시에 여러 티켓이 생성되더라도 position 중복 없이 각각 올바르게 배치된다

---

## 가정

- MVP는 단일 사용자이므로 인증 없이 누구나 POST 요청 가능
- `dueDate`의 "오늘 이후"는 서버의 Asia/Seoul 기준 날짜를 사용한다
- `position` 계산은 DB 트랜잭션 안에서 수행하여 동시성 문제를 방지한다
- 검증 스키마(`src/shared/validations/ticket.ts`)는 프런트엔드와 백엔드가 공유한다
- 에러 응답은 constitution의 Principle III에 따라 `{ error: { code, message } }` 형식만 허용한다
