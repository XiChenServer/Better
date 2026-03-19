import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet } from 'react-native';
import type { Profile, Sex } from '../models';
import { getProfile, saveProfile } from '../storage/profileStorage';
import { calculateBmr } from '../utils/calories';

const initialProfile: Profile = {
  weightKg: 60,
  heightCm: 165,
  age: 25,
  sex: 'female',
};

export const ProfileScreen: React.FC = () => {
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const stored = await getProfile();
      if (stored) {
        setProfile(stored);
      }
      setLoading(false);
    })();
  }, []);

  const updateField = (key: keyof Profile, value: string) => {
    setProfile((prev) => ({
      ...prev,
      [key]:
        key === 'sex'
          ? (value as Sex)
          : key === 'weightKg' || key === 'heightCm' || key === 'age'
          ? Number(value) || 0
          : value,
    }));
  };

  const handleSave = async () => {
    const bmr = calculateBmr(profile);
    const withBmr: Profile = { ...profile, bmr };
    setProfile(withBmr);
    await saveProfile(withBmr);
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>加载中...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>基础信息</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={String(profile.weightKg || '')}
        onChangeText={(v) => updateField('weightKg', v)}
        placeholder="体重 (kg)"
      />
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={String(profile.heightCm || '')}
        onChangeText={(v) => updateField('heightCm', v)}
        placeholder="身高 (cm)"
      />
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={String(profile.age || '')}
        onChangeText={(v) => updateField('age', v)}
        placeholder="年龄"
      />
      <View style={styles.row}>
        <Button
          title={profile.sex === 'male' ? '男 ✅' : '男'}
          onPress={() => setProfile((p) => ({ ...p, sex: 'male' }))}
        />
        <Button
          title={profile.sex === 'female' ? '女 ✅' : '女'}
          onPress={() => setProfile((p) => ({ ...p, sex: 'female' }))}
        />
      </View>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={profile.targetWeightKg ? String(profile.targetWeightKg) : ''}
        onChangeText={(v) => updateField('targetWeightKg', v)}
        placeholder="目标体重 (kg，可选)"
      />
      <TextInput
        style={styles.input}
        value={profile.targetDate || ''}
        onChangeText={(v) => updateField('targetDate', v)}
        placeholder="目标日期 YYYY-MM-DD（可选）"
      />
      <Button title="保存并计算基础代谢" onPress={handleSave} />
      {profile.bmr ? (
        <Text style={styles.bmr}>当前估算基础代谢：{profile.bmr} kcal/天</Text>
      ) : null}
      <Text style={styles.tip}>数字只是参考，请以身体感受为主，轻松一点慢慢来。</Text>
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
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 10,
    backgroundColor: '#fff',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  bmr: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: '500',
  },
  tip: {
    marginTop: 8,
    color: '#666',
  },
});

