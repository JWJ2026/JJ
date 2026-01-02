
export enum PhaseStatus {
  Pending = 'Pending',
  InProgress = 'InProgress',
  Completed = 'Completed',
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assignee: string;
  status: 'todo' | 'doing' | 'done';
}

export interface ExecutionModule {
  id: string;
  title: string;
  icon: string;
  description: string;
  status: PhaseStatus;
  timeline: string;
  kpis: string[];
  tasks: Task[];
  details: string; // Markdown supported
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  isError?: boolean;
}

// --- KSF System Types ---

export interface KSFIndicator {
  id: string;
  name: string;
  weight: number; // Percentage (0-100)
  target: number;
  actual: number;
  unit: string;
  description: string;
}

export interface KSFWeightHistory {
  id: string;
  date: string;
  indicatorName: string;
  oldWeight: number;
  newWeight: number;
  reason: string;
  operator: string; // e.g., "院长"
}

export interface KSFTrackingLog {
  id: string;
  date: string;
  indicatorId: string; // Linked indicator or 'general'
  status: 'on_track' | 'risk' | 'off_track';
  followUpStatus: 'pending' | 'processing' | 'resolved'; // New field: 待跟进 | 处理中 | 已解决
  content: string; // Main discussion points
  actionPlan: string; // What needs to be done
  manager: string; // e.g. "韩院长"
}

export interface EmployeeKSF {
  id: string;
  name: string;
  role: string;
  baseSalary: number; // 固定底薪
  ksfSalaryPackage: number; // KSF绩效薪资包（浮动）
  commissionAccumulated: number; // 已累积提成
  indicators: KSFIndicator[];
  weightHistory?: KSFWeightHistory[]; 
  trackingLogs?: KSFTrackingLog[]; // New field for process tracking
}
