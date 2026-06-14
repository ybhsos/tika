import { ticketApi } from '@/client/api/ticketApi';

const mockFetch = (body: unknown, status = 200) => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: jest.fn().mockResolvedValue(body),
  } as unknown as Response);
};

describe('ticketApi', () => {
  afterEach(() => jest.restoreAllMocks());

  describe('getBoard', () => {
    it('GET /api/tickets → BoardData 반환', async () => {
      const data = { board: { BACKLOG: [], TODO: [], IN_PROGRESS: [], DONE: [] }, total: 0 };
      mockFetch(data);
      const result = await ticketApi.getBoard();
      expect(result).toEqual(data);
      expect(fetch).toHaveBeenCalledWith('/api/tickets');
    });

    it('응답 실패 → Error throw (error.message)', async () => {
      mockFetch({ error: { message: '서버 오류' } }, 500);
      await expect(ticketApi.getBoard()).rejects.toThrow('서버 오류');
    });
  });

  describe('create', () => {
    it('POST /api/tickets → Ticket 반환', async () => {
      const ticket = { id: 1, title: '새 티켓', status: 'TODO', priority: 'MEDIUM' };
      mockFetch(ticket, 201);
      const input = { title: '새 티켓', priority: 'MEDIUM' as const };
      const result = await ticketApi.create(input);
      expect(result).toEqual(ticket);
      expect(fetch).toHaveBeenCalledWith(
        '/api/tickets',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        })
      );
    });

    it('400 응답 → error.message throw', async () => {
      mockFetch({ error: { message: '제목을 입력해주세요' } }, 400);
      await expect(ticketApi.create({ title: '', priority: 'MEDIUM' })).rejects.toThrow(
        '제목을 입력해주세요'
      );
    });
  });

  describe('update', () => {
    it('PATCH /api/tickets/:id → 업데이트된 Ticket 반환', async () => {
      const updated = { id: 5, title: '수정된 제목', status: 'TODO', priority: 'HIGH' };
      mockFetch(updated);
      const result = await ticketApi.update(5, { title: '수정된 제목', priority: 'HIGH' });
      expect(result).toEqual(updated);
      expect(fetch).toHaveBeenCalledWith(
        '/api/tickets/5',
        expect.objectContaining({ method: 'PATCH' })
      );
    });
  });

  describe('remove', () => {
    it('DELETE /api/tickets/:id → 성공 시 void', async () => {
      mockFetch({}, 204);
      await expect(ticketApi.remove(3)).resolves.toBeUndefined();
      expect(fetch).toHaveBeenCalledWith('/api/tickets/3', expect.objectContaining({ method: 'DELETE' }));
    });

    it('DELETE 실패 → Error throw', async () => {
      mockFetch({ error: { message: '티켓을 찾을 수 없습니다' } }, 404);
      await expect(ticketApi.remove(99)).rejects.toThrow('티켓을 찾을 수 없습니다');
    });
  });

  describe('reorder', () => {
    it('PATCH /api/tickets/reorder 호출', async () => {
      mockFetch({});
      const input = { ticketId: 1, status: 'TODO' as const, position: 2048 };
      await ticketApi.reorder(input);
      expect(fetch).toHaveBeenCalledWith(
        '/api/tickets/reorder',
        expect.objectContaining({ method: 'PATCH', body: JSON.stringify(input) })
      );
    });
  });

  describe('complete', () => {
    it('PATCH /api/tickets/:id/complete → Ticket 반환', async () => {
      const done = { id: 7, status: 'DONE', completedAt: '2026-06-14' };
      mockFetch(done);
      const result = await ticketApi.complete(7);
      expect(result).toEqual(done);
      expect(fetch).toHaveBeenCalledWith(
        '/api/tickets/7/complete',
        expect.objectContaining({ method: 'PATCH' })
      );
    });
  });

  describe('에러 폴백', () => {
    it('error.message 없는 응답 → "Unknown error" throw', async () => {
      mockFetch({ error: {} }, 500);
      await expect(ticketApi.getBoard()).rejects.toThrow('Unknown error');
    });
  });
});
