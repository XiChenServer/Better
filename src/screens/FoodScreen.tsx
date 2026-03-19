import React, { useEffect, useState } from 'react';
import { View, Text, Button, FlatList, TextInput, StyleSheet } from 'react-native';
import type { DailyFoodRecord, Meal, TimeOfDay } from '../models';
import { getDailyFood, saveDailyFood } from '../storage/foodStorage';
import { formatDateKey } from '../utils/date';

const timeOfDayLabels: Record<TimeOfDay, string> = {
  breakfast: '早餐',
  lunch: '午餐',
  dinner: '晚餐',
  snack: '加餐',
};

function createEmptyRecord(dateKey: string): DailyFoodRecord {
  return {
    date: dateKey,
    meals: [],
    totalWaterMl: 0,
  };
}

export const FoodScreen: React.FC = () => {
  const [dateKey] = useState(() => formatDateKey(new Date()));
  const [record, setRecord] = useState<DailyFoodRecord | null>(null);
  const [note, setNote] = useState('');
  const [selectedTimeOfDay, setSelectedTimeOfDay] = useState<TimeOfDay>('breakfast');
  const [waterInput, setWaterInput] = useState('');

  useEffect(() => {
    (async () => {
      const stored = await getDailyFood(dateKey);
      setRecord(stored ?? createEmptyRecord(dateKey));
    })();
  }, [dateKey]);

  const addMeal = async () => {
    if (!record) return;
    const newMeal: Meal = {
      id: String(Date.now()),
      timeOfDay: selectedTimeOfDay,
      note,
    };
    const next: DailyFoodRecord = {
      ...record,
      meals: [...record.meals, newMeal],
    };
    setRecord(next);
    setNote('');
    await saveDailyFood(next);
  };

  const addWater = async () => {
    if (!record) return;
    const amount = Number(waterInput) || 0;
    if (amount <= 0) return;
    const next: DailyFoodRecord = {
      ...record,
      totalWaterMl: record.totalWaterMl + amount,
    };
    setRecord(next);
    setWaterInput('');
    await saveDailyFood(next);
  };

  if (!record) {
    return (
      <View style={styles.container}>
        <Text>加载中...</Text>
      </View>
    );
  }

  const totalMeals = record.meals.length;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>今天吃了什么 · {dateKey}</Text>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>快速记录一条</Text>
        <View style={styles.row}>
          {(Object.keys(timeOfDayLabels) as TimeOfDay[]).map((key) => (
            <Button
              key={key}
              title={selectedTimeOfDay === key ? `${timeOfDayLabels[key]} ✅` : timeOfDayLabels[key]}
              onPress={() => setSelectedTimeOfDay(key)}
            />
          ))}
        </View>
        <TextInput
          style={styles.input}
          value={note}
          onChangeText={setNote}
          placeholder="简单写一下吃了啥（拍照功能以后再加也可以）"
        />
        <Button title="添加记录" onPress={addMeal} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>饮水</Text>
        <View style={styles.row}>
          <TextInput
            style={[styles.input, styles.waterInput]}
            keyboardType="numeric"
            value={waterInput}
            onChangeText={setWaterInput}
            placeholder="本次喝水 ml"
          />
          <Button title="+ 记一次" onPress={addWater} />
        </View>
        <Text>今日累计饮水：{record.totalWaterMl} ml</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>今日记录（{totalMeals} 条）</Text>
        <FlatList
          data={record.meals}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.mealItem}>
              <Text style={styles.mealTitle}>{timeOfDayLabels[item.timeOfDay]}</Text>
              <Text>{item.note || '未填写备注'}</Text>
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
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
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
  waterInput: {
    flex: 1,
    marginRight: 8,
  },
  mealItem: {
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  mealTitle: {
    fontWeight: '500',
  },
});

