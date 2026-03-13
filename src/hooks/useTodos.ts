"use client";

import { useState, useEffect, useCallback } from "react";
import type { Todo } from "@/types/todo";

const API_BASE = "/api/todos";

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const fetchTodos = useCallback(async () => {
    const res = await fetch(API_BASE);
    const data: Todo[] = await res.json();
    setTodos(data);
  }, []);

  useEffect(() => {
    fetchTodos().then(() => setHydrated(true));
  }, [fetchTodos]);

  const addTodo = useCallback(
    async (title: string) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      await fetch(API_BASE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: trimmed }),
      });
      await fetchTodos();
    },
    [fetchTodos]
  );

  const toggleTodo = useCallback(
    async (id: string) => {
      await fetch(`${API_BASE}/${id}/toggle`, { method: "PATCH" });
      await fetchTodos();
    },
    [fetchTodos]
  );

  const deleteTodo = useCallback(
    async (id: string) => {
      await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
      await fetchTodos();
    },
    [fetchTodos]
  );

  const clearCompleted = useCallback(async () => {
    await fetch(`${API_BASE}/completed`, { method: "DELETE" });
    await fetchTodos();
  }, [fetchTodos]);

  return {
    todos,
    hydrated,
    addTodo,
    toggleTodo,
    deleteTodo,
    clearCompleted,
  };
}
