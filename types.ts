export enum Priority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
}

export interface Reminder {
  id: string;
  title: string;
  description?: string;
  dueDateTime: string; // ISO string
  priority: Priority;
  isCompleted: boolean;
  createdAt: string;
}

export interface ParsedReminderData {
  title: string;
  description: string;
  dueDateTime: string | null;
  priority: Priority;
}
