import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Utensils, Droplet, Flame, ArrowLeft, TrendingUp } from 'lucide-react-native';

export default function DetailsScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft size={24} color="#0f172a" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nutrition Details</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Insight Card */}
        <View style={[styles.card, { backgroundColor: '#ccfbf1', borderColor: '#ccfbf1' }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <TrendingUp size={24} color="#14b8a6" />
            <Text style={{ fontSize: 18, fontWeight: '700', color: '#0f172a' }}>Great Job Today!</Text>
          </View>
          <Text style={{ fontSize: 14, color: '#0f172a', lineHeight: 20 }}>
            You've kept your sugar intake well below the daily limit. Keep hydrating to maintain your momentum.
          </Text>
        </View>

        {/* Stats Row */}
        <Text style={styles.sectionTitle}>Daily Overview</Text>
        <View style={styles.statsRow}>
          <View style={[styles.card, styles.statCard]}>
            <Flame size={28} color="#ef4444" style={styles.statIcon} />
            <Text style={styles.statValue}>1,850</Text>
            <Text style={styles.statLabel}>kcal consumed</Text>
          </View>
          <View style={[styles.card, styles.statCard]}>
            <Droplet size={28} color="#3b82f6" style={styles.statIcon} />
            <Text style={styles.statValue}>1.2</Text>
            <Text style={styles.statLabel}>Liters of water</Text>
          </View>
        </View>

        {/* Recent Meals Section */}
        <View style={[styles.sectionHeader, { marginTop: 12 }]}>
          <Text style={styles.sectionTitle}>All Meals Today</Text>
        </View>

        <View style={styles.mealsContainer}>
          <View style={[styles.card, styles.mealCard]}>
            <View style={styles.mealLeft}>
              <View style={styles.iconCircle}>
                <Utensils size={20} color="#14b8a6" />
              </View>
              <View>
                <Text style={styles.mealName}>Avocado Toast</Text>
                <Text style={styles.mealTime}>Breakfast • 8:30 AM</Text>
              </View>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.mealSugar}>4g sugar</Text>
              <Text style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>320 kcal</Text>
            </View>
          </View>
          
          <View style={[styles.card, styles.mealCard]}>
            <View style={styles.mealLeft}>
              <View style={styles.iconCircle}>
                <Utensils size={20} color="#14b8a6" />
              </View>
              <View>
                <Text style={styles.mealName}>Matcha Latte</Text>
                <Text style={styles.mealTime}>Snack • 11:00 AM</Text>
              </View>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.mealSugarWarning}>12g sugar</Text>
              <Text style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>180 kcal</Text>
            </View>
          </View>
          
          <View style={[styles.card, styles.mealCard]}>
            <View style={styles.mealLeft}>
              <View style={styles.iconCircle}>
                <Utensils size={20} color="#14b8a6" />
              </View>
              <View>
                <Text style={styles.mealName}>Grilled Chicken Salad</Text>
                <Text style={styles.mealTime}>Lunch • 1:30 PM</Text>
              </View>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.mealSugar}>2g sugar</Text>
              <Text style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>450 kcal</Text>
            </View>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 24, 
    paddingVertical: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9'
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a' },
  scrollContent: { padding: 24, gap: 24, paddingBottom: 40 },
  card: { backgroundColor: '#ffffff', borderRadius: 24, padding: 24, borderWidth: 1, borderColor: '#e2e8f0', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.03, shadowRadius: 20, elevation: 2 },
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
});
