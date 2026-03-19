import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Profile } from '../models';

const PROFILE_KEY = 'better_profile';

export async function getProfile(): Promise<Profile | null> {
  try {
    const json = await AsyncStorage.getItem(PROFILE_KEY);
    if (!json) return null;
    return JSON.parse(json) as Profile;
  } catch {
    return null;
  }
}

export async function saveProfile(profile: Profile): Promise<void> {
  const json = JSON.stringify(profile);
  await AsyncStorage.setItem(PROFILE_KEY, json);
}

