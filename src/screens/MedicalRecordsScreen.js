import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FileText, Download, Filter, Stethoscope, Pill, FlaskConical, ChevronRight } from 'lucide-react-native';
import Header from '../components/Header';
import api from '../services/api';

export default function MedicalRecordsScreen({ navigation }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchConsultations();
  }, []);

  const fetchConsultations = async () => {
    try {
      setLoading(true);
      const res = await api.get('/consultations/me');
      if (res && res.data) {
        const fetched = res.data.map(c => ({
          id: String(c.id),
          title: c.symptoms ? `Consultation: ${c.symptoms}` : 'Medical Consultation',
          date: new Date(c.scheduled_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          doctor: `Doctor ID: ${c.doctor_id}`,
          type: 'Consultation',
          icon: Stethoscope,
          color: '#14b8a6',
          bg: '#f0fdfa',
          status: c.status
        }));
        setRecords(fetched);
      }
    } catch (e) {
      console.warn('Failed to load consultations', e);
    } finally {
      setLoading(false);
    }
  };
  return (
    <SafeAreaView style={styles.container}>
      <Header title="Medical Records" rightComponent={
        <TouchableOpacity style={styles.filterButton}>
            <Filter size={20} color="#0f172a" />
        </TouchableOpacity>
      } />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <View style={styles.statsContainer}>
            <View style={styles.statBox}>
                <Text style={styles.statNumber}>{records.length}</Text>
                <Text style={styles.statLabel}>Total Records</Text>
            </View>
            <View style={styles.statBox}>
                <Text style={styles.statNumber}>{records.filter(r => r.status === 'scheduled').length}</Text>
                <Text style={styles.statLabel}>Scheduled</Text>
            </View>
        </View>

        <Text style={styles.sectionTitle}>Document History</Text>
        
        {loading ? (
            <ActivityIndicator size="large" color="#14b8a6" style={{ marginTop: 20 }} />
        ) : (
          <View style={styles.listContainer}>
            {records.length === 0 && (
                <Text style={{ textAlign: 'center', color: '#94a3b8' }}>No consultations found.</Text>
            )}
            {records.map((record) => {
            const IconComponent = record.icon;
            return (
              <TouchableOpacity key={record.id} style={styles.recordCard} activeOpacity={0.8}>
                <View style={styles.cardHeader}>
                    <View style={styles.headerLeft}>
                        <View style={[styles.iconWrap, { backgroundColor: record.bg }]}>
                            <IconComponent size={20} color={record.color} />
                        </View>
                        <View>
                            <Text style={styles.recordType}>{record.type}</Text>
                            <Text style={styles.recordDate}>{record.date}</Text>
                        </View>
                    </View>
                    <TouchableOpacity style={styles.downloadBtn}>
                        <Download size={18} color="#64748b" />
                    </TouchableOpacity>
                </View>
                
                <View style={styles.divider} />
                
                <View style={styles.cardBody}>
                    <Text style={styles.recordTitle}>{record.title}</Text>
                    <Text style={styles.recordDoctor}>Issued by: {record.doctor}</Text>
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
