import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FileText, Download, Filter, Stethoscope, Pill, FlaskConical, ChevronRight } from 'lucide-react-native';
import Header from '../components/Header';
import { getMedicalRecords } from '../services/medicalRecords';

export default function MedicalRecordsScreen({ navigation }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchRecords = async () => {
    try {
      const data = await getMedicalRecords();
      setRecords(Array.isArray(data) ? data : []);
    } catch (err) {
      console.warn("Failed to fetch medical records:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchRecords();
  }, []);

  const getIconData = (type) => {
    switch (type?.toLowerCase()) {
      case 'lab result': return { icon: FlaskConical, color: '#3b82f6', bg: '#eff6ff' };
      case 'consultation': return { icon: Stethoscope, color: '#14b8a6', bg: '#f0fdfa' };
      case 'prescription': return { icon: Pill, color: '#8b5cf6', bg: '#f5f3ff' };
      default: return { icon: FileText, color: '#64748b', bg: '#f1f5f9' };
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Medical Records" rightComponent={
        <TouchableOpacity style={styles.filterButton}>
            <Filter size={20} color="#0f172a" />
        </TouchableOpacity>
      } />
      <ScrollView 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#14b8a6" />}
      >
        
        <View style={styles.statsContainer}>
            <View style={styles.statBox}>
                <Text style={styles.statNumber}>{records.length}</Text>
                <Text style={styles.statLabel}>Total Records</Text>
            </View>
            <View style={styles.statBox}>
                <Text style={styles.statNumber}>0</Text>
                <Text style={styles.statLabel}>New This Month</Text>
            </View>
        </View>

        <Text style={styles.sectionTitle}>Document History</Text>
        
        {loading ? (
          <ActivityIndicator size="large" color="#14b8a6" style={{ marginTop: 40 }} />
        ) : records.length === 0 ? (
          <View style={styles.emptyState}>
            <FileText size={48} color="#94a3b8" />
            <Text style={styles.emptyText}>No medical records found</Text>
          </View>
        ) : (
          <View style={styles.listContainer}>
            {records.map((record) => {
              const { icon: IconComponent, color, bg } = getIconData(record.type);
              return (
                <TouchableOpacity key={record.id || Math.random().toString()} style={styles.recordCard} activeOpacity={0.8}>
                  <View style={styles.cardHeader}>
                      <View style={styles.headerLeft}>
                          <View style={[styles.iconWrap, { backgroundColor: bg }]}>
                              <IconComponent size={20} color={color} />
                          </View>
                          <View>
                              <Text style={styles.recordType}>{record.type || 'Document'}</Text>
                              <Text style={styles.recordDate}>{record.date || 'Unknown Date'}</Text>
                          </View>
                      </View>
                      <TouchableOpacity style={styles.downloadBtn}>
                          <Download size={18} color="#64748b" />
                      </TouchableOpacity>
                  </View>
                  
                  <View style={styles.divider} />
                  
                  <View style={styles.cardBody}>
                      <Text style={styles.recordTitle}>{record.title || 'Untitled Document'}</Text>
                      <Text style={styles.recordDoctor}>Issued by: {record.doctor || 'Unknown'}</Text>
                  </View>
                  
                  <View style={styles.cardFooter}>
                      <Text style={styles.viewDocText}>View Document</Text>
                      <ChevronRight size={16} color="#14b8a6" />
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
  
  filterButton: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: '#f1f5f9',
    alignItems: 'center', justifyContent: 'center',
  },

  statsContainer: { flexDirection: 'row', gap: 16 },
  statBox: {
    flex: 1, backgroundColor: '#ffffff', borderRadius: 20, padding: 20,
    borderWidth: 1, borderColor: '#e2e8f0', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.03, shadowRadius: 10, elevation: 2,
  },
  statNumber: { fontSize: 32, fontWeight: '800', color: '#14b8a6', marginBottom: 4 },
  statLabel: { fontSize: 13, fontWeight: '600', color: '#64748b' },

  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a', marginBottom: -8 },
  listContainer: { gap: 16 },
  
  emptyState: { alignItems: 'center', marginTop: 40, opacity: 0.6 },
  emptyText: { marginTop: 16, fontSize: 16, fontWeight: '500', color: '#64748b' },

  recordCard: {
    backgroundColor: '#ffffff', borderRadius: 24, padding: 16,
    borderWidth: 1, borderColor: '#e2e8f0',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.03, shadowRadius: 12, elevation: 2,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconWrap: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  recordType: { fontSize: 13, fontWeight: '700', color: '#0f172a', textTransform: 'uppercase', letterSpacing: 0.5 },
  recordDate: { fontSize: 12, fontWeight: '500', color: '#64748b', marginTop: 2 },
  downloadBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#f1f5f9', alignItems: 'center', justifyContent: 'center' },
  
  divider: { height: 1, backgroundColor: '#f1f5f9', marginBottom: 16 },
  
  cardBody: { marginBottom: 16 },
  recordTitle: { fontSize: 16, fontWeight: '700', color: '#0f172a', marginBottom: 4 },
  recordDoctor: { fontSize: 13, fontWeight: '500', color: '#64748b' },
  
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#f0fdfa', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12 },
  viewDocText: { fontSize: 13, fontWeight: '700', color: '#14b8a6' },
});
