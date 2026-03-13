"use client";

import { useMemo, useState } from "react";
import type { Todo, Filter } from "@/types/todo";
import { useTodos } from "@/hooks/useTodos";
import { TodoInput } from "./TodoInput";
import { TodoItem } from "./TodoItem";
import { TodoFilter } from "./TodoFilter";

function filterTodos(todos: Todo[], filter: Filter): Todo[] {
  switch (filter) {
    case "active":
      return todos.filter((t) => !t.completed);
    case "completed":
      return todos.filter((t) => t.completed);
    default:
      return todos;
  }
}

export function TodoList() {
  const { todos, hydrated, addTodo, toggleTodo, deleteTodo, clearCompleted } = useTodos();
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = useMemo(() => filterTodos(todos, filter), [todos, filter]);
  const counts = useMemo(
    () => ({
      all: todos.length,
      active: todos.filter((t) => !t.completed).length,
      completed: todos.filter((t) => t.completed).length,
    }),
    [todos]
  );

  if (!hydrated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-[var(--text-muted)]">
        <div className="w-8 h-8 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
        <p className="mt-3">読み込み中...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-6">
      <TodoInput onAdd={addTodo} disabled={!hydrated} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <TodoFilter current={filter} onChange={setFilter} counts={counts} />
        {counts.completed > 0 && (
          <button
            type="button"
            onClick={clearCompleted}
            className="text-sm text-[var(--text-muted)] hover:text-[var(--danger)] transition-colors"
          >
            完了を削除
          </button>
        )}
      </div>

      <ul className="flex flex-col gap-2">
        {filtered.length === 0 ? (
          <li className="rounded-xl bg-[var(--surface)] border border-[var(--border)] border-dashed px-6 py-12 text-center text-[var(--text-muted)]">
            {todos.length === 0
              ? "Todoがありません。上の入力欄から追加してください。"
              : "このフィルターに該当するTodoはありません。"}
          </li>
        ) : (
          filtered.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={toggleTodo}
              onDelete={deleteTodo}
            />
          ))
        )}
      </ul>
    </div>
  );
}
