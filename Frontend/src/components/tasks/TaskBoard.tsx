'use client';

import { useCallback, useMemo, useState } from 'react';
import { Button, Dropdown, Skeleton, Tag } from 'antd';
import type { MenuProps } from 'antd';
import {
  ArrowRightOutlined,
  ClockCircleOutlined,
  CopyOutlined,
  DeleteOutlined,
  EditOutlined,
  HolderOutlined,
  MoreOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import type { Todo, TodoStatus } from '@/types/api';
import { PRIORITY_META, STATUS_META, TODO_STATUSES, formatDateTime } from './task-utils';

/**
 * The board view: one column per status, cards moved between them.
 *
 * Two ways to move a card, deliberately. Dragging is the quick one for a mouse,
 * but HTML drag and drop is invisible to a keyboard and unreliable on touch
 * screens, so every card also carries a menu with "Move to ..." entries. Both
 * paths call the same `onMove`, which updates the cache first and reconciles
 * with the server afterwards, so a card lands the moment it is dropped.
 *
 * The board shows the first hundred matching tasks (the API's page ceiling). A
 * list of more than that is a list to filter rather than to scan, and the note
 * under the columns says so when it happens.
 */

const BOARD_CSS = `
.tf-board {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(3, minmax(260px, 1fr));
  overflow-x: auto;
  padding-bottom: 0.25rem;
  scroll-snap-type: x mandatory;
}
.tf-board > * { scroll-snap-align: start; }
@media (max-width: 900px) {
  .tf-board { grid-template-columns: repeat(3, minmax(78vw, 1fr)); }
}
.tf-board__col {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 320px;
  border: 1px solid var(--tf-border);
  border-radius: var(--tf-radius-lg);
  background: var(--tf-surface-sunken);
  transition: border-color 140ms var(--tf-ease), background-color 140ms var(--tf-ease);
}
.tf-board__col--over {
  border-color: var(--ant-color-primary);
  border-style: dashed;
  background: color-mix(in srgb, var(--ant-color-primary) 6%, var(--tf-surface-sunken));
}
.tf-board__head {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.7rem 0.6rem 0.6rem 0.9rem;
  border-bottom: 1px solid var(--tf-border);
}
.tf-board__title {
  margin: 0;
  font-family: var(--tf-font-mono);
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--tf-text-muted);
}
.tf-board__count {
  font-family: var(--tf-font-mono);
  font-size: 0.75rem;
  color: var(--tf-text-subtle);
}
.tf-board__swatch { width: 8px; height: 8px; border-radius: 2px; flex: none; }
.tf-board__add { margin-inline-start: auto; }
.tf-board__list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 1;
  margin: 0;
  padding: 0.6rem;
  list-style: none;
}
.tf-board__empty {
  display: grid;
  place-items: center;
  flex: 1;
  min-height: 120px;
  border: 1px dashed var(--tf-border-strong);
  border-radius: var(--tf-radius);
  color: var(--tf-text-subtle);
  font-size: 0.8125rem;
  text-align: center;
  padding: 1rem;
}
.tf-card {
  position: relative;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: 0.15rem 0.45rem;
  padding: 0.65rem 0.4rem 0.7rem 0.35rem;
  border: 1px solid var(--tf-border);
  border-radius: var(--tf-radius);
  background: var(--tf-surface);
  cursor: grab;
  transition: border-color 120ms var(--tf-ease), opacity 120ms var(--tf-ease), transform 120ms var(--tf-ease);
}
.tf-card:hover { border-color: var(--tf-border-strong); }
.tf-card:active { cursor: grabbing; }
.tf-card--dragging { opacity: 0.45; transform: scale(0.98); }
.tf-card--done .tf-card__title { color: var(--tf-text-subtle); text-decoration: line-through; text-decoration-thickness: 1px; }
.tf-card__grip { color: var(--tf-text-subtle); font-size: 0.8rem; padding-top: 0.2rem; }
.tf-card__title {
  all: unset;
  display: block;
  font-weight: 560;
  font-size: 0.9063rem;
  line-height: 1.35;
  overflow-wrap: anywhere;
  cursor: pointer;
  border-radius: 3px;
}
.tf-card__title:hover { text-decoration: underline; text-underline-offset: 3px; }
.tf-card__title:focus-visible { outline: 2px solid var(--ant-color-primary); outline-offset: 2px; }
.tf-card__meta {
  grid-column: 2 / 4;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.3rem;
  margin-top: 0.35rem;
  font-size: 0.75rem;
}
.tf-card__meta .ant-tag { margin-inline-end: 0; font-size: 0.7188rem; line-height: 1.5; padding-inline: 0.35rem; }
.tf-card__due { font-family: var(--tf-font-mono); color: var(--tf-text-muted); white-space: nowrap; }
.tf-card__due--late { color: var(--ant-color-error); }
.tf-board__note { margin: 0.75rem 0 0; color: var(--tf-text-muted); font-size: 0.8125rem; }
`;

const SWATCH: Record<TodoStatus, string> = {
  todo: 'var(--tf-border-strong)',
  in_progress: 'var(--ant-color-primary)',
  done: 'var(--ant-color-success)',
};

interface TaskBoardProps {
  todos: Todo[];
  total: number;
  loading: boolean;
  timezone?: string | undefined;
  onMove: (todo: Todo, status: TodoStatus) => void;
  onEdit: (todo: Todo) => void;
  onDuplicate: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
  onCreate: (status: TodoStatus) => void;
}

export function TaskBoard({
  todos,
  total,
  loading,
  timezone,
  onMove,
  onEdit,
  onDuplicate,
  onDelete,
  onCreate,
}: TaskBoardProps) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overColumn, setOverColumn] = useState<TodoStatus | null>(null);

  const columns = useMemo(() => {
    const grouped: Record<TodoStatus, Todo[]> = {
      todo: [],
      in_progress: [],
      done: [],
    };
    for (const todo of todos) grouped[todo.status].push(todo);
    return grouped;
  }, [todos]);

  const handleDrop = useCallback(
    (event: React.DragEvent, status: TodoStatus) => {
      event.preventDefault();
      setOverColumn(null);
      setDraggingId(null);
      const id = event.dataTransfer.getData('application/x-taskflow-task');
      const todo = todos.find((entry) => entry.id === id);
      if (todo && todo.status !== status) onMove(todo, status);
    },
    [onMove, todos],
  );

  return (
    <>
      <style href="tf-task-board" precedence="medium">
        {BOARD_CSS}
      </style>

      <div className="tf-board" aria-busy={loading}>
        {TODO_STATUSES.map((status) => {
          const items = columns[status];
          const headingId = `tf-board-${status}`;
          return (
            <section
              key={status}
              aria-labelledby={headingId}
              className={
                overColumn === status ? 'tf-board__col tf-board__col--over' : 'tf-board__col'
              }
              onDragOver={(event) => {
                // Only our own cards are droppable; a file dragged in from the
                // desktop must not light the column up.
                if (!event.dataTransfer.types.includes('application/x-taskflow-task')) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = 'move';
                if (overColumn !== status) setOverColumn(status);
              }}
              onDragLeave={(event) => {
                // dragleave also fires when crossing into a child; only clear
                // when the pointer has actually left the column.
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  setOverColumn((current) => (current === status ? null : current));
                }
              }}
              onDrop={(event) => handleDrop(event, status)}
            >
              <header className="tf-board__head">
                <span
                  className="tf-board__swatch"
                  style={{ background: SWATCH[status] }}
                  aria-hidden="true"
                />
                <h2 id={headingId} className="tf-board__title">
                  {STATUS_META[status].label}
                </h2>
                <span className="tf-board__count">{loading ? '' : items.length}</span>
                <Button
                  className="tf-board__add"
                  type="text"
                  size="small"
                  icon={<PlusOutlined />}
                  onClick={() => onCreate(status)}
                  aria-label={`Add a task to ${STATUS_META[status].label}`}
                />
              </header>

              {loading ? (
                <div style={{ padding: '0.75rem' }}>
                  <Skeleton active paragraph={{ rows: 3 }} title={false} />
                </div>
              ) : items.length === 0 ? (
                <div className="tf-board__list">
                  <p className="tf-board__empty">
                    {status === 'done' ? 'Nothing finished yet' : 'Drop a card here'}
                  </p>
                </div>
              ) : (
                <ul className="tf-board__list">
                  {items.map((todo) => (
                    <BoardCard
                      key={todo.id}
                      todo={todo}
                      timezone={timezone}
                      dragging={draggingId === todo.id}
                      onDragStart={() => setDraggingId(todo.id)}
                      onDragEnd={() => {
                        setDraggingId(null);
                        setOverColumn(null);
                      }}
                      onMove={onMove}
                      onEdit={onEdit}
                      onDuplicate={onDuplicate}
                      onDelete={onDelete}
                    />
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>

      {!loading && total > todos.length ? (
        <p className="tf-board__note">
          The board shows the first {todos.length} of {total} matching tasks. Narrow the filters to
          see the rest, or switch to the list.
        </p>
      ) : null}
    </>
  );
}

function BoardCard({
  todo,
  timezone,
  dragging,
  onDragStart,
  onDragEnd,
  onMove,
  onEdit,
  onDuplicate,
  onDelete,
}: {
  todo: Todo;
  timezone?: string | undefined;
  dragging: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
  onMove: (todo: Todo, status: TodoStatus) => void;
  onEdit: (todo: Todo) => void;
  onDuplicate: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
}) {
  const done = todo.status === 'done';
  const priority = PRIORITY_META[todo.priority];
  const due = todo.dueAt ? formatDateTime(todo.dueAt, timezone) : null;
  const overdue = todo.dueAt !== null && !done && new Date(todo.dueAt).getTime() < Date.now();

  const items: MenuProps['items'] = [
    ...TODO_STATUSES.filter((status) => status !== todo.status).map((status) => ({
      key: `move:${status}`,
      icon: <ArrowRightOutlined />,
      label: `Move to ${STATUS_META[status].label}`,
    })),
    { type: 'divider' as const },
    { key: 'edit', icon: <EditOutlined />, label: 'Edit' },
    { key: 'duplicate', icon: <CopyOutlined />, label: 'Duplicate' },
    { type: 'divider' as const },
    { key: 'delete', icon: <DeleteOutlined />, label: 'Delete', danger: true },
  ];

  const onMenuClick: NonNullable<MenuProps['onClick']> = ({ key }) => {
    if (key.startsWith('move:')) onMove(todo, key.slice(5) as TodoStatus);
    else if (key === 'edit') onEdit(todo);
    else if (key === 'duplicate') onDuplicate(todo);
    else if (key === 'delete') onDelete(todo);
  };

  return (
    <li
      className={['tf-card', done ? 'tf-card--done' : '', dragging ? 'tf-card--dragging' : '']
        .filter(Boolean)
        .join(' ')}
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData('application/x-taskflow-task', todo.id);
        event.dataTransfer.effectAllowed = 'move';
        onDragStart();
      }}
      onDragEnd={onDragEnd}
    >
      <HolderOutlined className="tf-card__grip" aria-hidden="true" />
      <button type="button" className="tf-card__title" onClick={() => onEdit(todo)}>
        {todo.title}
      </button>
      <Dropdown menu={{ items, onClick: onMenuClick }} trigger={['click']} placement="bottomRight">
        <Button
          type="text"
          size="small"
          icon={<MoreOutlined />}
          aria-label={`Move or edit "${todo.title}"`}
        />
      </Dropdown>

      <div className="tf-card__meta">
        {/* The word is carried by the label, not only the colour. */}
        <Tag color={priority.color}>{priority.label}</Tag>
        {due ? (
          <span className={overdue ? 'tf-card__due tf-card__due--late' : 'tf-card__due'}>
            <ClockCircleOutlined aria-hidden="true" /> {overdue ? 'Overdue · ' : ''}
            {due}
          </span>
        ) : null}
        {todo.tags.slice(0, 3).map((tag) => (
          <Tag key={tag}>#{tag}</Tag>
        ))}
        {todo.tags.length > 3 ? <Tag>+{todo.tags.length - 3}</Tag> : null}
      </div>
    </li>
  );
}
