"use client";
import Link from "next/link";
import { Inbox, Sparkles } from "lucide-react";

const navigationItems = [
  { label: "Inbox", icon: Inbox, href: "/", count: 12 },
];

export default function Sidebar() {
  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-white/10 bg-[#20232B] px-4 py-5 text-white">
      {/* Brand */}
      <div className="mb-9 flex items-center px-2">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D8E7D5] text-[#20232B]">
            <Sparkles size={19} />
          </div>

          <span className="text-xl font-semibold tracking-tight">
            Mailflow
          </span>
        </div>
      </div>

      {/* Main navigation */}
      <div className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-gray-500">
        Workspace
      </div>

      <nav className="flex flex-col gap-1">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.label === "Inbox";

          return (
            <Link
              key={item.label}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center justify-between rounded-xl px-3 py-3 text-sm transition ${
                isActive
                  ? "bg-white/10 font-medium text-white"
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon size={18} strokeWidth={1.8} />
                {item.label}
              </span>

              {item.count && (
                <span className="rounded-md bg-[#D8E7D5] px-2 py-0.5 text-xs font-semibold text-[#20232B]">
                  {item.count}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* User profile */}
      <div className="mt-auto flex items-center gap-3 rounded-xl bg-white/5 p-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#C9D7E8] text-sm font-semibold text-[#20232B]">
          F
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-white">Faizan</p>
          <p className="truncate text-xs text-gray-500">Personal workspace</p>
        </div>
      </div>
    </aside>
  );
}