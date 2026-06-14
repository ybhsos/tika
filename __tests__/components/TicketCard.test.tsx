import { render, screen, fireEvent } from '@testing-library/react';
import { TicketCard } from '@/client/components/ticket/TicketCard';
import type { TicketWithMeta } from '@/shared/types';

jest.mock('@dnd-kit/sortable', () => ({
  useSortable: jest.fn(() => ({
    attributes: {},
    listeners: {},
    setNodeRef: jest.fn(),
    transform: null,
    transition: null,
    isDragging: false,
  })),
}));

jest.mock('@dnd-kit/utilities', () => ({
  CSS: { Transform: { toString: jest.fn(() => '') } },
}));

const base: TicketWithMeta = {
  id: 1,
  title: '테스트 티켓',
  description: '테스트 설명',
  status: 'TODO',
  priority: 'MEDIUM',
  position: 1024,
  plannedStartDate: null,
  dueDate: null,
  startedAt: null,
  completedAt: null,
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
  isOverdue: false,
};

describe('TicketCard', () => {
  it('C001-1: 제목 + PriorityBadge + DueDateBadge 렌더링', () => {
    const ticket = { ...base, dueDate: '2026-12-31' };
    render(<TicketCard ticket={ticket} />);
    expect(screen.getByText('테스트 티켓')).toBeInTheDocument();
    expect(screen.getByText('보통')).toBeInTheDocument();
    expect(screen.getByText('2026-12-31')).toBeInTheDocument();
  });

  it('C001-2: isOverdue=true → data-overdue="true"', () => {
    const ticket = { ...base, isOverdue: true };
    render(<TicketCard ticket={ticket} />);
    const card = screen.getByRole('button');
    expect(card).toHaveAttribute('data-overdue', 'true');
  });

  it('C001-2: isOverdue=false → data-overdue 속성 없음', () => {
    render(<TicketCard ticket={base} />);
    expect(screen.getByRole('button')).not.toHaveAttribute('data-overdue');
  });

  it('C001-3: status=DONE → ticket-card--done 클래스', () => {
    const ticket = { ...base, status: 'DONE' as const };
    render(<TicketCard ticket={ticket} />);
    expect(screen.getByRole('button')).toHaveClass('ticket-card--done');
  });

  it('C001-4: dueDate=null → DueDateBadge 미렌더링', () => {
    render(<TicketCard ticket={base} />);
    // 날짜 포맷 텍스트가 없어야 함
    expect(screen.queryByText(/^\d{4}-\d{2}-\d{2}$/)).not.toBeInTheDocument();
  });

  it('C001-5: 클릭 → onClick 호출', () => {
    const onClick = jest.fn();
    render(<TicketCard ticket={base} onClick={onClick} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('C001-6: 제목이 .ticket-card-title 클래스 요소에 렌더링', () => {
    render(<TicketCard ticket={base} />);
    const title = screen.getByText('테스트 티켓');
    expect(title).toHaveClass('ticket-card-title');
  });

  it('C001-7: HIGH → badge-priority-high', () => {
    render(<TicketCard ticket={{ ...base, priority: 'HIGH' }} />);
    expect(screen.getByText('높음')).toHaveClass('badge-priority-high');
  });

  it('C001-7: LOW → badge-priority-low', () => {
    render(<TicketCard ticket={{ ...base, priority: 'LOW' }} />);
    expect(screen.getByText('낮음')).toHaveClass('badge-priority-low');
  });

  it('접근성: role=button + aria-label', () => {
    render(<TicketCard ticket={base} />);
    expect(screen.getByRole('button', { name: '티켓: 테스트 티켓' })).toBeInTheDocument();
  });

  it('Enter 키 → onClick 호출', () => {
    const onClick = jest.fn();
    render(<TicketCard ticket={base} onClick={onClick} />);
    fireEvent.keyDown(screen.getByRole('button'), { key: 'Enter' });
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
