import { render, screen } from '@testing-library/react';
import { TicketDetailView } from '@/client/components/ticket/TicketDetailView';
import type { TicketWithMeta } from '@/shared/types';

const base: TicketWithMeta = {
  id: 1,
  title: '테스트',
  description: null,
  status: 'IN_PROGRESS',
  priority: 'MEDIUM',
  position: 0,
  plannedStartDate: null,
  dueDate: null,
  startedAt: new Date('2026-03-01T09:00:00.000Z'),
  completedAt: null,
  createdAt: new Date('2026-01-15T00:00:00.000Z'),
  updatedAt: new Date('2026-01-15T00:00:00.000Z'),
  isOverdue: false,
};

describe('TicketDetailView', () => {
  it('status 한글명 표시', () => {
    render(<TicketDetailView ticket={base} />);
    expect(screen.getByText('진행 중')).toBeInTheDocument();
  });

  it('startedAt 날짜 표시 (YYYY-MM-DD)', () => {
    render(<TicketDetailView ticket={base} />);
    expect(screen.getByText('2026-03-01')).toBeInTheDocument();
  });

  it('createdAt 날짜 표시', () => {
    render(<TicketDetailView ticket={base} />);
    expect(screen.getByText('2026-01-15')).toBeInTheDocument();
  });

  it('null 필드 → "-" 표시', () => {
    render(<TicketDetailView ticket={base} />);
    // completedAt is null → "-"
    const dashes = screen.getAllByText('-');
    expect(dashes.length).toBeGreaterThanOrEqual(1);
  });

  it('DONE 상태 표시', () => {
    const ticket = {
      ...base,
      status: 'DONE' as const,
      completedAt: new Date('2026-03-10T00:00:00.000Z'),
    };
    render(<TicketDetailView ticket={ticket} />);
    expect(screen.getByText('완료')).toBeInTheDocument();
    expect(screen.getByText('2026-03-10')).toBeInTheDocument();
  });
});
