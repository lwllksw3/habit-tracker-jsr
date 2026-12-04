export type HabitBlock = 'morning' | 'deep_work' | 'evening';

export type HabitFrequency = 'daily' | 'weekdays' | 'weekends';

export type TrackingType = 'checklist' | 'numeric';

export type HabitCategory =
  | 'fitness'
  | 'work_study'
  | 'mindfulness'
  | 'health'
  | 'learning'
  | 'personal';

export interface Habit {
  id: string;
  userId: string;
  title: string;
  description?: string;
  block: HabitBlock;
  frequency: HabitFrequency;
  completedDates: string[]; // array of 'YYYY-MM-DD'
  streak: number;
  archived: boolean;
  startDate?: string; // YYYY-MM-DD date when habit starts appearing
  archivedFromDate?: string; // YYYY-MM-DD date from which habit is archived/hidden
  
  // Advanced features from screenshot
  trackingType?: TrackingType;
  targetValue?: number;
  unit?: string;
  numericProgress?: Record<string, number>; // YYYY-MM-DD -> number
  isSingleDay?: boolean;
  singleDate?: string;
  repeatDays?: number[]; // [1, 2, 3, 4, 5, 6, 0]
  category?: HabitCategory;
  colorSwatch?: string;

  createdAt: string;
  updatedAt: string;
}

export interface DailyReflection {
  id: string; // 'YYYY-MM-DD'
  userId: string;
  date: string; // 'YYYY-MM-DD'
  mood: number; // 1 to 10
  energy: number; // 1 to 10
  focus: number; // 1 to 10
  wins: string;
  bottlenecks: string;
  tomorrowIntent: string;
  updatedAt: string;
}

export interface DayMetricPoint {
  date: string;
  dayLabel: string;
  isToday: boolean;
  completionRate: number; // 0 to 100
  completedCount: number;
  totalCount: number;
  mood?: number;
  energy?: number;
  focus?: number;
}
