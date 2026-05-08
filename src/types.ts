export type Status = "pending" | "completed" | "canceled";

export interface AgentTodo {
  id: string;
  projectId: string;
  issueId: string;
  title: string;
  notes?: string;
  status: Status;
  createdAt: string;
  updatedAt: string;
}

export interface UserTodo {
  id: string;
  title: string;
  status: Status;
  createdAt: string;
  updatedAt: string;
}
