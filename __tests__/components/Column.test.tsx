import { render, screen, fireEvent } from '@testing-library/react';
import { Column } from '@/client/components/board/Column';
import type { TicketWithMeta } from '@/shared/types';

jest.mock('@dnd-kit/core', () => ({
  useDroppable: jest.fn(() => ({ setNodeRef: jest.fn(), isOver: false })),
}));

jest.mock('@dnd-kit/sortable', () => ({
  SortableContext: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  verticalListSortingStrategy: 'vertical',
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

const makeTicket = (id: number, title: string): TicketWithMeta => ({
  id,
  title,
  description: null,
  status: 'TODO',
  priority: 'MEDIUM',
  position: id * 1024,
  plannedStartDate: null,
  dueDate: null,
  startedAt: null,
  completedAt: null,
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
  isOverdue: false,
});

describe('Column', () => {
  it('C002-1: 티켓 있을 때 TicketCard 목록 렌더링', () => {
    const tickets = [makeTicket(1, '티켓A'), makeTicket(2, '티켓B')];
    render(<Column status="TODO" tickets={tickets} onTicketClick={jest.fn()} />);
    expect(screen.getByText('티켓A')).toBeInTheDocument();
    expect(screen.getByText('티켓B')).toBeInTheDocument();
  });

  it('C002-2: 빈 칼럼 → 안내 메시지 표시', () => {
    render(<Column status="TODO" tickets={[]} onTicketClick={jest.fn()} />);
    expect(screen.getByText('이 칼럼에 티켓이 없습니다')).toBeInTheDocument();
  });

  it('C002-3: 칼럼 헤더에 한글 이름 표시', () => {
    render(<Column status="IN_PROGRESS" tickets={[]} onTicketClick={jest.fn()} />);
    expect(screen.getByText('진행 중')).toBeInTheDocument();
  });

  it('C002-3: 칼럼 헤더에 티켓 수 표시', () => {
    const tickets = [makeTicket(1, '티켓A'), makeTicket(2, '티켓B')];
    render(<Column status="TODO" tickets={tickets} onTicketClick={jest.fn()} />);
    expect(screen.getByText('2')).toHaveClass('column-count');
  });

  it('data-status 속성에 status 값 설정', () => {
    const { container } = render(
      <Column status="BACKLOG" tickets={[]} onTicketClick={jest.fn()} />
    );
    expect(container.querySelector('[data-status="BACKLOG"]')).toBeInTheDocument();
  });

  it('카드 클릭 → onTicketClick 호출 (해당 ticket 전달)', () => {
    const tickets = [makeTicket(1, '클릭 티켓')];
    const onTicketClick = jest.fn();
    render(<Column status="TODO" tickets={tickets} onTicketClick={onTicketClick} />);
    fireEvent.click(screen.getByRole('button', { name: '티켓: 클릭 티켓' }));
    expect(onTicketClick).toHaveBeenCalledWith(tickets[0]);
  });
});
