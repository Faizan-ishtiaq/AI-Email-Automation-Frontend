
export type Priority = "urgent" | "high" | "medium" | "low";

export type Email = {
  id: string;
  thread_id: string;
  sender: string;
  email: string;
  subject: string;
  preview: string;
  date: string;
  category: string;
  priority?: Priority;
  unread: boolean;
  starred: boolean;
  body: string;
};
