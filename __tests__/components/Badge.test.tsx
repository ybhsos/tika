import { render, screen } from '@testing-library/react';
import { PriorityBadge, DueDateBadge } from '@/client/components/ui/Badge';

describe('PriorityBadge', () => {
  it('LOW → badge-priority-low 클래스 + "낮음" 텍스트', () => {
    render(<PriorityBadge priority="LOW" />);
    const badge = screen.getByText('낮음');
    expect(badge).toHaveClass('badge-priority-low');
    expect(badge).toHaveAttribute('data-priority', 'LOW');
  });

  it('MEDIUM → badge-priority-medium 클래스 + "보통" 텍스트', () => {
    render(<PriorityBadge priority="MEDIUM" />);
    const badge = screen.getByText('보통');
    expect(badge).toHaveClass('badge-priority-medium');
    expect(badge).toHaveAttribute('data-priority', 'MEDIUM');
  });

  it('HIGH → badge-priority-high 클래스 + "높음" 텍스트', () => {
    render(<PriorityBadge priority="HIGH" />);
    const badge = screen.getByText('높음');
    expect(badge).toHaveClass('badge-priority-high');
    expect(badge).toHaveAttribute('data-priority', 'HIGH');
  });
});

describe('DueDateBadge', () => {
  it('dueDate 텍스트 렌더링', () => {
    render(<DueDateBadge dueDate="2026-12-31" isOverdue={false} />);
    expect(screen.getByText('2026-12-31')).toBeInTheDocument();
  });

  it('isOverdue=true → data-overdue="true"', () => {
    render(<DueDateBadge dueDate="2026-01-01" isOverdue={true} />);
    expect(screen.getByText('2026-01-01')).toHaveAttribute('data-overdue', 'true');
  });

  it('isOverdue=false → data-overdue 속성 없음', () => {
    render(<DueDateBadge dueDate="2026-12-31" isOverdue={false} />);
    expect(screen.getByText('2026-12-31')).not.toHaveAttribute('data-overdue', 'true');
  });
});
