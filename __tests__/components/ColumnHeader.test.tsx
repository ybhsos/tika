import { render, screen } from '@testing-library/react';
import { ColumnHeader } from '@/client/components/board/ColumnHeader';

describe('ColumnHeader', () => {
  it.each([
    ['BACKLOG', '백로그'],
    ['TODO', '할 일'],
    ['IN_PROGRESS', '진행 중'],
    ['DONE', '완료'],
  ])('%s → "%s" 텍스트', (status, label) => {
    render(<ColumnHeader title={status} count={0} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it('count prop → .column-count에 숫자 표시', () => {
    render(<ColumnHeader title="TODO" count={5} />);
    expect(screen.getByText('5')).toHaveClass('column-count');
  });

  it('타이틀에 column-header-title 클래스', () => {
    render(<ColumnHeader title="TODO" count={0} />);
    expect(screen.getByText('할 일')).toHaveClass('column-header-title');
  });
});
