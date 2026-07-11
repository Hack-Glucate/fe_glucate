import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Camera, X } from 'lucide-react-native';

export default function ScanScreen() {
  return (
    <SafeAreaView style={styles.container}>
      
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeButton}>
          <X size={24} color="#64748b" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Scan Product</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.viewfinder}>
          <Camera size={48} color="#94a3b8" opacity={0.5} />
          
          {/* Mock Scanning Frame */}
          <View style={styles.scanFrame} />
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Align Barcode</Text>
          <Text style={styles.infoDesc}>Scanning automatically detects nutritional information for your log.</Text>
        </View>
        
        <View style={{ flex: 1 }} />

        <TouchableOpacity style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>Enter Manually</Text>
        </TouchableOpacity>
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, paddingVertical: 16 },
  closeButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#e2e8f0' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a' },
  content: { flex: 1, padding: 24, alignItems: 'center' },
  viewfinder: { width: '100%', height: 400, backgroundColor: '#e2e8f0', borderRadius: 24, alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' },
  scanFrame: { position: 'absolute', width: '80%', height: '40%', borderWidth: 2, borderColor: '#14b8a6', borderRadius: 16 },
  infoCard: { backgroundColor: '#ffffff', width: '100%', padding: 24, borderRadius: 24, marginTop: 24, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.02, shadowRadius: 16, elevation: 2 },
  infoTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a', marginBottom: 8 },
  infoDesc: { fontSize: 14, color: '#64748b', textAlign: 'center', lineHeight: 22 },
  secondaryButton: { width: '100%', padding: 16, borderRadius: 16, backgroundColor: '#f1f5f9', alignItems: 'center', justifyContent: 'center' },
  secondaryButtonText: { fontSize: 16, fontWeight: '700', color: '#475569' },
});
