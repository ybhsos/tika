import { render, screen, fireEvent } from '@testing-library/react';
import { ConfirmDialog } from '@/client/components/ui/ConfirmDialog';

describe('ConfirmDialog', () => {
  it('isOpen=false → 렌더링 안 됨', () => {
    render(
      <ConfirmDialog
        isOpen={false}
        message="정말 삭제하시겠습니까?"
        onConfirm={jest.fn()}
        onCancel={jest.fn()}
      />
    );
    expect(screen.queryByText('정말 삭제하시겠습니까?')).not.toBeInTheDocument();
  });

  it('message prop 텍스트 표시', () => {
    render(
      <ConfirmDialog
        isOpen={true}
        message="정말 삭제하시겠습니까?"
        onConfirm={jest.fn()}
        onCancel={jest.fn()}
      />
    );
    expect(screen.getByText('정말 삭제하시겠습니까?')).toBeInTheDocument();
  });

  it('확인 버튼 클릭 → onConfirm 호출', () => {
    const onConfirm = jest.fn();
    render(
      <ConfirmDialog
        isOpen={true}
        message="삭제하시겠습니까?"
        onConfirm={onConfirm}
        onCancel={jest.fn()}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: '확인' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('취소 버튼 클릭 → onCancel 호출', () => {
    const onCancel = jest.fn();
    render(
      <ConfirmDialog
        isOpen={true}
        message="삭제하시겠습니까?"
        onConfirm={jest.fn()}
        onCancel={onCancel}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: '취소' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('확인 버튼에 btn-danger 클래스', () => {
    render(
      <ConfirmDialog
        isOpen={true}
        message="삭제하시겠습니까?"
        onConfirm={jest.fn()}
        onCancel={jest.fn()}
      />
    );
    expect(screen.getByRole('button', { name: '확인' })).toHaveClass('btn-danger');
  });
});
