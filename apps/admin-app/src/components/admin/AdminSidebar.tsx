"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Users, Car, Route as RouteIcon, CalendarClock, Ticket, CreditCard,
  Vault, Wallet, LifeBuoy, ShieldAlert, Bell, BarChart3, ScrollText, MapPin, LogOut,
} from "lucide-react";
import { cn } from "@campus-ride/utils";
import { createClient } from "@campus-ride/api/supabase/client";
import { useRouter } from "next/navigation";
import { useAdminStore } from "@/store/useAdminStore";

const nav = [
  { section: "Overview", items: [{ href: "/", label: "Dashboard", icon: LayoutDashboard, perm: "dashboard.view" }] },
  {
    section: "Operations",
    items: [
      { href: "/drivers", label: "Drivers", icon: Users, perm: "drivers.manage" },
      { href: "/vehicles", label: "Vehicles", icon: Car, perm: "vehicles.manage" },
      { href: "/routes", label: "Routes", icon: RouteIcon, perm: "routes.manage" },
      { href: "/trips", label: "Trips", icon: CalendarClock, perm: "trips.manage" },
      { href: "/bookings", label: "Bookings", icon: Ticket, perm: "bookings.manage" },
    ],
  },
  {
    section: "Finance",
    items: [
      { href: "/payments", label: "Payments", icon: CreditCard, perm: "payments.view" },
      { href: "/escrow", label: "Escrow", icon: Vault, perm: "escrow.manage" },
      { href: "/payouts", label: "Payouts", icon: Wallet, perm: "payouts.manage" },
    ],
  },
  {
    section: "Support & Safety",
    items: [
      { href: "/support", label: "Support Center", icon: LifeBuoy, perm: "support.manage" },
      { href: "/incidents", label: "Incidents", icon: ShieldAlert, perm: "incidents.manage" },
      { href: "/notifications", label: "Notifications", icon: Bell, perm: "notifications.send" },
    ],
  },
  {
    section: "Insights",
    items: [
      { href: "/reports", label: "Reports", icon: BarChart3, perm: "reports.view" },
      { href: "/audit-logs", label: "Audit Logs", icon: ScrollText, perm: "audit.view" },
    ],
  },
] as const;

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const can = useAdminStore((s) => s.can);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <aside className="hidden w-64 flex-col border-r border-neutral-100 bg-white dark:border-neutral-800 dark:bg-neutral-950 lg:flex">
      <Link href="/" className="flex h-16 items-center gap-2 px-6 font-semibold text-neutral-900 dark:text-white">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-gradient text-white"><MapPin className="h-4 w-4" /></span>
        Campus Ride <span className="text-xs font-normal text-neutral-400">Admin</span>
      </Link>

      <nav className="flex-1 space-y-6 overflow-y-auto px-4 py-2">
        {nav.map((group) => {
          const visibleItems = group.items.filter((it) => can(it.perm as any));
          if (visibleItems.length === 0) return null;
          return (
            <div key={group.section}>
              <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">{group.section}</p>
              <div className="space-y-0.5">
                {visibleItems.map((item) => {
                  const active = pathname === item.href || pathname.startsWith(item.href + "/");
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                        active
                          ? "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300"
                          : "text-neutral-600 hover:bg-neutral-50 dark:text-neutral-400 dark:hover:bg-neutral-900",
                      )}
                    >
                      <item.icon className="h-4 w-4" /> {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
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
