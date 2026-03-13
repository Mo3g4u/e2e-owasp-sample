import { TodoList } from "@/components/TodoList";

export default function Home() {
  return (
    <main className="min-h-screen py-12 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto mb-10">
        <h1 className="text-3xl sm:text-4xl font-bold text-[var(--text)] tracking-tight">
          Todo
        </h1>
        <p className="mt-2 text-[var(--text-muted)]">
          データはMySQLデータベースに保存されます
        </p>
      </div>
      <TodoList />
    </main>
  );
}
