import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TouchableWithoutFeedback } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Utensils, Droplet, Flame, TrendingUp, MinusCircle, PlusCircle, Settings2 } from 'lucide-react-native';
import { getSugarLimit, setSugarLimit as saveSugarLimit } from '../services/storage';
import { getLogs, getDailySummary, addWaterLog, updateHealthProfile } from '../services/logs';
import { aiApi } from '../services/aiApi';
import Header from '../components/Header';

export default function DetailsScreen({ navigation }) {
  const [sugarLimit, setSugarLimit] = useState(50);
  const [isLimitModalVisible, setLimitModalVisible] = useState(false);
  const [dailySummary, setDailySummary] = useState(null);
  const [todayLogs, setTodayLogs] = useState([]);
  const [insight, setInsight] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useFocusEffect(
    React.useCallback(() => {
      const loadData = async () => {
        setIsLoading(true);
        try {
          const limit = await getSugarLimit();
          setSugarLimit(limit || 50);

          const [summaryData, logsData] = await Promise.all([
            getDailySummary(),
            getLogs(50)
          ]);

          if (summaryData) {
            setDailySummary(summaryData);
            // We do not override from backend here since backend defaults to 25g
          }

          if (logsData) {
            const logsArray = Array.isArray(logsData) ? logsData : (logsData.logs || logsData.data || []);
            
            const getVal = (obj, keys) => {
              const lowerKeys = keys.map(k => (k || '').toLowerCase());
              for (const key of Object.keys(obj)) {
                if (lowerKeys.includes((key || '').toLowerCase())) return obj[key];
              }
              return undefined;
            };

            // Filter logs for today
            const today = new Date().toISOString().split('T')[0];
            const filtered = logsArray.filter(log => {
              const createdAt = getVal(log, ['createdat', 'created_at', 'date']);
              if (!createdAt) return false;
              const d = new Date(createdAt);
              if (isNaN(d.getTime())) return false;
              const logDate = d.toISOString().split('T')[0];
              return logDate === today;
            });
            
            // Map keys uniformly so rendering works seamlessly
            const mappedLogs = filtered.map(log => ({
              ...log,
              _sugar_per_100g: parseFloat(getVal(log, ['sugar_per_100g', 'sugar_g'])) || 0,
              _sugar_consumed: getVal(log, ['sugar_consumed', 'sugar', 'total_sugar_g']),
              _calories_per_100g: parseFloat(getVal(log, ['calories_per_100g'])) || 0,
              _calories_consumed: getVal(log, ['calories_consumed', 'calories']),
              _portion: parseFloat(getVal(log, ['portion_grams', 'portion'])) || 100,
              _createdAt: getVal(log, ['createdat', 'created_at', 'date', 'logged_at']),
              _food_name: getVal(log, ['food_name', 'foodname', 'name']),
              _id: getVal(log, ['id', '_id'])
            }));
            
            setTodayLogs(mappedLogs);
          }

          // Fetch AI Insight
          try {
            const currentGlucose = 100; // Default/mock for now if no reading
            const fastingGlucose = 95;
            const res = await aiApi.getDailyInsights(currentGlucose, fastingGlucose, false, 2);
            if (res && res.insights) {
              setInsight(res.insights);
            }
          } catch (insightErr) {
            console.warn('Failed to fetch AI insights in Details', insightErr);
          }
        } catch (e) {
          console.warn('Error loading details:', e);
        } finally {
          setIsLoading(false);
        }
      };
      
      loadData();
    }, [])
  );

  const handleIncrementLimit = () => {
    const newLimit = sugarLimit + 5;
    setSugarLimit(newLimit);
    saveSugarLimit(newLimit);
  };

  const handleDecrementLimit = () => {
    const newLimit = Math.max(5, sugarLimit - 5);
    setSugarLimit(newLimit);
    saveSugarLimit(newLimit);
  };

  const handleSaveLimit = async () => {
    setLimitModalVisible(false);
    try {
      await updateHealthProfile(sugarLimit);
    } catch (e) {
      console.warn("Failed to update health profile in backend:", e);
    }
  };

  const handleAddWater = async () => {
    try {
      await addWaterLog(500); // hardcoded +500ml for simplicity
      // Refresh summary
      const newSummary = await getDailySummary();
      if (newSummary) setDailySummary(newSummary);
      alert('Successfully added 500ml water!');
    } catch (e) {
      alert('Failed to add water: ' + (e.message || String(e)));
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Nutrition Details" />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Insight Card */}
        <View style={[styles.card, { backgroundColor: '#ccfbf1', borderColor: '#ccfbf1' }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <TrendingUp size={24} color="#14b8a6" />
            <Text style={{ fontSize: 18, fontWeight: '700', color: '#0f172a' }}>Your Daily AI Insight</Text>
          </View>
          <Text style={{ fontSize: 14, color: '#0f172a', lineHeight: 20 }}>
            {insight || "You've kept your sugar intake well below the daily limit. Keep hydrating to maintain your momentum."}
          </Text>
        </View>

        {/* Sugar Limit Settings Card */}
        <View style={styles.limitCard}>
          <View>
            <Text style={styles.limitTitle}>Daily Sugar Limit</Text>
            <Text style={styles.limitSubtitle}>Currently set to {sugarLimit}g per day</Text>
          </View>
          <TouchableOpacity onPress={() => setLimitModalVisible(true)} style={styles.editLimitBtn} activeOpacity={0.8}>
            <Settings2 size={16} color="#ffffff" />
            <Text style={styles.editLimitText}>Edit Limit</Text>
          </TouchableOpacity>
        </View>

        {/* Stats Row */}
        <Text style={styles.sectionTitle}>Daily Overview</Text>
        <View style={styles.statsRow}>
          <View style={[styles.card, styles.statCard]}>
            <Flame size={28} color="#ef4444" style={styles.statIcon} />
            <Text style={styles.statValue}>{dailySummary ? Math.round(dailySummary.total_calories || 0) : 0}</Text>
            <Text style={styles.statLabel}>kcal consumed</Text>
          </View>
          <View style={[styles.card, styles.statCard]}>
            <Droplet size={28} color="#3b82f6" style={styles.statIcon} />
            <Text style={styles.statValue}>
              {dailySummary && dailySummary.total_water_ml ? (dailySummary.total_water_ml / 1000).toFixed(1) : '--'}
            </Text>
            <Text style={styles.statLabel}>Liters of water</Text>
            <TouchableOpacity onPress={handleAddWater} style={{ marginTop: 12, backgroundColor: '#eff6ff', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 }}>
              <Text style={{ color: '#3b82f6', fontSize: 12, fontWeight: '700' }}>+ 500ml</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Meals Section */}
        <View style={[styles.sectionHeader, { marginTop: 12 }]}>
          <Text style={styles.sectionTitle}>All Meals Today</Text>
        </View>

        <View style={styles.mealsContainer}>
          {todayLogs.length > 0 ? (
            todayLogs.map(log => {
              const sugar = log._sugar_consumed !== undefined && log._sugar_consumed !== null
                ? parseFloat(log._sugar_consumed)
                : log._sugar_per_100g * (log._portion / 100);
                
              const calories = log._calories_consumed !== undefined && log._calories_consumed !== null
                ? parseFloat(log._calories_consumed)
                : log._calories_per_100g * (log._portion / 100);
                
              const isHighSugar = sugar > 10;
              
              const dateObj = new Date(log._createdAt);
              const timeString = isNaN(dateObj.getTime()) ? '--:--' : dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

              return (
                <View key={log._id || Math.random().toString()} style={[styles.card, styles.mealCard]}>
                  <View style={styles.mealLeft}>
                    <View style={styles.iconCircle}>
                      <Utensils size={20} color="#14b8a6" />
                    </View>
                    <View>
                      <Text style={styles.mealName}>{log._food_name || 'Unknown Food'}</Text>
                      <Text style={styles.mealTime}>{timeString}</Text>
                    </View>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={isHighSugar ? styles.mealSugarWarning : styles.mealSugar}>
                      {sugar.toFixed(1)}g sugar
                    </Text>
                    <Text style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
                      {Math.round(calories)} kcal
                    </Text>
                  </View>
                </View>
              );
            })
          ) : (
            <View style={[styles.card, { alignItems: 'center', paddingVertical: 32 }]}>
              <Text style={{ color: '#64748b', fontSize: 14 }}>Belum ada makanan yang dicatat hari ini.</Text>
            </View>
          )}
        </View>

      </ScrollView>

      {/* Sugar Limit Modal */}
      <Modal visible={isLimitModalVisible} transparent={true} animationType="fade" onRequestClose={() => setLimitModalVisible(false)}>
        <TouchableWithoutFeedback onPress={() => setLimitModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>Set Daily Sugar Limit</Text>
                <Text style={styles.modalSubtitle}>Adjust your goal to stay healthy</Text>
                
                <View style={styles.modalStepper}>
                  <TouchableOpacity onPress={handleDecrementLimit} style={styles.modalStepperButton}>
                    <MinusCircle size={32} color="#14b8a6" />
                  </TouchableOpacity>
                  <View style={{ alignItems: 'center', width: 80 }}>
                     <Text style={{ fontSize: 32, fontWeight: '700', color: '#0f172a' }}>{sugarLimit}</Text>
                     <Text style={{ fontSize: 14, fontWeight: '600', color: '#64748b' }}>grams</Text>
                  </View>
                  <TouchableOpacity onPress={handleIncrementLimit} style={styles.modalStepperButton}>
                    <PlusCircle size={32} color="#14b8a6" />
                  </TouchableOpacity>
                </View>

                <TouchableOpacity style={styles.modalDoneButton} onPress={handleSaveLimit}>
                  <Text style={styles.modalDoneButtonText}>Done</Text>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  scrollContent: { padding: 24, gap: 24, paddingBottom: 40, backgroundColor: '#f8fafc' },
  card: { backgroundColor: '#ffffff', borderRadius: 24, padding: 24, borderWidth: 1, borderColor: '#e2e8f0', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.03, shadowRadius: 20, elevation: 2 },
  
  limitCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#ffffff', borderRadius: 20, padding: 20, borderWidth: 1, borderColor: '#e2e8f0', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.02, shadowRadius: 10, elevation: 1 },
  limitTitle: { fontSize: 16, fontWeight: '700', color: '#0f172a' },
  limitSubtitle: { fontSize: 13, fontWeight: '500', color: '#64748b', marginTop: 2 },
  editLimitBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#14b8a6', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  editLimitText: { fontSize: 14, fontWeight: '700', color: '#ffffff' },
  
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 16 },
  statCard: { flex: 1, padding: 20, alignItems: 'center' },
  statIcon: { marginBottom: 12 },
  statValue: { fontSize: 24, fontWeight: '700', color: '#0f172a' },
  statLabel: { fontSize: 13, fontWeight: '600', color: '#64748b', marginTop: 4 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a' },
  mealsContainer: { gap: 12 },
  mealCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  mealLeft: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  iconCircle: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#ccfbf1', alignItems: 'center', justifyContent: 'center' },
  mealName: { fontSize: 15, fontWeight: '700', color: '#0f172a' },
  mealTime: { fontSize: 12, fontWeight: '600', color: '#64748b', marginTop: 2 },
  mealSugar: { fontSize: 14, fontWeight: '700', color: '#14b8a6' },
  mealSugarWarning: { fontSize: 14, fontWeight: '700', color: '#ef4444' },

  // Modal Styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.4)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  modalContent: { width: '100%', backgroundColor: '#ffffff', borderRadius: 24, padding: 32, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 10 },
  modalTitle: { fontSize: 20, fontWeight: '700', color: '#0f172a', marginBottom: 8 },
  modalSubtitle: { fontSize: 14, fontWeight: '500', color: '#64748b', marginBottom: 32 },
  modalStepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 24, marginBottom: 32 },
  modalStepperButton: { padding: 12, backgroundColor: '#f1f5f9', borderRadius: 16 },
  modalDoneButton: { width: '100%', backgroundColor: '#14b8a6', paddingVertical: 16, borderRadius: 16, alignItems: 'center' },
  modalDoneButtonText: { fontSize: 16, fontWeight: '700', color: '#ffffff' },
});
