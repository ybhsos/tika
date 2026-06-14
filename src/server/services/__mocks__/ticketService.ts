import { jest } from '@jest/globals';
import type { BoardData, CreateTicketInput, Ticket } from '@/shared/types';
import { TICKET_STATUS } from '@/shared/types';

let ticketIdCounter = 0;

function makeMockTicket(input: CreateTicketInput): Ticket {
  ticketIdCounter++;
  const now = new Date();
  return {
    id: ticketIdCounter,
    title: input.title,
    description: input.description ?? null,
    status: TICKET_STATUS.BACKLOG,
    priority: input.priority ?? 'MEDIUM',
    position: -1024 * ticketIdCounter,
    plannedStartDate: input.plannedStartDate ?? null,
    dueDate: input.dueDate ?? null,
    startedAt: null,
    completedAt: null,
    createdAt: now,
    updatedAt: now,
  };
}

function emptyBoard(): BoardData {
  return {
    board: { BACKLOG: [], TODO: [], IN_PROGRESS: [], DONE: [] },
    total: 0,
  };
}

export const ticketService = {
  create: jest.fn(async (input: CreateTicketInput) => makeMockTicket(input)),
  getBoard: jest.fn(async (): Promise<BoardData> => emptyBoard()),
  getById: jest.fn(),
  update: jest.fn(),
  complete: jest.fn(),
  remove: jest.fn(),
  reorder: jest.fn(),
  calculatePosition: jest.fn(async () => 0),
};

export function __resetCounter() {
  ticketIdCounter = 0;
}
