import { render, screen, fireEvent } from '@testing-library/react';
import { FilterBar } from '@/client/components/board/FilterBar';

describe('FilterBar', () => {
  it('이번주/일정초과 버튼 렌더링 + 카운트 표시', () => {
    render(
      <FilterBar activeFilter="all" onFilterChange={jest.fn()} counts={{ thisWeek: 3, overdue: 2 }} />
    );
    expect(screen.getByText('이번주 업무')).toBeInTheDocument();
    expect(screen.getByText('일정 초과')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('activeFilter=thisWeek → 이번주 버튼 data-active="true"', () => {
    render(
      <FilterBar activeFilter="thisWeek" onFilterChange={jest.fn()} counts={{ thisWeek: 1, overdue: 0 }} />
    );
    const btn = screen.getByText('이번주 업무').closest('button')!;
    expect(btn).toHaveAttribute('data-active', 'true');
  });

  it('activeFilter=overdue → 일정초과 버튼 data-active="true"', () => {
    render(
      <FilterBar activeFilter="overdue" onFilterChange={jest.fn()} counts={{ thisWeek: 0, overdue: 5 }} />
    );
    const btn = screen.getByText('일정 초과').closest('button')!;
    expect(btn).toHaveAttribute('data-active', 'true');
  });

  it('activeFilter=all → 두 버튼 모두 data-active 없음', () => {
    render(
      <FilterBar activeFilter="all" onFilterChange={jest.fn()} counts={{ thisWeek: 0, overdue: 0 }} />
    );
    expect(screen.getByText('이번주 업무').closest('button')).not.toHaveAttribute('data-active');
    expect(screen.getByText('일정 초과').closest('button')).not.toHaveAttribute('data-active');
  });

  it('이번주 클릭 → onFilterChange("thisWeek") 호출', () => {
    const onFilterChange = jest.fn();
    render(
      <FilterBar activeFilter="all" onFilterChange={onFilterChange} counts={{ thisWeek: 0, overdue: 0 }} />
    );
    fireEvent.click(screen.getByText('이번주 업무').closest('button')!);
    expect(onFilterChange).toHaveBeenCalledWith('thisWeek');
  });

  it('활성 필터 재클릭 → "all"로 토글', () => {
    const onFilterChange = jest.fn();
    render(
      <FilterBar activeFilter="thisWeek" onFilterChange={onFilterChange} counts={{ thisWeek: 0, overdue: 0 }} />
    );
    fireEvent.click(screen.getByText('이번주 업무').closest('button')!);
    expect(onFilterChange).toHaveBeenCalledWith('all');
  });
});
