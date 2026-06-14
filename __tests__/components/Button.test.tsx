import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from '@/client/components/ui/Button';

describe('Button', () => {
  describe('variant 클래스', () => {
    it('기본값 → btn-primary', () => {
      render(<Button>클릭</Button>);
      expect(screen.getByRole('button')).toHaveClass('btn', 'btn-primary');
    });

    it('variant=secondary → btn-secondary', () => {
      render(<Button variant="secondary">클릭</Button>);
      expect(screen.getByRole('button')).toHaveClass('btn-secondary');
    });

    it('variant=danger → btn-danger', () => {
      render(<Button variant="danger">클릭</Button>);
      expect(screen.getByRole('button')).toHaveClass('btn-danger');
    });

    it('variant=ghost → btn-ghost', () => {
      render(<Button variant="ghost">클릭</Button>);
      expect(screen.getByRole('button')).toHaveClass('btn-ghost');
    });
  });

  describe('size 클래스', () => {
    it('기본값 → btn-md', () => {
      render(<Button>클릭</Button>);
      expect(screen.getByRole('button')).toHaveClass('btn-md');
    });

    it('size=sm → btn-sm', () => {
      render(<Button size="sm">클릭</Button>);
      expect(screen.getByRole('button')).toHaveClass('btn-sm');
    });

    it('size=lg → btn-lg', () => {
      render(<Button size="lg">클릭</Button>);
      expect(screen.getByRole('button')).toHaveClass('btn-lg');
    });
  });

  describe('동작', () => {
    it('onClick 핸들러 호출', () => {
      const onClick = jest.fn();
      render(<Button onClick={onClick}>클릭</Button>);
      fireEvent.click(screen.getByRole('button'));
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('children 텍스트 렌더링', () => {
      render(<Button>저장</Button>);
      expect(screen.getByRole('button')).toHaveTextContent('저장');
    });

    it('type=submit 속성 전달', () => {
      render(<Button type="submit">제출</Button>);
      expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
    });
  });

  describe('isLoading', () => {
    it('isLoading=true → disabled + "처리중..." 텍스트', () => {
      render(<Button isLoading>클릭</Button>);
      const btn = screen.getByRole('button');
      expect(btn).toBeDisabled();
      expect(btn).toHaveTextContent('처리중...');
    });

    it('isLoading=true 시 onClick 미호출', () => {
      const onClick = jest.fn();
      render(<Button isLoading onClick={onClick}>클릭</Button>);
      fireEvent.click(screen.getByRole('button'));
      expect(onClick).not.toHaveBeenCalled();
    });
  });
});
