"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, CalendarClock, Wallet, Bell, User } from "lucide-react";
import { cn } from "@campus-ride/utils";

const tabs = [
  { href: "/", label: "Home", icon: LayoutDashboard },
  { href: "/trips", label: "Trips", icon: CalendarClock },
  { href: "/earnings", label: "Earnings", icon: Wallet },
  { href: "/notifications", label: "Alerts", icon: Bell },
  { href: "/profile", label: "Profile", icon: User },
];

export function DriverBottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-100 bg-white/95 backdrop-blur-lg dark:border-neutral-800 dark:bg-neutral-950/95 lg:hidden">
      <div className="grid grid-cols-5">
        {tabs.map((tab) => {
          const active = pathname === tab.href || (tab.href !== "/" && pathname.startsWith(tab.href));
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
                active ? "text-brand-600 dark:text-brand-400" : "text-neutral-400",
              )}
            >
              <tab.icon className={cn("h-5.5 w-5.5", active && "scale-110")} />
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
