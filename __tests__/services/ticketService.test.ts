/** @jest-environment node */

import { ticketService } from '@/server/services/ticketService';
import { db } from '@/server/db';
import { tickets } from '@/server/db/schema';

afterEach(async () => {
  await db.delete(tickets);
});

describe('ticketService.create — TC-API-001', () => {
  it('TC-001-1: 필수 필드만으로 생성 → status=BACKLOG, priority=MEDIUM', async () => {
    const ticket = await ticketService.create({ title: '테스트 할일' });

    expect(ticket.id).toBeDefined();
    expect(ticket.title).toBe('테스트 할일');
    expect(ticket.status).toBe('BACKLOG');
    expect(ticket.priority).toBe('MEDIUM');
    expect(ticket.description).toBeNull();
    expect(ticket.plannedStartDate).toBeNull();
    expect(ticket.dueDate).toBeNull();
    expect(ticket.createdAt).toBeInstanceOf(Date);
    expect(ticket.updatedAt).toBeInstanceOf(Date);
  });

  it('TC-001-2: 전체 필드로 생성 → 모든 필드 반영', async () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    const ticket = await ticketService.create({
      title: '전체 필드 티켓',
      description: '상세 설명',
      priority: 'HIGH',
      plannedStartDate: '2026-06-20',
      dueDate: tomorrowStr,
    });

    expect(ticket.title).toBe('전체 필드 티켓');
    expect(ticket.description).toBe('상세 설명');
    expect(ticket.priority).toBe('HIGH');
    expect(ticket.plannedStartDate).toBe('2026-06-20');
    expect(ticket.dueDate).toBe(tomorrowStr);
    expect(ticket.status).toBe('BACKLOG');
  });

  it('TC-001-10: position 자동 할당 → 나중 생성 티켓이 더 작은 position (맨 위 배치)', async () => {
    const first = await ticketService.create({ title: '첫 번째 티켓' });
    const second = await ticketService.create({ title: '두 번째 티켓' });

    expect(second.position).toBeLessThan(first.position);
    expect(first.position - second.position).toBe(1024);
  });

  it('TC-001-11: startedAt/completedAt 초기값 → 모두 null', async () => {
    const ticket = await ticketService.create({ title: '초기값 확인' });

    expect(ticket.startedAt).toBeNull();
    expect(ticket.completedAt).toBeNull();
  });
});
