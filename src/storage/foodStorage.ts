import AsyncStorage from '@react-native-async-storage/async-storage';
import type { DailyFoodRecord } from '../models';

const FOOD_KEY_PREFIX = 'better_food_';

export async function getDailyFood(dateKey: string): Promise<DailyFoodRecord | null> {
  try {
    const json = await AsyncStorage.getItem(FOOD_KEY_PREFIX + dateKey);
    if (!json) return null;
    return JSON.parse(json) as DailyFoodRecord;
  } catch {
    return null;
  }
}

export async function saveDailyFood(record: DailyFoodRecord): Promise<void> {
  const json = JSON.stringify(record);
  await AsyncStorage.setItem(FOOD_KEY_PREFIX + record.date, json);
}

