import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BoardContainer } from '@/client/components/board/BoardContainer';
import { useTickets } from '@/client/hooks/useTickets';
import type { BoardData, TicketWithMeta } from '@/shared/types';

jest.mock('next/dynamic', () => ({
  __esModule: true,
  default: (_importFn: unknown, _opts: unknown) => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('@/client/components/board/Board').Board;
  },
}));

jest.mock('@/client/components/board/Board', () => ({
  Board: ({
    filterBar,
    board,
    onTicketClick,
  }: {
    filterBar?: React.ReactNode;
    board: BoardData;
    onTicketClick?: (t: TicketWithMeta) => void;
  }) => (
    <div>
      {filterBar}
      <span>백로그</span>
      {board.board.TODO.map((t) => (
        <button key={t.id} aria-label={`티켓: ${t.title}`} onClick={() => onTicketClick?.(t)}>
          {t.title}
        </button>
      ))}
    </div>
  ),
}));

jest.mock('@/client/hooks/useTickets');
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

const mockedUseTickets = useTickets as jest.MockedFunction<typeof useTickets>;

const makeTicket = (id: number): TicketWithMeta => ({
  id,
  title: `티켓 ${id}`,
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

const emptyBoard: BoardData = {
  board: { BACKLOG: [], TODO: [], IN_PROGRESS: [], DONE: [] },
  total: 0,
};

const defaultHook = {
  board: emptyBoard,
  isLoading: false,
  error: null,
  create: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
  reorder: jest.fn(),
  complete: jest.fn(),
};

beforeEach(() => {
  mockedUseTickets.mockReturnValue({ ...defaultHook });
  jest.clearAllMocks();
});

describe('BoardContainer', () => {
  it('BoardHeader + Board 렌더링', () => {
    render(<BoardContainer initialData={emptyBoard} />);
    expect(screen.getByText('Tika')).toBeInTheDocument();
    expect(screen.getByText('백로그')).toBeInTheDocument();
  });

  it('"새 업무" 클릭 → 생성 모달 열림', () => {
    render(<BoardContainer initialData={emptyBoard} />);
    fireEvent.click(screen.getByRole('button', { name: '새 업무' }));
    expect(screen.getByText('새 업무 생성')).toBeInTheDocument();
  });

  it('생성 폼 제출 → create 호출 + 모달 닫힘', async () => {
    const create = jest.fn().mockResolvedValue(undefined);
    mockedUseTickets.mockReturnValue({ ...defaultHook, create });

    render(<BoardContainer initialData={emptyBoard} />);
    fireEvent.click(screen.getByRole('button', { name: '새 업무' }));

    const titleInput = screen.getByLabelText('제목');
    fireEvent.change(titleInput, { target: { value: '새 티켓' } });
    fireEvent.submit(titleInput.closest('form')!);

    await waitFor(() => {
      expect(create).toHaveBeenCalledWith(
        expect.objectContaining({ title: '새 티켓' })
      );
    });
  });

  it('티켓 클릭 → 티켓 상세 모달 열림', () => {
    const boardWithTicket: BoardData = {
      board: { BACKLOG: [], TODO: [makeTicket(1)], IN_PROGRESS: [], DONE: [] },
      total: 1,
    };
    mockedUseTickets.mockReturnValue({ ...defaultHook, board: boardWithTicket });

    render(<BoardContainer initialData={boardWithTicket} />);
    fireEvent.click(screen.getByRole('button', { name: '티켓: 티켓 1' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('FilterBar 렌더링', () => {
    render(<BoardContainer initialData={emptyBoard} />);
    expect(screen.getByText('이번주 업무')).toBeInTheDocument();
    expect(screen.getByText('일정 초과')).toBeInTheDocument();
  });

  it('error 상태 → 에러 표시 없음 (hook이 내부 관리)', () => {
    mockedUseTickets.mockReturnValue({ ...defaultHook, error: '오류 발생' });
    render(<BoardContainer initialData={emptyBoard} />);
    // BoardContainer renders regardless of error; hook manages recovery
    expect(screen.getByText('Tika')).toBeInTheDocument();
  });
});
