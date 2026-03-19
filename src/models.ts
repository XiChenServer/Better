export type Sex = 'male' | 'female';

export interface Profile {
  weightKg: number; // 当前体重
  heightCm: number;
  age: number;
  sex: Sex;
  targetWeightKg?: number;
  targetDate?: string; // YYYY-MM-DD
  bmr?: number;
}

export type TimeOfDay = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface Meal {
  id: string;
  timeOfDay: TimeOfDay;
  photoUri?: string;
  note?: string;
  estimatedCalories?: number;
}

export interface DailyFoodRecord {
  date: string; // YYYY-MM-DD
  meals: Meal[];
  totalWaterMl: number;
}

export interface Activity {
  id: string;
  type: string;
  durationMin: number;
  burnedCalories?: number;
}

export interface PlanItem {
  id: string;
  title: string;
  isDone: boolean;
  isFromTemplate: boolean;
}

export interface DailyExerciseRecord {
  date: string; // YYYY-MM-DD
  steps?: number;
  activities: Activity[];
  plans: PlanItem[];
}

