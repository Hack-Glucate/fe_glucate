import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Save } from 'lucide-react-native';
import Header from '../components/Header';
import { fetchUserProfile, updateHealthProfile } from '../services/auth';

export default function EditProfileScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [diabetesType, setDiabetesType] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await fetchUserProfile();
        const health = data?.health_profile || {};
        // Backend lama mungkin return integer, konversi ke string
        const rawType = health.diabetes_type;
        const typeStr = typeof rawType === 'number'
          ? ({ 0: 'None', 1: 'Type 1', 2: 'Type 2', 3: 'Gestational', 4: 'Prediabetes' }[rawType] || '')
          : (rawType || '');
        setDiabetesType(typeStr);
        setWeight(health.weight_kg ? health.weight_kg.toString() : '');
        setHeight(health.height_cm ? health.height_cm.toString() : '');
      } catch (err) {
        console.warn("Failed to load profile:", err);
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      // Sementara kirim sebagai int karena backend belum di-redeploy
      const diabetesInt = diabetesTypeToInt[diabetesType] ?? 0;
      await updateHealthProfile({
        diabetes_type: diabetesInt,
        daily_sugar_target: 25,
        daily_calorie_target: 2000,
        weight_kg: parseFloat(weight) || 0,
        height_cm: parseFloat(height) || 0,
      });

      // Save locally to bypass backend failure for the demo
      await AsyncStorage.setItem('mock_health_profile', JSON.stringify({
        diabetes_type: diabetesType,
        weight_kg: parseFloat(weight) || 0,
        height_cm: parseFloat(height) || 0,
        daily_sugar_target: 25,
        daily_calorie_target: 2000,
      }));

      Alert.alert("Success", "Profile updated successfully!", [
        { text: "OK", onPress: () => navigation.goBack() }
      ]);
    } catch (e) {
      Alert.alert("Error", e.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const diabetesTypes = ["Type 1", "Type 2", "Gestational", "None", "Prediabetes"];

  // Mapping sementara: Backend lama masih pakai int
  // Hapus ini setelah backend di-redeploy dengan tipe string
  const diabetesTypeToInt = {
    "Type 1": 1,
    "Type 2": 2,
    "Gestational": 3,
    "Prediabetes": 4,
    "None": 0,
  };
  const diabetesIntToType = { 0: "None", 1: "Type 1", 2: "Type 2", 3: "Gestational", 4: "Prediabetes" };

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Edit Profile" />

      {loading ? (
        <ActivityIndicator size="large" color="#14b8a6" style={{ marginTop: 40 }} />
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Health Information</Text>
            
            {/* Diabetes Type Selection */}
            <Text style={styles.label}>Diabetes Type</Text>
            <View style={styles.typeGrid}>
              {diabetesTypes.map((type) => {
                const isActive = diabetesType === type;
                return (
                  <TouchableOpacity 
                    key={type} 
                    style={[styles.typeChip, isActive && styles.typeChipActive]}
                    onPress={() => setDiabetesType(type)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.typeText, isActive && styles.typeTextActive]}>{type}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Weight Input */}
            <Text style={styles.label}>Weight (kg)</Text>
            <TextInput
              style={styles.input}
              value={weight}
              onChangeText={setWeight}
              keyboardType="numeric"
              placeholder="e.g. 70"
              placeholderTextColor="#94a3b8"
            />

            {/* Height Input */}
            <Text style={styles.label}>Height (cm)</Text>
            <TextInput
              style={styles.input}
              value={height}
              onChangeText={setHeight}
              keyboardType="numeric"
              placeholder="e.g. 175"
              placeholderTextColor="#94a3b8"
            />
          </View>

          <TouchableOpacity 
            style={[styles.saveButton, saving && styles.saveButtonDisabled]} 
            onPress={handleSave} 
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#ffffff" size="small" />
            ) : (
              <>
                <Save size={20} color="#ffffff" />
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </>
            )}
          </TouchableOpacity>

        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scrollContent: { padding: 24, gap: 24 },
  
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 2,
  },
  
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a', marginBottom: 20 },
  
  label: { fontSize: 14, fontWeight: '600', color: '#475569', marginBottom: 8, marginTop: 16 },
  
  input: {
    backgroundColor: '#f1f5f9',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#0f172a',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },

  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  typeChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  typeChipActive: {
    backgroundColor: '#14b8a6',
    borderColor: '#14b8a6',
  },
  typeText: { fontSize: 14, fontWeight: '600', color: '#64748b' },
  typeTextActive: { color: '#ffffff' },

  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#14b8a6',
    borderRadius: 20,
    paddingVertical: 16,
    shadowColor: '#14b8a6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  saveButtonDisabled: { opacity: 0.7 },
  saveButtonText: { fontSize: 16, fontWeight: '700', color: '#ffffff' },
});
