"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, LayoutGrid, Plus, User, Wallet } from "lucide-react";

import { cn } from "@/lib/utils";
import { AddTransactionModal } from "@/features/transactions/add-transaction-modal";

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  isActive: (pathname: string) => boolean;
};

const NAV_ITEMS: NavItem[] = [
  {
    href: "/dashboard",
    label: "Pano",
    icon: LayoutGrid,
    isActive: (pathname) =>
      pathname === "/dashboard" || pathname.startsWith("/dashboard/subscriptions"),
  },
  {
    href: "/transactions/list",
    label: "İşlemler",
    icon: Wallet,
    isActive: (pathname) => pathname.startsWith("/transactions"),
  },
  {
    href: "/dashboard/stats",
    label: "Analiz",
    icon: BarChart3,
    isActive: (pathname) =>
      pathname.startsWith("/dashboard/stats") || pathname.startsWith("/dashboard/reports"),
  },
  {
    href: "/profile",
    label: "Profil",
    icon: User,
    isActive: (pathname) => pathname.startsWith("/profile"),
  },
];

/**
 * Floating tab bar for small screens, matching the mobile app: the bar hovers
 * over the content and the primary action sits in the middle, lifted above it.
 */
export function BottomNav() {
  const pathname = usePathname();
  const [isModalOpen, setIsModalOpen] = React.useState(false);

  return (
    <>
      <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:hidden">
        <div className="pointer-events-auto relative mx-auto flex h-[62px] max-w-md items-center rounded-full border bg-background/80 px-1.5 shadow-lg backdrop-blur-xl">
          {NAV_ITEMS.slice(0, 2).map((item) => (
            <TabLink key={item.href} item={item} active={item.isActive(pathname)} />
          ))}

          <div className="w-16 shrink-0" aria-hidden="true" />

          {NAV_ITEMS.slice(2).map((item) => (
            <TabLink key={item.href} item={item} active={item.isActive(pathname)} />
          ))}

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            aria-label="Yeni işlem ekle"
            className={cn(
              "absolute left-1/2 top-0 -translate-x-1/2 -translate-y-[18px]",
              "flex size-14 items-center justify-center rounded-full",
              "border-4 border-background bg-primary text-primary-foreground shadow-md",
              "transition-transform active:scale-95",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            )}
          >
            <Plus className="size-6" strokeWidth={2.5} />
          </button>
        </div>
      </nav>

      <AddTransactionModal open={isModalOpen} onOpenChange={setIsModalOpen} />
    </>
  );
}

function TabLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-[50px] flex-1 flex-col items-center justify-center gap-1 rounded-full transition-colors",
        active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground",
      )}
    >
      <Icon className={cn("size-5", active && "stroke-[2.4]")} />
      <span className="text-[10px] font-semibold leading-none">{item.label}</span>
    </Link>
  );
}
