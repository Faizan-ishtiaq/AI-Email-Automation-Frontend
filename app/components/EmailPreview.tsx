
"use client";

import { useState } from "react";
import {
  ArrowLeft,
  Archive,
  Star,
  Reply,
  Forward,
  MoreHorizontal,
  Sparkles,
  Copy,
  Check,
  Clock3,
  Tag,
} from "lucide-react";

import type { Email } from "../types/email";
import { analyzeEmail, sendEmailReply } from "../lib/api";
import type { EmailAnalysis, Priority } from "../lib/api";

type EmailPreviewProps = {
  email: Email | null;
  onToggleStar: (id: string) => void;
  onArchive: (id: string) => void;
  onPriorityChange: (id: string, priority: Priority) => void;
};

function PriorityBadge({ priority }: { priority: Priority }) {
  const styles: Record<Priority, string> = {
    urgent: "bg-red-100 text-red-700",
    high: "bg-orange-100 text-orange-700",
    medium: "bg-amber-100 text-amber-700",
    low: "bg-[#EDF3EA] text-[#617B5D]",
  };

  return (
    <span
      className={`inline-flex rounded-md px-2.5 py-1 text-xs font-semibold capitalize ${styles[priority]}`}
    >
      {priority}
    </span>
  );
}

export default function EmailPreview({
  email,
  onToggleStar,
  onArchive,
  onPriorityChange,
}: EmailPreviewProps) {
  const [copied, setCopied] = useState(false);
  const [reply, setReply] = useState("");
  const [analysis, setAnalysis] = useState<EmailAnalysis | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const [sending, setSending] = useState(false);
  const [sendSuccess, setSendSuccess] = useState<string | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!email || analyzing) return;

    setAnalyzing(true);
    setAnalysisError(null);

    try {
      const result = await analyzeEmail(email.id);

      setAnalysis(result);
      onPriorityChange(email.id, result.priority);
      setReply(result.suggested_reply ?? "");
      setSendSuccess(null);
      setSendError(null);
    } catch (error) {
      setAnalysisError(
        error instanceof Error
          ? error.message
          : "Something went wrong while analyzing this email."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSendReply = async () => {
    if (!email || !reply.trim() || sending) return;

    setSending(true);
    setSendSuccess(null);
    setSendError(null);

    try {
      const result = await sendEmailReply(email.id, reply);
      setSendSuccess(result.message || "Reply sent successfully!");
    } catch (error) {
      setSendError(
        error instanceof Error
          ? error.message
          : "Something went wrong while sending your reply."
      );
    } finally {
      setSending(false);
    }
  };

  const copyReply = async () => {
    if (!reply) return;

    try {
      await navigator.clipboard.writeText(reply);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Unable to copy reply:", error);
    }
  };

  if (!email) {
    return (
      <section className="flex min-w-0 flex-1 items-center justify-center bg-[#F9F9F6]">
        <div className="text-center">
          <div className="mb-4 inline-flex rounded-2xl bg-[#ECEDE7] p-5">
            <Sparkles size={28} className="text-[#718B6E]" />
          </div>

          <h2 className="text-lg font-semibold text-[#303129]">
            Select an email
          </h2>

          <p className="mt-2 text-sm text-[#92938B]">
            Choose a message from your inbox to view it.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="flex min-w-0 flex-1 flex-col overflow-y-auto bg-[#F9F9F6]">
      {/* Toolbar */}
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E8E8E2] bg-[#F9F9F6]/95 px-7 py-4 backdrop-blur">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Back to inbox"
            className="rounded-lg p-2 text-[#777970] transition hover:bg-[#ECECE6] hover:text-[#252720]"
          >
            <ArrowLeft size={18} />
          </button>

          <button
            type="button"
            onClick={() => onArchive(email.id)}
            aria-label="Archive email"
            className="rounded-lg p-2 text-[#777970] transition hover:bg-[#ECECE6] hover:text-[#252720]"
          >
            <Archive size={18} />
          </button>

          <button
            type="button"
            onClick={() => onToggleStar(email.id)}
            aria-label={email.starred ? "Remove star" : "Add star"}
            className="rounded-lg p-2 text-[#777970] transition hover:bg-[#ECECE6] hover:text-[#D2A84C]"
          >
            <Star
              size={18}
              fill={email.starred ? "#D2A84C" : "none"}
              className={email.starred ? "text-[#D2A84C]" : ""}
            />
          </button>
        </div>

        <button
          type="button"
          aria-label="More email options"
          className="rounded-lg p-2 text-[#777970] transition hover:bg-[#ECECE6] hover:text-[#252720]"
        >
          <MoreHorizontal size={19} />
        </button>
      </div>

      {/* Email content */}
      <div className="mx-auto w-full max-w-4xl px-7 py-9">
        {/* Subject */}
        <div className="mb-7">
          <div className="mb-3 flex items-center gap-2">
            <span className="rounded-md bg-[#EBEEE7] px-2.5 py-1 text-xs font-medium text-[#65745F]">
              {analysis?.category ?? email.category}
            </span>

            {analysis && (
              <PriorityBadge priority={analysis.priority} />
            )}

            <span className="text-xs text-[#999B91]">Inbox</span>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-[#252720] md:text-3xl">
            {email.subject}
          </h1>
        </div>

        {/* Sender */}
        <div className="mb-8 flex flex-wrap items-start justify-between gap-4 border-b border-[#E8E8E2] pb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#DCE5D8] text-sm font-semibold text-[#465642]">
              {email.sender
                .split(" ")
                .map((word) => word[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>

            <div>
              <p className="text-sm font-semibold text-[#303129]">
                {email.sender}
              </p>

              <p className="text-xs text-[#92938B]">{email.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#92938B]">
            <Clock3 size={14} />
            {email.date}
          </div>
        </div>

        {/* Body */}
        <div className="mb-10">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.13em] text-[#92938B]">
            Message
          </p>

          <div className="whitespace-pre-line text-sm leading-8 text-[#55574F]">
            {email.body}
          </div>
        </div>

        {/* AI Analysis */}
        <div className="mb-8 overflow-hidden rounded-2xl border border-[#E3E8DE] bg-white">
          <div className="flex items-center justify-between border-b border-[#EAECE6] px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF0E7] text-[#657E60]">
                <Sparkles size={18} />
              </div>

              <div>
                <h2 className="text-sm font-semibold text-[#303129]">
                  AI Analysis
                </h2>

                <p className="text-xs text-[#999B91]">
                  {analysis
                    ? "Analysis completed"
                    : "Understand this email with AI"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={analyzing}
              className="rounded-lg bg-[#718B6E] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#5F785C] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {analyzing
                ? "Analyzing..."
                : analysis
                  ? "Analyze Again"
                  : "Analyze Email"}
            </button>
          </div>

          {analyzing && (
            <div className="flex items-center gap-3 px-5 py-5">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#DCE5D8] border-t-[#718B6E]" />
              <p className="text-sm text-[#777970]">
                Groq is analyzing this email...
              </p>
            </div>
          )}

          {analysisError && (
            <div className="px-5 py-4">
              <p className="text-sm text-red-600">{analysisError}</p>
              <p className="mt-1 text-xs text-[#999B91]">
                Please check your backend and try again.
              </p>
            </div>
          )}

          <div className="space-y-6 p-5">
            {/* Category */}
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#777970]">
                <Tag size={14} />
                CATEGORY
              </div>

              <span className="inline-flex rounded-lg bg-[#EDF3EA] px-3 py-2 text-sm font-medium text-[#617B5D]">
                {analysis?.category ?? email.category}
              </span>
            </div>

            {/* Priority */}
            {analysis && (
              <div>
                <h3 className="mb-2 text-xs font-semibold text-[#777970]">
                  PRIORITY
                </h3>

                <PriorityBadge priority={analysis.priority} />
              </div>
            )}

            {/* Summary */}
            <div>
              <h3 className="mb-2 text-xs font-semibold text-[#777970]">
                SUMMARY
              </h3>

              <p className="text-sm leading-7 text-[#55574F]">
                {analysis?.summary ??
                  (analyzing
                    ? "Generating summary..."
                    : "Click Analyze Email to generate an AI summary.")}
              </p>
            </div>

            {/* Extracted details */}
            {analysis && analysis.extracted_details.length > 0 && (
              <div>
                <h3 className="mb-2 text-xs font-semibold text-[#777970]">
                  EXTRACTED DETAILS
                </h3>

                <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-[#55574F]">
                  {analysis.extracted_details.map((detail, index) => (
                    <li key={index}>{detail}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Suggested Reply */}
        <div className="overflow-hidden rounded-2xl border border-[#E3E8DE] bg-white">
          <div className="flex items-center justify-between border-b border-[#EAECE6] px-5 py-4">
            <div>
              <div className="flex items-center gap-2">
                <Reply size={16} className="text-[#718B6E]" />

                <h2 className="text-sm font-semibold text-[#303129]">
                  Suggested reply
                </h2>
              </div>

              <p className="mt-1 text-xs text-[#999B91]">
                AI-generated draft · Review before sending
              </p>
            </div>

            <button
              type="button"
              onClick={copyReply}
              disabled={!reply}
              className="flex items-center gap-2 rounded-lg border border-[#E5E5DE] px-3 py-2 text-xs font-medium text-[#686A62] transition hover:bg-[#F5F5F0] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>

          <div className="p-5">
            <textarea
              value={reply}
              onChange={(event) => {
                setReply(event.target.value);
                setSendSuccess(null);
                setSendError(null);
              }}
              placeholder={
                analysis
                  ? "AI-generated reply will appear here..."
                  : "Analyze this email to generate a suggested reply..."
              }
              rows={8}
              className="w-full resize-y rounded-xl border border-[#EAECE6] bg-[#FBFBF9] p-4 text-sm leading-7 text-[#55574F] outline-none transition focus:border-[#9BAF98]"
              aria-label="Suggested reply"
              disabled={sending}
            />

            {sendSuccess && (
              <p className="mt-3 rounded-lg bg-[#EDF5EA] px-4 py-3 text-sm text-[#52734D]">
                <Check size={15} className="mr-2 inline" />
                {sendSuccess}
              </p>
            )}

            {sendError && (
              <p className="mt-3 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                {sendError}
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#999B91]">
                Review and edit before sending.
              </p>

              <button
                type="button"
                onClick={handleSendReply}
                disabled={!reply.trim() || sending}
                className="flex items-center gap-2 rounded-xl bg-[#718B6E] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#5F785C] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Forward size={15} />
                {sending ? "Sending..." : "Send reply"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
