"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, CalendarClock, Wallet, Bell, User, Car, FileText, ClipboardCheck, LogOut, MapPin } from "lucide-react";
import { cn } from "@campus-ride/utils";
import { createClient } from "@campus-ride/api/supabase/client";

const links = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/trips", label: "My Trips", icon: CalendarClock },
  { href: "/boarding", label: "Boarding", icon: ClipboardCheck },
  { href: "/vehicle", label: "Vehicle", icon: Car },
  { href: "/documents", label: "Documents", icon: FileText },
  { href: "/earnings", label: "Earnings", icon: Wallet },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/profile", label: "Profile", icon: User },
];

export function DriverSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <aside className="hidden w-60 flex-col border-r border-neutral-100 bg-white dark:border-neutral-800 dark:bg-neutral-950 lg:flex">
      <Link href="/" className="flex h-16 items-center gap-2 px-6 font-semibold text-neutral-900 dark:text-white">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-gradient text-white"><MapPin className="h-4 w-4" /></span>
        Campus Ride <span className="text-xs font-normal text-neutral-400">Driver</span>
      </Link>
      <nav className="flex-1 space-y-0.5 px-4">
        {links.map((l) => {
          const active = pathname === l.href || pathname.startsWith(l.href + "/");
          return (
            <Link key={l.href} href={l.href} className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium",
              active ? "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300" : "text-neutral-600 hover:bg-neutral-50 dark:text-neutral-400 dark:hover:bg-neutral-900",
            )}>
              <l.icon className="h-4 w-4" /> {l.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-neutral-100 p-4 dark:border-neutral-800">
        <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-neutral-500 hover:bg-neutral-50 hover:text-danger-600 dark:text-neutral-400 dark:hover:bg-neutral-900">
          <LogOut className="h-4 w-4" /> Log out
        </button>
      </div>
    </aside>
  );
}
