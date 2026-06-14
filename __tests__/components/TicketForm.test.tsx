import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TicketForm } from '@/client/components/ticket/TicketForm';

const tomorrow = (() => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
})();

const yesterday = (() => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split('T')[0];
})();

describe('TicketForm', () => {
  describe('C004-1: 생성 모드 초기값', () => {
    it('제목 필드가 비어있음', () => {
      render(
        <TicketForm mode="create" onSubmit={jest.fn()} onCancel={jest.fn()} />
      );
      expect(screen.getByLabelText('제목')).toHaveValue('');
    });

    it('우선순위 기본값 MEDIUM("보통")', () => {
      render(
        <TicketForm mode="create" onSubmit={jest.fn()} onCancel={jest.fn()} />
      );
      expect(screen.getByLabelText('우선순위')).toHaveValue('MEDIUM');
    });
  });

  describe('C004-2: 수정 모드 초기값', () => {
    it('initialData 값으로 필드 초기화', () => {
      render(
        <TicketForm
          mode="edit"
          initialData={{ title: '기존 제목', description: '기존 설명', priority: 'HIGH' }}
          onSubmit={jest.fn()}
          onCancel={jest.fn()}
        />
      );
      expect(screen.getByLabelText('제목')).toHaveValue('기존 제목');
      expect(screen.getByLabelText('설명')).toHaveValue('기존 설명');
      expect(screen.getByLabelText('우선순위')).toHaveValue('HIGH');
    });
  });

  describe('C004-3: 빈 제목 검증', () => {
    it('빈 제목 제출 → "제목을 입력해주세요" 에러', async () => {
      render(
        <TicketForm mode="create" onSubmit={jest.fn()} onCancel={jest.fn()} />
      );
      fireEvent.submit(screen.getByRole('button', { name: '생성' }).closest('form')!);
      await waitFor(() => {
        expect(screen.getByText('제목을 입력해주세요')).toBeInTheDocument();
      });
    });
  });

  describe('C004-4: 과거 종료예정일 검증', () => {
    it('과거 dueDate → 에러 메시지', async () => {
      const user = userEvent.setup();
      render(
        <TicketForm mode="create" onSubmit={jest.fn()} onCancel={jest.fn()} />
      );
      await user.type(screen.getByLabelText('제목'), '테스트');
      await user.type(screen.getByLabelText('종료예정일'), yesterday);
      fireEvent.submit(screen.getByRole('button', { name: '생성' }).closest('form')!);
      await waitFor(() => {
        expect(
          screen.getByText('종료예정일은 오늘 이후 날짜를 선택해주세요')
        ).toBeInTheDocument();
      });
    });
  });

  describe('C004-5: plannedStartDate input 렌더링', () => {
    it('시작예정일 date input 존재', () => {
      render(
        <TicketForm mode="create" onSubmit={jest.fn()} onCancel={jest.fn()} />
      );
      expect(screen.getByLabelText('시작예정일')).toHaveAttribute('type', 'date');
    });
  });

  describe('C004-6: 유효한 데이터 제출', () => {
    it('제목 입력 후 제출 → onSubmit 호출 + 데이터 확인', async () => {
      const onSubmit = jest.fn();
      const user = userEvent.setup();
      render(
        <TicketForm mode="create" onSubmit={onSubmit} onCancel={jest.fn()} />
      );
      await user.type(screen.getByLabelText('제목'), '새 티켓');
      fireEvent.submit(screen.getByRole('button', { name: '생성' }).closest('form')!);
      await waitFor(() => {
        expect(onSubmit).toHaveBeenCalledWith(
          expect.objectContaining({ title: '새 티켓', priority: 'MEDIUM' })
        );
      });
    });
  });

  describe('C004-7: isLoading', () => {
    it('isLoading=true → 제출 버튼 비활성화 + "처리중..."', () => {
      render(
        <TicketForm mode="create" onSubmit={jest.fn()} onCancel={jest.fn()} isLoading />
      );
      const submitBtn = screen.getByRole('button', { name: '처리중...' });
      expect(submitBtn).toBeDisabled();
    });
  });

  it('취소 버튼 클릭 → onCancel 호출', () => {
    const onCancel = jest.fn();
    render(
      <TicketForm mode="create" onSubmit={jest.fn()} onCancel={onCancel} />
    );
    fireEvent.click(screen.getByRole('button', { name: '취소' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
