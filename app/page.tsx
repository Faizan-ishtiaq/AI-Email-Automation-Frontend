
"use client";

import { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import EmailList from "./components/EmailList";
import EmailPreview from "./components/EmailPreview";
import type { Email, Priority } from "./types/email";
import { getEmails } from "./lib/api";

export default function Home() {
  const [emails, setEmails] = useState<Email[]>([]);
  const [selectedEmailId, setSelectedEmailId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchEmails() {
      try {
        setLoading(true);
        setError(null);

        const backendEmails = await getEmails();

        const formattedEmails: Email[] = backendEmails.map((email) => {
          const senderMatch = email.sender.match(/^(.+?)\s*<(.+)>$/);

          return {
            id: email.id,
            thread_id: email.thread_id,
            sender: senderMatch
              ? senderMatch[1].replace(/^"|"$/g, "").trim()
              : email.sender,
            email: senderMatch ? senderMatch[2] : "",
            subject: email.subject,
            preview: email.snippet,
            date: email.date,
            category: "Uncategorized",
            unread: true,
            starred: false,
            body: email.body,
          };
        });

        if (!cancelled) {
          setEmails(formattedEmails);
          setSelectedEmailId(formattedEmails[0]?.id ?? null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while fetching emails."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchEmails();

    return () => {
      cancelled = true;
    };
  }, []);

  const selectedEmail =
    emails.find((email) => email.id === selectedEmailId) ?? null;

  const handleSelectEmail = (email: Email) => {
    setSelectedEmailId(email.id);

    setEmails((previousEmails) =>
      previousEmails.map((item) =>
        item.id === email.id ? { ...item, unread: false } : item
      )
    );
  };

  const handlePriorityChange = (id: string, priority: Priority) => {
    setEmails((previousEmails) =>
      previousEmails.map((email) =>
        email.id === id ? { ...email, priority } : email
      )
    );
  };

  const handleToggleStar = (id: string) => {
    setEmails((previousEmails) =>
      previousEmails.map((email) =>
        email.id === id
          ? { ...email, starred: !email.starred }
          : email
      )
    );
  };

  const handleToggleRead = (id: string) => {
    setEmails((previousEmails) =>
      previousEmails.map((email) =>
        email.id === id
          ? { ...email, unread: !email.unread }
          : email
      )
    );
  };

  const handleArchive = (id: string) => {
    setEmails((previousEmails) =>
      previousEmails.filter((email) => email.id !== id)
    );

    if (selectedEmailId === id) {
      setSelectedEmailId(null);
    }
  };

  return (
    <main className="flex h-screen overflow-hidden">
      <Sidebar />

      {loading ? (
        <div className="flex flex-1 items-center justify-center">
          <p>Loading your emails...</p>
        </div>
      ) : error ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3">
          <p className="text-red-500">{error}</p>

          <button
            onClick={() => window.location.reload()}
            className="rounded-lg border px-4 py-2"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          <EmailList
            emails={emails}
            selectedEmailId={selectedEmailId}
            onSelectEmail={handleSelectEmail}
            onToggleStar={handleToggleStar}
            onToggleRead={handleToggleRead}
          />

          <EmailPreview
            key={selectedEmail?.id ?? "no-email"}
            email={selectedEmail}
            onToggleStar={handleToggleStar}
            onArchive={handleArchive}
            onPriorityChange={handlePriorityChange}
          />
        </>
      )}
    </main>
  );
}
