import { renderHook, act } from '@testing-library/react';
import { useTickets } from '@/client/hooks/useTickets';
import { ticketApi } from '@/client/api/ticketApi';
import type { BoardData, TicketWithMeta } from '@/shared/types';

jest.mock('@/client/api/ticketApi');

const mockedApi = ticketApi as jest.Mocked<typeof ticketApi>;

const makeTicket = (id: number, status: TicketWithMeta['status'] = 'TODO'): TicketWithMeta => ({
  id,
  title: `티켓 ${id}`,
  description: null,
  status,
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

describe('useTickets', () => {
  beforeEach(() => jest.clearAllMocks());

  it('초기 board 상태 반환', () => {
    const initial: BoardData = {
      board: { BACKLOG: [], TODO: [makeTicket(1)], IN_PROGRESS: [], DONE: [] },
      total: 1,
    };
    const { result } = renderHook(() => useTickets(initial));
    expect(result.current.board).toEqual(initial);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  describe('create', () => {
    it('성공 → getBoard 호출하여 board 갱신', async () => {
      const newBoard: BoardData = {
        board: { BACKLOG: [], TODO: [makeTicket(10)], IN_PROGRESS: [], DONE: [] },
        total: 1,
      };
      mockedApi.create.mockResolvedValue(makeTicket(10) as never);
      mockedApi.getBoard.mockResolvedValue(newBoard);

      const { result } = renderHook(() => useTickets(emptyBoard));

      await act(async () => {
        await result.current.create({ title: '새 티켓', priority: 'MEDIUM' });
      });

      expect(mockedApi.create).toHaveBeenCalledWith({ title: '새 티켓', priority: 'MEDIUM' });
      expect(result.current.board).toEqual(newBoard);
      expect(result.current.isLoading).toBe(false);
    });

    it('실패 → error 설정, board 변경 없음', async () => {
      mockedApi.create.mockRejectedValue(new Error('생성 실패'));

      const { result } = renderHook(() => useTickets(emptyBoard));

      await act(async () => {
        await result.current.create({ title: '', priority: 'MEDIUM' });
      });

      expect(result.current.error).toBe('생성 실패');
      expect(result.current.board).toEqual(emptyBoard);
    });
  });

  describe('update', () => {
    it('성공 → getBoard 호출', async () => {
      const updatedBoard: BoardData = {
        board: { BACKLOG: [], TODO: [makeTicket(1)], IN_PROGRESS: [], DONE: [] },
        total: 1,
      };
      mockedApi.update.mockResolvedValue(makeTicket(1) as never);
      mockedApi.getBoard.mockResolvedValue(updatedBoard);

      const { result } = renderHook(() => useTickets(emptyBoard));

      await act(async () => {
        await result.current.update(1, { title: '수정' });
      });

      expect(mockedApi.update).toHaveBeenCalledWith(1, { title: '수정' });
      expect(result.current.board).toEqual(updatedBoard);
    });

    it('실패 → error 설정', async () => {
      mockedApi.update.mockRejectedValue(new Error('수정 실패'));

      const { result } = renderHook(() => useTickets(emptyBoard));

      await act(async () => {
        await result.current.update(99, { title: 'x' });
      });

      expect(result.current.error).toBe('수정 실패');
    });
  });

  describe('remove', () => {
    it('성공 → getBoard 호출', async () => {
      mockedApi.remove.mockResolvedValue(undefined);
      mockedApi.getBoard.mockResolvedValue(emptyBoard);

      const { result } = renderHook(() => useTickets(emptyBoard));

      await act(async () => {
        await result.current.remove(1);
      });

      expect(mockedApi.remove).toHaveBeenCalledWith(1);
      expect(result.current.isLoading).toBe(false);
    });

    it('실패 → error 설정', async () => {
      mockedApi.remove.mockRejectedValue(new Error('삭제 실패'));

      const { result } = renderHook(() => useTickets(emptyBoard));

      await act(async () => {
        await result.current.remove(99);
      });

      expect(result.current.error).toBe('삭제 실패');
    });
  });

  describe('reorder (낙관적 업데이트)', () => {
    it('성공 → 낙관적으로 board 업데이트 후 getBoard 동기화', async () => {
      const initial: BoardData = {
        board: { BACKLOG: [], TODO: [makeTicket(1), makeTicket(2)], IN_PROGRESS: [], DONE: [] },
        total: 2,
      };
      const synced: BoardData = {
        board: { BACKLOG: [], TODO: [], IN_PROGRESS: [makeTicket(1, 'IN_PROGRESS')], DONE: [makeTicket(2, 'DONE')] },
        total: 2,
      };
      mockedApi.reorder.mockResolvedValue(undefined as never);
      mockedApi.getBoard.mockResolvedValue(synced);

      const { result } = renderHook(() => useTickets(initial));

      await act(async () => {
        await result.current.reorder(1, 'IN_PROGRESS', 2048);
      });

      expect(mockedApi.reorder).toHaveBeenCalledWith({ ticketId: 1, status: 'IN_PROGRESS', position: 2048 });
      expect(result.current.board).toEqual(synced);
    });

    it('실패 → board 롤백 + error 설정', async () => {
      const initial: BoardData = {
        board: { BACKLOG: [], TODO: [makeTicket(1)], IN_PROGRESS: [], DONE: [] },
        total: 1,
      };
      mockedApi.reorder.mockRejectedValue(new Error('재정렬 실패'));

      const { result } = renderHook(() => useTickets(initial));

      await act(async () => {
        await result.current.reorder(1, 'IN_PROGRESS', 2048);
      });

      expect(result.current.board).toEqual(initial);
      expect(result.current.error).toBe('재정렬 실패');
    });
  });

  describe('complete (낙관적 업데이트)', () => {
    it('성공 → DONE으로 낙관적 업데이트 후 getBoard 동기화', async () => {
      const initial: BoardData = {
        board: { BACKLOG: [], TODO: [makeTicket(1)], IN_PROGRESS: [], DONE: [] },
        total: 1,
      };
      const synced: BoardData = {
        board: { BACKLOG: [], TODO: [], IN_PROGRESS: [], DONE: [makeTicket(1, 'DONE')] },
        total: 1,
      };
      mockedApi.complete.mockResolvedValue(makeTicket(1, 'DONE') as never);
      mockedApi.getBoard.mockResolvedValue(synced);

      const { result } = renderHook(() => useTickets(initial));

      await act(async () => {
        await result.current.complete(1);
      });

      expect(mockedApi.complete).toHaveBeenCalledWith(1);
      expect(result.current.board).toEqual(synced);
    });

    it('실패 → board 롤백 + error 설정', async () => {
      const initial: BoardData = {
        board: { BACKLOG: [], TODO: [makeTicket(5)], IN_PROGRESS: [], DONE: [] },
        total: 1,
      };
      mockedApi.complete.mockRejectedValue(new Error('완료 처리 실패'));

      const { result } = renderHook(() => useTickets(initial));

      await act(async () => {
        await result.current.complete(5);
      });

      expect(result.current.board).toEqual(initial);
      expect(result.current.error).toBe('완료 처리 실패');
    });
  });
});
