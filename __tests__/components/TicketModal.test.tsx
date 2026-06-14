import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { TicketModal } from '@/client/components/ticket/TicketModal';
import type { TicketWithMeta } from '@/shared/types';

const ticket: TicketWithMeta = {
  id: 42,
  title: '테스트 티켓',
  description: '설명',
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

describe('TicketModal', () => {
  it('C005-1: isOpen=false → 렌더링 없음', () => {
    render(
      <TicketModal
        ticket={ticket}
        isOpen={false}
        onClose={jest.fn()}
        onUpdate={jest.fn()}
        onDelete={jest.fn()}
      />
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('C005-2: TicketDetailView 렌더링', () => {
    render(
      <TicketModal
        ticket={ticket}
        isOpen={true}
        onClose={jest.fn()}
        onUpdate={jest.fn()}
        onDelete={jest.fn()}
      />
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('테스트 티켓')).toBeInTheDocument();
  });

  it('C005-3: TicketForm에 initialData 전달 (수정 모드)', () => {
    render(
      <TicketModal
        ticket={ticket}
        isOpen={true}
        onClose={jest.fn()}
        onUpdate={jest.fn()}
        onDelete={jest.fn()}
      />
    );
    expect(screen.getByLabelText('제목')).toHaveValue('테스트 티켓');
    expect(screen.getByLabelText('설명')).toHaveValue('설명');
  });

  it('C005-4: ESC → onClose 호출', () => {
    const onClose = jest.fn();
    render(
      <TicketModal
        ticket={ticket}
        isOpen={true}
        onClose={onClose}
        onUpdate={jest.fn()}
        onDelete={jest.fn()}
      />
    );
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('C005-5: 오버레이 클릭 → onClose 호출', () => {
    const onClose = jest.fn();
    const { container } = render(
      <TicketModal
        ticket={ticket}
        isOpen={true}
        onClose={onClose}
        onUpdate={jest.fn()}
        onDelete={jest.fn()}
      />
    );
    fireEvent.click(container.querySelector('.modal-overlay')!);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('C005-6: 삭제 → ConfirmDialog → 확인 → onDelete(ticket.id)', async () => {
    const onDelete = jest.fn();
    render(
      <TicketModal
        ticket={ticket}
        isOpen={true}
        onClose={jest.fn()}
        onUpdate={jest.fn()}
        onDelete={onDelete}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: '삭제' }));
    await waitFor(() => {
      expect(screen.getByText('정말 삭제하시겠습니까?')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: '확인' }));
    expect(onDelete).toHaveBeenCalledWith(42);
  });

  it('C005-7: form submit → onUpdate(ticket.id, data)', async () => {
    const onUpdate = jest.fn();
    render(
      <TicketModal
        ticket={ticket}
        isOpen={true}
        onClose={jest.fn()}
        onUpdate={onUpdate}
        onDelete={jest.fn()}
      />
    );
    fireEvent.submit(screen.getByRole('button', { name: '저장' }).closest('form')!);
    await waitFor(() => {
      expect(onUpdate).toHaveBeenCalledWith(
        42,
        expect.objectContaining({ title: '테스트 티켓' })
      );
    });
  });
});
