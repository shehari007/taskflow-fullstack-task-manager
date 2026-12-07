import { describe, expect, it } from 'vitest';
import {
  bulkTodoSchema,
  createTodoSchema,
  listTodosQuerySchema,
  updateTodoSchema,
} from './todos.schemas.js';

describe('task list query', () => {
  it('applies the defaults the web app relies on', () => {
    const parsed = listTodosQuerySchema.parse({});
    expect(parsed).toMatchObject({ sort: 'created', order: 'desc', page: 1, pageSize: 20 });
    expect(parsed.q).toBeUndefined();
  });

  it('reads repeated and comma-separated list parameters alike', () => {
    const repeated = listTodosQuerySchema.parse({ status: ['todo', 'done'] });
    const commas = listTodosQuerySchema.parse({ status: 'todo,done' });
    expect(repeated.status).toEqual(['todo', 'done']);
    expect(commas.status).toEqual(['todo', 'done']);
  });

  it('treats an empty search box as no search', () => {
    expect(listTodosQuerySchema.parse({ q: '   ' }).q).toBeUndefined();
  });

  it('accepts the page size the board asks for, and nothing larger', () => {
    expect(listTodosQuerySchema.parse({ pageSize: '100' }).pageSize).toBe(100);
    expect(listTodosQuerySchema.safeParse({ pageSize: '101' }).success).toBe(false);
  });

  it('rejects an unknown status rather than ignoring it', () => {
    expect(listTodosQuerySchema.safeParse({ status: 'archived' }).success).toBe(false);
  });
});

describe('task writes', () => {
  it('requires a title and trims it', () => {
    expect(createTodoSchema.safeParse({ title: '   ' }).success).toBe(false);
    expect(createTodoSchema.parse({ title: '  Ship it  ' }).title).toBe('Ship it');
  });

  it('accepts a status-only update, which is what moving a board card sends', () => {
    expect(updateTodoSchema.parse({ status: 'in_progress' })).toEqual({ status: 'in_progress' });
  });

  it('refuses an empty update', () => {
    expect(updateTodoSchema.safeParse({}).success).toBe(false);
  });

  it('validates bulk actions by kind', () => {
    const id = '7d9c4d4e-5f21-4c55-9a43-2e1f3b0c8a11';
    expect(bulkTodoSchema.safeParse({ action: 'complete', ids: [id] }).success).toBe(true);
    expect(bulkTodoSchema.safeParse({ action: 'setPriority', ids: [id] }).success).toBe(false);
    expect(bulkTodoSchema.safeParse({ action: 'complete', ids: [] }).success).toBe(false);
  });
});
