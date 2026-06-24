"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Search, Ticket, Bell, User, MapPin, LogOut } from "lucide-react";
import { createClient } from "@campus-ride/api/supabase/client";
import { useRouter } from "next/navigation";
import { cn } from "@campus-ride/utils";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/trips", label: "Find a Trip", icon: Search },
  { href: "/bookings", label: "My Bookings", icon: Ticket },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/profile", label: "Profile", icon: User },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <aside className="hidden w-64 flex-col border-r border-neutral-100 bg-white lg:flex">
      <Link href="/" className="flex h-18 items-center gap-2 px-6 font-semibold text-neutral-900">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-gradient text-white"><MapPin className="h-4 w-4" /></span>
        Campus Ride
      </Link>

      <nav className="flex-1 space-y-1 px-4">
        {links.map((l) => {
          const active = pathname === l.href || pathname.startsWith(l.href + "/");
          return (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors",
                active ? "bg-brand-50 text-brand-700" : "text-neutral-600 hover:bg-neutral-50",
              )}
            >
              <l.icon className="h-4.5 w-4.5" /> {l.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-neutral-100 p-4">
        <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-neutral-500 hover:bg-neutral-50 hover:text-danger-600">
          <LogOut className="h-4.5 w-4.5" /> Log out
        </button>
      </div>
    </aside>
  );
}
