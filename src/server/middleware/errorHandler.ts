import { NextResponse } from 'next/server';
import { TicketNotFoundError } from '@/shared/errors';

export function handleError(error: unknown, context: string): NextResponse {
  if (error instanceof TicketNotFoundError) {
    return NextResponse.json(
      { error: { code: 'TICKET_NOT_FOUND', message: error.message } },
      { status: 404 }
    );
  }

  console.error(`Unexpected error in ${context}:`, error);
  return NextResponse.json(
    { error: { code: 'INTERNAL_ERROR', message: '서버 내부 오류가 발생했습니다' } },
    { status: 500 }
  );
}
