"use client";
import { useEffect } from "react";
import { Search, Sun, Moon, Bell } from "lucide-react";
import { useAdminStore } from "@/store/useAdminStore";

export function AdminTopbar({ title }: { title: string }) {
  const { theme, toggleTheme, adminUser } = useAdminStore();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <header className="flex h-16 items-center justify-between border-b border-neutral-100 bg-white px-6 dark:border-neutral-800 dark:bg-neutral-950">
      <h1 className="text-lg font-semibold text-neutral-900 dark:text-white">{title}</h1>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-sm text-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 md:flex">
          <Search className="h-4 w-4" />
          <span>Search...</span>
          <kbd className="ml-2 rounded border border-neutral-200 bg-white px-1.5 py-0.5 text-[10px] dark:border-neutral-700 dark:bg-neutral-800">⌘K</kbd>
        </div>

        <button onClick={toggleTheme} className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-900">
          {theme === "light" ? <Moon className="h-4.5 w-4.5" /> : <Sun className="h-4.5 w-4.5" />}
        </button>

        <button className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-900">
          <Bell className="h-4.5 w-4.5" />
        </button>

        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-gradient text-xs font-semibold text-white">
          {adminUser?.full_name?.charAt(0) ?? "A"}
        </div>
      </div>
    </header>
  );
}
