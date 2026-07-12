import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Save } from 'lucide-react-native';
import Header from '../components/Header';
import api from '../services/api';

export default function EditProfileScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [diabetesType, setDiabetesType] = useState('0');
  const [dailySugarTarget, setDailySugarTarget] = useState('25');
  const [dailyCalorieTarget, setDailyCalorieTarget] = useState('2000');
  const [weightKg, setWeightKg] = useState('70');
  const [heightCm, setHeightCm] = useState('170');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const { data } = await api.get('/user/me');
      setName(data.user.name || '');
      
      if (data.health_profile) {
        setDiabetesType(String(data.health_profile.diabetes_type));
        setDailySugarTarget(String(data.health_profile.daily_sugar_target));
        setDailyCalorieTarget(String(data.health_profile.daily_calorie_target));
        setWeightKg(String(data.health_profile.weight_kg));
        setHeightCm(String(data.health_profile.height_cm));
      }
    } catch (e) {
      setError('Failed to load profile data.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // 1. Update Name
      await api.patch('/user/me', { name });

      // 2. Update Health Profile
      await api.put('/user/health-profile', {
        diabetes_type: parseInt(diabetesType) || 0,
        daily_sugar_target: parseFloat(dailySugarTarget) || 25,
        daily_calorie_target: parseFloat(dailyCalorieTarget) || 2000,
        weight_kg: parseFloat(weightKg) || 70,
        height_cm: parseFloat(heightCm) || 170,
      });

      Alert.alert('Success', 'Profile updated successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (e) {
      Alert.alert('Error', e.message ?? 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Header title="Edit Profile" />
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#14b8a6" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Edit Profile" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Personal Info</Text>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Your full name"
            />
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Health Profile</Text>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Diabetes Type (0=Normal, 1=Type 1, 2=Type 2, 3=Pre)</Text>
            <TextInput
              style={styles.input}
              value={diabetesType}
              onChangeText={setDiabetesType}
              keyboardType="number-pad"
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Weight (kg)</Text>
            <TextInput
              style={styles.input}
              value={weightKg}
              onChangeText={setWeightKg}
              keyboardType="decimal-pad"
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Height (cm)</Text>
            <TextInput
              style={styles.input}
              value={heightCm}
              onChangeText={setHeightCm}
              keyboardType="decimal-pad"
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Daily Sugar Target (g)</Text>
            <TextInput
              style={styles.input}
              value={dailySugarTarget}
              onChangeText={setDailySugarTarget}
              keyboardType="decimal-pad"
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Daily Calorie Target (kcal)</Text>
            <TextInput
              style={styles.input}
              value={dailyCalorieTarget}
              onChangeText={setDailyCalorieTarget}
              keyboardType="decimal-pad"
            />
          </View>
        </View>

        <TouchableOpacity 
          style={[styles.saveButton, saving && { opacity: 0.7 }]} 
          onPress={handleSave} 
          disabled={saving}
        >
          {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveButtonText}>Save Changes</Text>}
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scrollContent: { padding: 24, gap: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: { backgroundColor: '#ffffff', borderRadius: 20, padding: 20, borderWidth: 1, borderColor: '#e2e8f0' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a', marginBottom: 16 },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: '#64748b', marginBottom: 6 },
  input: { backgroundColor: '#fbfdff', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12, padding: 14, fontSize: 15, color: '#0f172a' },
  saveButton: { backgroundColor: '#14b8a6', padding: 16, borderRadius: 16, alignItems: 'center', marginTop: 8 },
  saveButtonText: { color: '#ffffff', fontSize: 16, fontWeight: '700' },
  errorText: { color: '#ef4444', textAlign: 'center', marginBottom: 10 },
});
