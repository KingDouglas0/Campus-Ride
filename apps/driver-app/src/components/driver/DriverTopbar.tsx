"use client";
import { useEffect } from "react";
import { Sun, Moon } from "lucide-react";
import { useDriverStore } from "@/store/useDriverStore";
import { VerificationPill } from "./VerificationPill";

export function DriverTopbar({ title }: { title: string }) {
  const { theme, toggleTheme, driverProfile } = useDriverStore();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-neutral-100 bg-white/95 px-5 backdrop-blur-lg dark:border-neutral-800 dark:bg-neutral-950/95">
      <div>
        <h1 className="text-lg font-semibold text-neutral-900 dark:text-white">{title}</h1>
      </div>
      <div className="flex items-center gap-2">
        {driverProfile && <VerificationPill isVerified={driverProfile.is_verified} />}
        <button onClick={toggleTheme} className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-900">
          {theme === "light" ? <Moon className="h-4.5 w-4.5" /> : <Sun className="h-4.5 w-4.5" />}
        </button>
      </div>
    </header>
  );
}
