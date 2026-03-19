import React, { useEffect, useState } from 'react';
import { View, Text, Button, FlatList, TextInput, StyleSheet, Switch } from 'react-native';
import type { DailyExerciseRecord, PlanItem, Activity } from '../models';
import { getDailyExercise, saveDailyExercise } from '../storage/exerciseStorage';
import { formatDateKey } from '../utils/date';

const PLAN_TEMPLATES: Omit<PlanItem, 'id' | 'isDone'>[] = [
  { title: '走路 6000 步', isFromTemplate: true },
  { title: '简单拉伸 10 分钟', isFromTemplate: true },
  { title: '今天不吃宵夜', isFromTemplate: true },
];

function createInitialRecord(dateKey: string): DailyExerciseRecord {
  return {
    date: dateKey,
    steps: 0,
    activities: [],
    plans: PLAN_TEMPLATES.map((tpl, index) => ({
      id: `tpl-${index}`,
      title: tpl.title,
      isFromTemplate: tpl.isFromTemplate,
      isDone: false,
    })),
  };
}

export const ExerciseScreen: React.FC = () => {
  const [dateKey] = useState(() => formatDateKey(new Date()));
  const [record, setRecord] = useState<DailyExerciseRecord | null>(null);
  const [customPlanTitle, setCustomPlanTitle] = useState('');
  const [activityType, setActivityType] = useState('');
  const [activityDuration, setActivityDuration] = useState('');

  useEffect(() => {
    (async () => {
      const stored = await getDailyExercise(dateKey);
      setRecord(stored ?? createInitialRecord(dateKey));
    })();
  }, [dateKey]);

  const togglePlan = async (id: string) => {
    if (!record) return;
    const next: DailyExerciseRecord = {
      ...record,
      plans: record.plans.map((p) => (p.id === id ? { ...p, isDone: !p.isDone } : p)),
    };
    setRecord(next);
    await saveDailyExercise(next);
  };

  const addCustomPlan = async () => {
    if (!record || !customPlanTitle.trim()) return;
    const newItem: PlanItem = {
      id: `custom-${Date.now()}`,
      title: customPlanTitle.trim(),
      isFromTemplate: false,
      isDone: false,
    };
    const next: DailyExerciseRecord = {
      ...record,
      plans: [...record.plans, newItem],
    };
    setRecord(next);
    setCustomPlanTitle('');
    await saveDailyExercise(next);
  };

  const addActivity = async () => {
    if (!record || !activityType.trim()) return;
    const durationMin = Number(activityDuration) || 0;
    const newActivity: Activity = {
      id: String(Date.now()),
      type: activityType.trim(),
      durationMin,
    };
    const next: DailyExerciseRecord = {
      ...record,
      activities: [...record.activities, newActivity],
    };
    setRecord(next);
    setActivityType('');
    setActivityDuration('');
    await saveDailyExercise(next);
  };

  if (!record) {
    return (
      <View style={styles.container}>
        <Text>加载中...</Text>
      </View>
    );
  }

  const completedCount = record.plans.filter((p) => p.isDone).length;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>今日计划与运动 · {dateKey}</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>今日计划（{completedCount}/{record.plans.length}）</Text>
        <FlatList
          data={record.plans}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.planItem}>
              <Text style={styles.planTitle}>{item.title}</Text>
              <Switch value={item.isDone} onValueChange={() => togglePlan(item.id)} />
            </View>
          )}
        />
        <View style={styles.row}>
          <TextInput
            style={[styles.input, styles.flex1]}
            value={customPlanTitle}
            onChangeText={setCustomPlanTitle}
            placeholder="添加一个今天想完成的小目标"
          />
          <Button title="+ 添加" onPress={addCustomPlan} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>记录运动</Text>
        <TextInput
          style={styles.input}
          value={activityType}
          onChangeText={setActivityType}
          placeholder="例如：散步 / 跑步 / 瑜伽"
        />
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={activityDuration}
          onChangeText={setActivityDuration}
          placeholder="时长（分钟，可选）"
        />
        <Button title="添加一条运动记录" onPress={addActivity} />
        <FlatList
          style={{ marginTop: 8 }}
          data={record.activities}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.activityItem}>
              <Text style={styles.planTitle}>
                {item.type} · {item.durationMin || 0} 分钟
              </Text>
            </View>
          )}
        />
      </View>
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
    marginBottom: 8,
  },
  section: {
    marginBottom: 16,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    marginBottom: 8,
    backgroundColor: '#fff',
  },
  flex1: {
    flex: 1,
    marginRight: 8,
  },
  planItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  planTitle: {
    fontSize: 14,
  },
  activityItem: {
    paddingVertical: 4,
  },
});

