import AsyncStorage from '@react-native-async-storage/async-storage';
import type { DailyExerciseRecord } from '../models';

const EXERCISE_KEY_PREFIX = 'better_exercise_';

export async function getDailyExercise(dateKey: string): Promise<DailyExerciseRecord | null> {
  try {
    const json = await AsyncStorage.getItem(EXERCISE_KEY_PREFIX + dateKey);
    if (!json) return null;
    return JSON.parse(json) as DailyExerciseRecord;
  } catch {
    return null;
  }
}

export async function saveDailyExercise(record: DailyExerciseRecord): Promise<void> {
  const json = JSON.stringify(record);
  await AsyncStorage.setItem(EXERCISE_KEY_PREFIX + record.date, json);
}

