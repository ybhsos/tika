import { render, screen } from '@testing-library/react';
import { Board } from '@/client/components/board/Board';
import type { BoardData, TicketWithMeta } from '@/shared/types';

jest.mock('@dnd-kit/core', () => ({
  DndContext: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  DragOverlay: ({ children }: { children: React.ReactNode }) => <>{children ?? null}</>,
  useSensor: jest.fn(),
  useSensors: jest.fn(() => []),
  MouseSensor: jest.fn(),
  TouchSensor: jest.fn(),
  closestCorners: jest.fn(),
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

const emptyBoard: BoardData = {
  board: { BACKLOG: [], TODO: [], IN_PROGRESS: [], DONE: [] },
  total: 0,
};

describe('Board', () => {
  it('C003-1: 4개 칼럼 모두 렌더링 (한글명)', () => {
    render(<Board board={emptyBoard} onTicketClick={jest.fn()} />);
    expect(screen.getByText('백로그')).toBeInTheDocument();
    expect(screen.getByText('할 일')).toBeInTheDocument();
    expect(screen.getByText('진행 중')).toBeInTheDocument();
    expect(screen.getByText('완료')).toBeInTheDocument();
  });

  it('C003-2: BACKLOG 칼럼이 .board-sidebar 안에 위치', () => {
    const { container } = render(<Board board={emptyBoard} onTicketClick={jest.fn()} />);
    const sidebar = container.querySelector('.board-sidebar');
    expect(sidebar).toBeInTheDocument();
    expect(sidebar).toHaveTextContent('백로그');
  });

  it('C003-3: TODO/IN_PROGRESS/DONE이 .board-main 안에 위치', () => {
    const { container } = render(<Board board={emptyBoard} onTicketClick={jest.fn()} />);
    const main = container.querySelector('.board-main');
    expect(main).toHaveTextContent('할 일');
    expect(main).toHaveTextContent('진행 중');
    expect(main).toHaveTextContent('완료');
  });

  it('filterBar prop이 .board-main 상단에 렌더링', () => {
    render(
      <Board
        board={emptyBoard}
        onTicketClick={jest.fn()}
        filterBar={<div data-testid="filter-bar">필터바</div>}
      />
    );
    expect(screen.getByTestId('filter-bar')).toBeInTheDocument();
  });

  it('activeTicket 전달 시 DragOverlay에 렌더링', () => {
    const activeTicket: TicketWithMeta = {
      id: 99,
      title: '드래그 중 티켓',
      description: null,
      status: 'TODO',
      priority: 'HIGH',
      position: 0,
      plannedStartDate: null,
      dueDate: null,
      startedAt: null,
      completedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      isOverdue: false,
    };
    render(
      <Board board={emptyBoard} onTicketClick={jest.fn()} activeTicket={activeTicket} />
    );
    expect(screen.getByText('드래그 중 티켓')).toBeInTheDocument();
  });
});
