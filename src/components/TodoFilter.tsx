"use client";

import type { Filter } from "@/types/todo";

type TodoFilterProps = {
  current: Filter;
  onChange: (filter: Filter) => void;
  counts: { all: number; active: number; completed: number };
};

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "すべて" },
  { value: "active", label: "未完了" },
  { value: "completed", label: "完了" },
];

export function TodoFilter({ current, onChange, counts }: TodoFilterProps) {
  return (
    <div className="flex gap-1 p-1 rounded-xl bg-[var(--surface)] border border-[var(--border)] w-fit">
      {filters.map(({ value, label }) => {
        const count = counts[value];
        const isActive = current === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => onChange(value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              isActive
                ? "bg-[var(--accent)] text-white"
                : "text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)]"
            }`}
          >
            {label}
            <span className="ml-1.5 opacity-80">({count})</span>
          </button>
        );
      })}
    </div>
  );
}
