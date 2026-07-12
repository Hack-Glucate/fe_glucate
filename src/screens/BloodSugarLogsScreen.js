import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Activity, Calendar, Clock, ChevronRight, Droplet, Plus, Trash2 } from 'lucide-react-native';
import Header from '../components/Header';
import api from '../services/api';

export default function BloodSugarLogsScreen({ navigation }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchLogs();
    });
    return unsubscribe;
  }, [navigation]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/logs?limit=50');
      if (res && res.data) {
        setLogs(res.data);
      }
    } catch (e) {
      console.warn('Failed to fetch logs', e);
    } finally {
      setLoading(false);
    }
  };

  const deleteLog = async (id) => {
    try {
      await api.delete(`/logs/${id}`);
      fetchLogs();
    } catch (e) {
      Alert.alert('Error', 'Failed to delete log.');
    }
  };

  const getStatusColor = (sugarAmount) => {
    if (sugarAmount > 15) return { bg: '#fee2e2', text: '#ef4444', label: 'High' };
    if (sugarAmount < 2) return { bg: '#fef3c7', text: '#d97706', label: 'Low' };
    return { bg: '#dcfce7', text: '#16a34a', label: 'Normal' };
  };

  const formatDateTime = (isoString) => {
    if (!isoString) return { date: 'Unknown', time: '' };
    const d = new Date(isoString);
    return {
      date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      time: d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    };
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Food & Sugar Logs" rightComponent={
        <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate('Scan')}>
            <Plus size={20} color="#0f172a" />
        </TouchableOpacity>
      } />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* History List */}
        <Text style={styles.sectionTitle}>Recent Logs</Text>
        
        {loading ? (
          <ActivityIndicator size="large" color="#14b8a6" style={{ marginTop: 40 }} />
        ) : (
          <View style={styles.listContainer}>
            {logs.length === 0 ? (
              <Text style={{ textAlign: 'center', color: '#94a3b8', marginTop: 20 }}>No logs found. Scan a product to add!</Text>
            ) : null}
            
            {logs.map((log) => {
              const colors = getStatusColor(log.sugar_consumed);
              const { date, time } = formatDateTime(log.logged_at);
              return (
                <View key={log.id} style={styles.logCard}>
                  <View style={styles.logLeft}>
                    <View style={styles.iconContainer}>
                      <Droplet size={20} color="#ef4444" fill="#ef4444" />
                    </View>
                    <View style={styles.logInfo}>
                      <Text style={styles.logType} numberOfLines={1} ellipsizeMode="tail">{log.food_name || log.meal_type}</Text>
                      <View style={styles.dateTimeRow}>
                          <Calendar size={12} color="#94a3b8" />
                          <Text style={styles.dateTimeText}>{date}</Text>
                          <View style={styles.dot} />
                          <Clock size={12} color="#94a3b8" />
                          <Text style={styles.dateTimeText}>{time}</Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.logRight}>
                    <View style={styles.valueRow}>
                      <Text style={styles.logValue}>{log.sugar_consumed?.toFixed(1) ?? '0'}</Text>
                      <Text style={styles.logUnit}>g</Text>
                    </View>
                    <TouchableOpacity onPress={() => deleteLog(log.id)} style={{ padding: 4 }}>
                      <Trash2 size={16} color="#ef4444" />
                    </TouchableOpacity>
                  </View>
                </View>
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

  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a', marginBottom: -8 },
  listContainer: { gap: 12 },
  
  logCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#ffffff', borderRadius: 20, padding: 16,
    borderWidth: 1, borderColor: '#e2e8f0',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.03, shadowRadius: 8, elevation: 1,
  },
  logLeft: { flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1 },
  iconContainer: {
    width: 44, height: 44, borderRadius: 14, backgroundColor: '#fee2e2',
    alignItems: 'center', justifyContent: 'center',
  },
  logInfo: { gap: 4, flex: 1, paddingRight: 10 },
  logType: { fontSize: 16, fontWeight: '700', color: '#0f172a' },
  dateTimeRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dateTimeText: { fontSize: 12, fontWeight: '500', color: '#64748b' },
  dot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: '#cbd5e1', marginHorizontal: 2 },

  logRight: { alignItems: 'flex-end', gap: 6 },
  valueRow: { flexDirection: 'row', alignItems: 'baseline', gap: 2 },
  logValue: { fontSize: 20, fontWeight: '800', color: '#0f172a', letterSpacing: -0.5 },
  logUnit: { fontSize: 11, fontWeight: '600', color: '#94a3b8' },
});
