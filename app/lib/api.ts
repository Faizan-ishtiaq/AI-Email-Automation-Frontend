
const API_URL = process.env.NEXT_PUBLIC_API_URL;

export type Priority = "urgent" | "high" | "medium" | "low";

export type BackendEmail = {
  id: string;
  thread_id: string;
  sender: string;
  subject: string;
  snippet: string;
  date: string;
  body: string;
};

export async function getEmails(): Promise<BackendEmail[]> {
  if (!API_URL) {
    throw new Error("API URL is not configured. Check your .env.local file.");
  }

  const response = await fetch(`${API_URL}/emails`);

  if (!response.ok) {
    throw new Error("Failed to fetch emails");
  }

  const data = await response.json();
  return data.emails;
}

export type EmailAnalysis = {
  category: string;
  priority: Priority;
  summary: string;
  extracted_details: string[];
  suggested_reply: string;
};

export async function analyzeEmail(
  messageId: string
): Promise<EmailAnalysis> {
  if (!API_URL) {
    throw new Error("API URL is not configured.");
  }

  const response = await fetch(
    `${API_URL}/emails/${messageId}/analyze`,
    { method: "POST" }
  );

  if (!response.ok) {
    throw new Error("Failed to analyze email.");
  }

  return response.json();
}

export async function sendEmailReply(
  messageId: string,
  replyText: string
) {
  if (!API_URL) {
    throw new Error("API URL is not configured.");
  }

  const response = await fetch(
    `${API_URL}/emails/${messageId}/reply`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        reply_text: replyText,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to send reply.");
  }

  return data;
}
