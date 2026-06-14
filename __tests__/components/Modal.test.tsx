import { render, screen, fireEvent } from '@testing-library/react';
import { Modal } from '@/client/components/ui/Modal';

const TestModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => (
  <Modal isOpen={isOpen} onClose={onClose}>
    <div>모달 내용</div>
  </Modal>
);

describe('Modal', () => {
  it('isOpen=false → 렌더링 안 됨', () => {
    render(<TestModal isOpen={false} onClose={jest.fn()} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByText('모달 내용')).not.toBeInTheDocument();
  });

  it('isOpen=true → 오버레이 + 컨텐츠 표시', () => {
    render(<TestModal isOpen={true} onClose={jest.fn()} />);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('모달 내용')).toBeInTheDocument();
  });

  it('ESC 키 → onClose 호출', () => {
    const onClose = jest.fn();
    render(<TestModal isOpen={true} onClose={onClose} />);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('오버레이(modal-overlay) 클릭 → onClose 호출', () => {
    const onClose = jest.fn();
    render(<TestModal isOpen={true} onClose={onClose} />);
    const overlay = document.querySelector('.modal-overlay')!;
    fireEvent.click(overlay);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('컨텐츠(modal-content) 클릭 → onClose 미호출', () => {
    const onClose = jest.fn();
    render(<TestModal isOpen={true} onClose={onClose} />);
    const content = document.querySelector('.modal-content')!;
    fireEvent.click(content);
    expect(onClose).not.toHaveBeenCalled();
  });
});
