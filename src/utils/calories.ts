import type { Profile, Activity } from '../models';

export function calculateBmr(profile: Profile): number {
  const { weightKg, heightCm, age, sex } = profile;
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  const bmr = sex === 'male' ? base + 5 : base - 161;
  return Math.round(bmr);
}

export function estimateActivityCalories(activity: Activity, weightKg: number): number {
  // Very rough MET-based estimate; can be improved later or replaced by LLM
  const lower = activity.type.toLowerCase();
  let met = 3;
  if (lower.includes('run')) met = 8;
  else if (lower.includes('walk') || lower.includes('步')) met = 3;
  else if (lower.includes('cycle') || lower.includes('骑')) met = 6;

  const kcalPerMin = (met * 3.5 * weightKg) / 200;
  return Math.round(kcalPerMin * activity.durationMin);
}

