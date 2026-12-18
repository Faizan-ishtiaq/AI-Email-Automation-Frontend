
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Star,
  Mail,
  MailOpen,
  MoreHorizontal,
  SlidersHorizontal,
} from "lucide-react";
import type { Email, Priority } from "../types/email";

type EmailListProps = {
  emails: Email[];
  selectedEmailId: string | null;
  onSelectEmail: (email: Email) => void;
  onToggleStar: (id: string) => void;
  onToggleRead: (id: string) => void;
};

type Filter = "All" | "Unread" | "Starred";

const filters: Filter[] = ["All", "Unread", "Starred"];

const priorityOrder: Record<Priority, number> = {
  urgent: 0,
  high: 1,
  medium: 2,
  low: 3,
};

const priorityStyles: Record<Priority, string> = {
  urgent: "bg-red-100 text-red-700",
  high: "bg-orange-100 text-orange-700",
  medium: "bg-amber-100 text-amber-700",
  low: "bg-green-100 text-green-700",
};

function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span
      className={`rounded-md px-2 py-1 text-[10px] font-semibold capitalize ${priorityStyles[priority]}`}
    >
      {priority}
    </span>
  );
}

export default function EmailList({
  emails,
  selectedEmailId,
  onSelectEmail,
  onToggleStar,
  onToggleRead,
}: EmailListProps) {
  const [activeFilter, setActiveFilter] = useState<Filter>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredEmails = useMemo(() => {
    const query = searchQuery.toLowerCase();

    return emails
      .filter((email) => {
        const matchesSearch =
          email.sender.toLowerCase().includes(query) ||
          email.subject.toLowerCase().includes(query) ||
          email.preview.toLowerCase().includes(query);

        const matchesFilter =
          activeFilter === "All" ||
          (activeFilter === "Unread" && email.unread) ||
          (activeFilter === "Starred" && email.starred);

        return matchesSearch && matchesFilter;
      })
      .sort((a, b) => {
        const priorityA = a.priority
          ? priorityOrder[a.priority]
          : 4;

        const priorityB = b.priority
          ? priorityOrder[b.priority]
          : 4;

        return priorityA - priorityB;
      });
  }, [emails, activeFilter, searchQuery]);

  const refreshEmails = () => {
    // Backend refresh will be implemented later.
  };

  return (
    <section className="flex h-screen w-95 shrink-0 flex-col border-r border-[#E8E8E2] bg-[#F9F9F6]">
      {/* Header */}
      <div className="px-6 pb-5 pt-7">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#252720]">
              Inbox
            </h1>

            <p className="mt-1 text-sm text-[#92938B]">
              {emails.length} messages in your inbox
            </p>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={refreshEmails}
              aria-label="Refresh emails"
              className="rounded-lg p-2 text-[#777970] transition hover:bg-[#ECECE6] hover:text-[#252720]"
            >
              <RefreshCw size={18} />
            </button>

            <button
              type="button"
              aria-label="More inbox options"
              className="rounded-lg p-2 text-[#777970] transition hover:bg-[#ECECE6] hover:text-[#252720]"
            >
              <MoreHorizontal size={19} />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="flex items-center gap-3 rounded-xl border border-[#E5E5DE] bg-white px-3.5 py-3 transition focus-within:border-[#9BAF98]">
          <Search size={17} className="shrink-0 text-[#999B91]" />

          <input
            type="text"
            placeholder="Search emails..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="w-full bg-transparent text-sm text-[#252720] outline-none placeholder:text-[#A6A79F]"
          />

          <SlidersHorizontal
            size={17}
            className="shrink-0 text-[#999B91]"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-6 border-b border-[#E8E8E2] px-6">
        {filters.map((filter) => (
          <button
            key={filter}
            type="button"
            onClick={() => setActiveFilter(filter)}
            className={`relative pb-3 text-sm transition ${
              activeFilter === filter
                ? "font-semibold text-[#252720]"
                : "text-[#92938B] hover:text-[#252720]"
            }`}
          >
            {filter}

            {filter === "Unread" && (
              <span className="ml-1.5 text-xs text-[#92938B]">
                {emails.filter((email) => email.unread).length}
              </span>
            )}

            {activeFilter === filter && (
              <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-[#718B6E]" />
            )}
          </button>
        ))}
      </div>

      {/* Email list */}
      <div className="flex-1 overflow-y-auto">
        {filteredEmails.length > 0 ? (
          filteredEmails.map((email) => {
            const isSelected = selectedEmailId === email.id;

            return (
              <article
                key={email.id}
                onClick={() => onSelectEmail(email)}
                className={`group cursor-pointer border-b border-[#EAEAE4] px-6 py-5 transition ${
                  isSelected
                    ? "bg-[#E6EDE2]"
                    : email.unread
                      ? "bg-white/70 hover:bg-white"
                      : "bg-transparent hover:bg-white"
                }`}
              >
                <div className="flex items-start gap-3">
                  {/* Unread indicator */}
                  <div className="flex h-10 w-2 shrink-0 items-center justify-center">
                    {email.unread && (
                      <span className="h-2 w-2 rounded-full bg-[#718B6E]" />
                    )}
                  </div>

                  {/* Email content */}
                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span
                        className={`truncate text-sm ${
                          email.unread
                            ? "font-semibold text-[#252720]"
                            : "font-medium text-[#686A62]"
                        }`}
                      >
                        {email.sender}
                      </span>

                      <span className="shrink-0 text-xs text-[#A1A298]">
                        {email.date}
                      </span>
                    </div>

                    <h3
                      className={`mb-1 truncate text-sm ${
                        email.unread
                          ? "font-semibold text-[#303129]"
                          : "font-medium text-[#55574F]"
                      }`}
                    >
                      {email.subject}
                    </h3>

                    <p className="mb-3 line-clamp-2 text-xs leading-relaxed text-[#92938B]">
                      {email.preview}
                    </p>

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-[#EBEEE7] px-2 py-1 text-[10px] font-medium text-[#65745F]">
                          {email.category}
                        </span>

                        {email.priority && (
                          <PriorityBadge priority={email.priority} />
                        )}
                      </div>

                      <div className="flex items-center gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            onToggleRead(email.id);
                          }}
                          aria-label={
                            email.unread
                              ? "Mark as read"
                              : "Mark as unread"
                          }
                          title={
                            email.unread
                              ? "Mark as read"
                              : "Mark as unread"
                          }
                          className="rounded-md p-1.5 text-[#999B91] transition hover:bg-[#ECECE6] hover:text-[#252720]"
                        >
                          {email.unread ? (
                            <MailOpen size={15} />
                          ) : (
                            <Mail size={15} />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            onToggleStar(email.id);
                          }}
                          aria-label={
                            email.starred ? "Remove star" : "Add star"
                          }
                          title={
                            email.starred ? "Remove star" : "Add star"
                          }
                          className="rounded-md p-1.5 text-[#999B91] transition hover:bg-[#ECECE6] hover:text-[#D2A84C]"
                        >
                          <Star
                            size={15}
                            fill={email.starred ? "#D2A84C" : "none"}
                            className={
                              email.starred ? "text-[#D2A84C]" : ""
                            }
                          />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
            <div className="mb-3 rounded-full bg-[#ECEDE7] p-4">
              <Mail size={23} className="text-[#85877D]" />
            </div>

            <h3 className="text-sm font-semibold text-[#303129]">
              No emails found
            </h3>

            <p className="mt-1 text-xs text-[#92938B]">
              Try another search or change your filter.
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-[#E8E8E2] px-6 py-3">
        <p className="text-center text-[11px] text-[#A1A298]">
          Showing {filteredEmails.length} of {emails.length} emails
        </p>
      </div>
    </section>
  );
}
