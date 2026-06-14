import { render, screen, fireEvent } from '@testing-library/react';
import { BoardHeader } from '@/client/components/board/BoardHeader';

describe('BoardHeader', () => {
  it('타이틀 "Tika" 표시', () => {
    render(<BoardHeader onCreateClick={jest.fn()} />);
    expect(screen.getByText('Tika')).toBeInTheDocument();
  });

  it('검색 input 비활성화 상태 (준비 중)', () => {
    render(<BoardHeader onCreateClick={jest.fn()} />);
    const searchInput = screen.getByPlaceholderText('검색 (준비 중)');
    expect(searchInput).toBeDisabled();
  });

  it('"새 업무" 버튼 클릭 → onCreateClick 호출', () => {
    const onCreateClick = jest.fn();
    render(<BoardHeader onCreateClick={onCreateClick} />);
    fireEvent.click(screen.getByRole('button', { name: '새 업무' }));
    expect(onCreateClick).toHaveBeenCalledTimes(1);
  });
});
