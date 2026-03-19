import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { formatDateKey } from '../utils/date';
import { getProfile } from '../storage/profileStorage';
import { getDailyFood } from '../storage/foodStorage';
import { getDailyExercise } from '../storage/exerciseStorage';
import type { Activity, DailyExerciseRecord } from '../models';
import { estimateActivityCalories } from '../utils/calories';

interface AnalysisResult {
  totalIntake: number;
  totalBurned: number;
  diff: number;
  summary: string;
}

function sumActivityCalories(
  exercise: DailyExerciseRecord | null,
  weightKg: number | null
): number {
  if (!exercise || !weightKg) return 0;
  return exercise.activities.reduce((sum: number, act: Activity) => {
    if (typeof act.burnedCalories === 'number') {
      return sum + act.burnedCalories;
    }
    return sum + estimateActivityCalories(act, weightKg);
  }, 0);
}

export const AnalysisScreen: React.FC = () => {
  const [dateKey] = useState(() => formatDateKey(new Date()));
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  useEffect(() => {
    (async () => {
      const [profile, food, exercise] = await Promise.all([
        getProfile(),
        getDailyFood(dateKey),
        getDailyExercise(dateKey),
      ]);

      const bmr = profile?.bmr ?? null;
      const weightKg = profile?.weightKg ?? null;

      const totalIntake = (food?.meals ?? []).reduce((sum, meal) => {
        return sum + (meal.estimatedCalories ?? 0);
      }, 0);

      const activityBurned = sumActivityCalories(exercise, weightKg);
      const totalBurned = (bmr ?? 0) + activityBurned;
      const diff = totalIntake - totalBurned;

      let summary = '今天的数据还不完整，可以先随便记一点，慢慢养成习惯就好。';
      if (bmr !== null) {
        if (diff < -300) {
          summary = '今天整体是热量赤字，理论上更偏向减脂，但也要注意不要饿太狠。';
        } else if (diff < 100) {
          summary = '今天大致接近平衡，长期坚持轻微赤字会更稳妥。';
        } else {
          summary = '今天可能有一点热量盈余，没有关系，减肥看长期趋势，明天再温柔调整。';
        }
      }

      setResult({
        totalIntake,
        totalBurned,
        diff,
        summary,
      });
      setLoading(false);
    })();
  }, [dateKey]);

  if (loading || !result) {
    return (
      <View style={styles.container}>
        <Text>分析中...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>今日分析 · {dateKey}</Text>
      <View style={styles.card}>
        <Text style={styles.label}>估算摄入</Text>
        <Text style={styles.value}>{result.totalIntake} kcal</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.label}>估算消耗（基础代谢 + 运动）</Text>
        <Text style={styles.value}>{result.totalBurned} kcal</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.label}>差值（摄入 - 消耗）</Text>
        <Text style={styles.value}>{result.diff} kcal</Text>
      </View>
      <Text style={styles.summary}>{result.summary}</Text>
      <Text style={styles.tip}>
        以上结果只是一个非常粗略的估算，用来辅助你大致感受趋势，不需要为每天的数字紧张。
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f7fbf9',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    color: '#666',
  },
  value: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 4,
  },
  summary: {
    marginTop: 16,
    fontSize: 16,
  },
  tip: {
    marginTop: 8,
    color: '#666',
    fontSize: 13,
  },
});

