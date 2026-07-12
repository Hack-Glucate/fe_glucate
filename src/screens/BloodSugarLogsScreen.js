import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Activity, Calendar, Clock, Droplet, Plus } from 'lucide-react-native';
import Header from '../components/Header';
import { getBloodSugarLogs } from '../services/logs';
import { DataHub } from '../services/dataHub';

export default function BloodSugarLogsScreen({ navigation }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [glucoseValue, setGlucoseValue] = useState('');
  const [addModalVisible, setAddModalVisible] = useState(false);

  const fetchLogs = async () => {
    try {
      const data = await getBloodSugarLogs();
      // Ensure it's an array
      setLogs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.warn("Failed to fetch blood sugar logs:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchLogs();
  }, []);

  const handleAddLog = async () => {
      if (!glucoseValue) {
          Alert.alert('Error', 'Please enter a glucose value.');
          return;
      }

      try {
          const parsedValue = parseInt(glucoseValue, 10);
          
          // Menggunakan DataHub untuk mendistribusikan ke Backend, AI, dan Blockchain
          const result = await DataHub.distributeBloodSugarLog({
              value: parsedValue,
              measured_at: new Date().toISOString()
          });

          console.log("Distribute Result:", result);

          // Refetch data
          fetchLogs();
          setAddModalVisible(false);
          setGlucoseValue('');
      } catch (error) {
          Alert.alert('Error', error.message || 'Failed to add log');
      }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Normal': return { bg: '#dcfce7', text: '#16a34a' }; // Green
      case 'High': return { bg: '#fee2e2', text: '#ef4444' };   // Red
      case 'Low': return { bg: '#fef3c7', text: '#d97706' };    // Yellow
      default: return { bg: '#f1f5f9', text: '#64748b' };       // Gray
    }
  };

  const calculateAverage = () => {
    if (!logs || logs.length === 0) return '--';
    const sum = logs.reduce((acc, curr) => acc + (curr.value || 0), 0);
    return Math.round(sum / logs.length);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Blood Sugar Logs" rightComponent={
        <TouchableOpacity style={styles.addButton}>
            <Plus size={20} color="#0f172a" />
        </TouchableOpacity>
      } />
      <ScrollView 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#14b8a6" />}
      >
        
        {/* Summary Card */}
        <View style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
                <Activity size={24} color="#14b8a6" />
                <Text style={styles.summaryTitle}>Average</Text>
            </View>
            <View style={styles.summaryValueContainer}>
                <Text style={styles.summaryValue}>{calculateAverage()}</Text>
                <Text style={styles.summaryUnit}>mg/dL</Text>
            </View>
            <Text style={styles.summarySubtitle}>Keep logging to see your trends.</Text>
        </View>

        {/* History List */}
        <Text style={styles.sectionTitle}>Recent Logs</Text>
        
        {loading ? (
          <ActivityIndicator size="large" color="#14b8a6" style={{ marginTop: 20 }} />
        ) : logs.length === 0 ? (
          <View style={{ alignItems: 'center', marginTop: 40, opacity: 0.5 }}>
            <Droplet size={48} color="#94a3b8" />
            <Text style={{ marginTop: 16, color: '#64748b', fontSize: 16, fontWeight: '500' }}>No logs found</Text>
          </View>
        ) : (
          <View style={styles.listContainer}>
            {logs.map((log) => {
              const colors = getStatusColor(log.status);
              return (
                <TouchableOpacity key={log.id || Math.random().toString()} style={styles.logCard} activeOpacity={0.8}>
                  <View style={styles.logLeft}>
                    <View style={styles.iconContainer}>
                      <Droplet size={20} color="#ef4444" fill="#ef4444" />
                    </View>
                    <View style={styles.logInfo}>
                      <Text style={styles.logType}>{log.type || 'Log'}</Text>
                      <View style={styles.dateTimeRow}>
                          <Calendar size={12} color="#94a3b8" />
                          <Text style={styles.dateTimeText}>{log.date || 'Unknown'}</Text>
                          <View style={styles.dot} />
                          <Clock size={12} color="#94a3b8" />
                          <Text style={styles.dateTimeText}>{log.time || '--'}</Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.logRight}>
                    <View style={styles.valueRow}>
                      <Text style={styles.logValue}>{log.value || 0}</Text>
                      <Text style={styles.logUnit}>mg/dL</Text>
                    </View>
                    <View style={[styles.badge, { backgroundColor: colors.bg }]}>
                      <Text style={[styles.badgeText, { color: colors.text }]}>{log.status || 'Unknown'}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
        
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scrollContent: { padding: 24, gap: 24, paddingBottom: 40 },
  
  addButton: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: '#f1f5f9',
    alignItems: 'center', justifyContent: 'center',
  },

  summaryCard: {
    backgroundColor: '#14b8a6', borderRadius: 24, padding: 24,
    shadowColor: '#14b8a6', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 6,
  },
  summaryHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  summaryTitle: { fontSize: 16, fontWeight: '700', color: '#ffffff' },
  summaryValueContainer: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginBottom: 8 },
  summaryValue: { fontSize: 42, fontWeight: '800', color: '#ffffff', letterSpacing: -1 },
  summaryUnit: { fontSize: 16, fontWeight: '600', color: '#ccfbf1' },
  summarySubtitle: { fontSize: 14, fontWeight: '500', color: '#ccfbf1', lineHeight: 20 },

  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a', marginBottom: -8 },
  listContainer: { gap: 12 },
  
  logCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#ffffff', borderRadius: 20, padding: 16,
    borderWidth: 1, borderColor: '#e2e8f0',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.03, shadowRadius: 8, elevation: 1,
  },
  logLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  iconContainer: {
    width: 44, height: 44, borderRadius: 14, backgroundColor: '#fee2e2',
    alignItems: 'center', justifyContent: 'center',
  },
  logInfo: { gap: 4 },
  logType: { fontSize: 16, fontWeight: '700', color: '#0f172a' },
  dateTimeRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dateTimeText: { fontSize: 12, fontWeight: '500', color: '#64748b' },
  dot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: '#cbd5e1', marginHorizontal: 2 },

  logRight: { alignItems: 'flex-end', gap: 6 },
  valueRow: { flexDirection: 'row', alignItems: 'baseline', gap: 2 },
  logValue: { fontSize: 20, fontWeight: '800', color: '#0f172a', letterSpacing: -0.5 },
  logUnit: { fontSize: 11, fontWeight: '600', color: '#94a3b8' },
  
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  badgeText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
});
