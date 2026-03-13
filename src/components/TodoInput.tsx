"use client";

import { useState, useRef } from "react";

type TodoInputProps = {
  onAdd: (title: string) => void;
  disabled?: boolean;
};

export function TodoInput({ onAdd, disabled }: TodoInputProps) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim() || disabled) return;
    onAdd(value);
    setValue("");
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="flex gap-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] p-2 focus-within:border-[var(--accent)] focus-within:ring-2 focus-within:ring-[var(--accent)]/20 transition-all">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="やることを追加..."
          disabled={disabled}
          className="flex-1 min-w-0 bg-transparent text-[var(--text)] placeholder:text-[var(--text-muted)] text-lg px-3 py-2.5 outline-none rounded-lg"
          aria-label="新しいTodoを追加"
        />
        <button
          type="submit"
          disabled={!value.trim() || disabled}
          className="shrink-0 px-5 py-2.5 rounded-lg bg-[var(--accent)] text-white font-medium hover:bg-[var(--accent-hover)] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[var(--accent)] transition-colors"
        >
          追加
        </button>
      </div>
    </form>
  );
}
