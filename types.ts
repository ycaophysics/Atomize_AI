
export type Importance = 'High' | 'Unknown' | 'Low';
export type Urgency = 'High' | 'Unknown' | 'Low';
export type TaskStatus = 'Todo' | 'InProgress' | 'Done' | 'Snoozed';
export type EnergyLevel = 'Deep' | 'Quick' | 'Drain' | 'Unknown';

export interface Task {
  id: string;
  text: string;
  status: TaskStatus;
  isCompleted: boolean; // Kept for backward compatibility and easy checking
  importance: Importance;
  urgency: Urgency;
  tinyFirstStep?: string;
  energyLevel: EnergyLevel;
  subtasks: Task[];
  estimate?: string;
  isExpanded: boolean;
  deadline?: string;
}

export interface TimeBlock {
    id: string;
    startTime: number;
    durationMinutes: number;
    taskId?: string;
}

export enum SpicinessLevel {
  MILD = 1,
  MEDIUM = 2,
  HOT = 3,
  EXTRA_HOT = 4,
  SUPER_SPICY = 5
}

export interface SubtaskResult {
  text: string;
  estimate: string;
}

export interface BreakdownResult {
  tinyFirstStep: string;
  subtasks: SubtaskResult[];
}

export type AIProvider = 'gemini' | 'ollama';

export interface AISettings {
  provider: AIProvider;
  geminiApiKey: string;
  ollamaBaseUrl: string;
  ollamaModel: string;
}
