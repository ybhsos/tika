/** @jest-environment node */

import { createTicketSchema } from '@/shared/validations/ticket';

function firstError(data: unknown): string | undefined {
  const result = createTicketSchema.safeParse(data);
  if (!result.success) {
    return result.error.errors[0].message;
  }
  return undefined;
}

describe('TC-API-001: POST /api/tickets 입력 검증', () => {
  it('TC-001-3: 제목 누락 → "제목을 입력해주세요"', () => {
    expect(firstError({})).toBe('제목을 입력해주세요');
  });

  it('TC-001-4: 빈 제목 → "제목을 입력해주세요"', () => {
    expect(firstError({ title: '' })).toBe('제목을 입력해주세요');
  });

  it('TC-001-5: 공백만 제목 → "제목을 입력해주세요"', () => {
    expect(firstError({ title: '   ' })).toBe('제목을 입력해주세요');
  });

  it('TC-001-6: 제목 201자 → "제목은 200자 이내로 입력해주세요"', () => {
    expect(firstError({ title: 'a'.repeat(201) })).toBe('제목은 200자 이내로 입력해주세요');
  });

  it('TC-001-7: 설명 1001자 → "설명은 1000자 이내로 입력해주세요"', () => {
    expect(firstError({ title: 'ok', description: 'a'.repeat(1001) })).toBe(
      '설명은 1000자 이내로 입력해주세요'
    );
  });

  it('TC-001-8: priority="URGENT" → "우선순위는 LOW, MEDIUM, HIGH 중 선택해주세요"', () => {
    expect(firstError({ title: 'ok', priority: 'URGENT' })).toBe(
      '우선순위는 LOW, MEDIUM, HIGH 중 선택해주세요'
    );
  });

  it('TC-001-9: 과거 dueDate → "종료예정일은 오늘 이후 날짜를 선택해주세요"', () => {
    expect(firstError({ title: 'ok', dueDate: '2020-01-01' })).toBe(
      '종료예정일은 오늘 이후 날짜를 선택해주세요'
    );
  });

  it('유효한 입력 → success=true', () => {
    const result = createTicketSchema.safeParse({ title: '유효한 제목', priority: 'HIGH' });
    expect(result.success).toBe(true);
  });
});
