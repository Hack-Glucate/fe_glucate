import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { getSugarLimit, setSugarLimit as saveSugarLimit } from '../services/storage';

import { fetchUserProfile } from '../services/auth';
import { ArrowRight, Bell, Sparkles } from 'lucide-react-native';
import Svg, { Circle } from 'react-native-svg';
import { aiApi } from '../services/aiApi';
import { getDailySummary, getLogs } from '../services/logs';

export default function DashboardScreen({ navigation }) {
  const [sugarLimit, setSugarLimit] = useState(50);
  const [userName, setUserName] = useState('');
  const [dailySummary, setDailySummary] = useState(null);
  const [weeklyChart, setWeeklyChart] = useState([
    { day: 'Mon', value: 0 }, { day: 'Tue', value: 0 }, { day: 'Wed', value: 0 },
    { day: 'Thu', value: 0 }, { day: 'Fri', value: 0 }, { day: 'Sat', value: 0 }, { day: 'Sun', value: 0 }
  ]);
  const [weeklyTotal, setWeeklyTotal] = useState(0);
  const [debugLogsError, setDebugLogsError] = useState('');
  const [debugLogsData, setDebugLogsData] = useState('');

  useFocusEffect(
    React.useCallback(() => {
      getSugarLimit().then(limit => setSugarLimit(limit || 50));
      
      const loadUser = async () => {
        try {
          const data = await fetchUserProfile();
          if (data?.user?.name) {
            setUserName(data.user.name);
          }
          if (data?.health_profile?.daily_sugar_target) {
            setSugarLimit(data.health_profile.daily_sugar_target);
            saveSugarLimit(data.health_profile.daily_sugar_target);
          }
        } catch (e) {
          console.warn('Failed to load user in Dashboard', e);
        }
      };


      const loadPredictionAndChart = async () => {
        try {
          const logs = await getLogs(50); // Get recent logs
          
          let weekData = [
            { day: 'Mon', value: 0 }, { day: 'Tue', value: 0 }, { day: 'Wed', value: 0 },
            { day: 'Thu', value: 0 }, { day: 'Fri', value: 0 }, { day: 'Sat', value: 0 }, { day: 'Sun', value: 0 }
          ];
          let totalWeek = 0;
          
          // The backend might return an array directly, or an object { logs: [...] }
          const logsArray = Array.isArray(logs) ? logs : (logs?.logs || logs?.data || []);

          if (logsArray.length > 0) {
            // Helper for case-insensitive key lookup
            const getVal = (obj, keys) => {
              const lowerKeys = keys.map(k => (k || '').toLowerCase());
              for (const key of Object.keys(obj)) {
                if (lowerKeys.includes((key || '').toLowerCase())) return obj[key];
              }
              return undefined;
            };

            // Process Weekly Chart
            const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
            logsArray.forEach(log => {
              const createdAt = getVal(log, ['createdat', 'created_at', 'date']);
              if (!createdAt) return;

              const d = new Date(createdAt);
              if (isNaN(d.getDay())) return; // skip invalid dates

              const dayStr = dayNames[d.getDay()];
              
              const sugar_per_100g = parseFloat(getVal(log, ['sugar_per_100g', 'sugar_g'])) || 0;
              const sugar_consumed_raw = getVal(log, ['sugar_consumed', 'sugar', 'total_sugar_g']);
              const portion = parseFloat(getVal(log, ['portion_grams', 'portion'])) || 100;
              
              const sugar = sugar_consumed_raw !== undefined && sugar_consumed_raw !== null 
                ? parseFloat(sugar_consumed_raw) 
                : (sugar_per_100g * (portion / 100));
              
              const target = weekData.find(wd => wd.day === dayStr);
              if (target) {
                target.value += sugar;
                totalWeek += sugar;
              }
            });
          }
          
          // Reorder weekData so today is at the end
          const todayIdx = new Date().getDay(); // 0 is Sun
          const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
          const sortedWeekData = [];
          
          let startIdx = (todayIdx + 1) % 7;
          for(let i=0; i<7; i++) {
            const dStr = dayNames[(startIdx + i) % 7];
            const dataPoint = weekData.find(w => w.day === dStr);
            if (dataPoint) {
                sortedWeekData.push({ day: dStr.charAt(0), value: dataPoint.value, isToday: i === 6 });
            }
          }
          
          
          setWeeklyChart(sortedWeekData);
          setWeeklyTotal(totalWeek);
          
          // Debugging in console instead of UI
          console.log('[DEBUG] Logs fetched successfully:', JSON.stringify(logsArray).substring(0, 200));
        } catch (e) {
          console.warn('Failed to fetch logs', e);
          console.log('[DEBUG] Error fetching logs:', e.message || String(e));
        }
      };

      const loadSummary = async () => {
        try {
          const summary = await getDailySummary();
          if (summary) {
            setDailySummary(summary);
            // Don't override from backend summary until backend properly saves it.
            // Just use the local storage value for now.
          }
        } catch (e) {
          console.warn('Failed to load daily summary', e);
        }
      };

      loadUser();
      loadPredictionAndChart();
      loadSummary();
    }, [])
  );

  const initials = userName
    ? userName.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
    : 'U';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greetingText}>Hello, {userName || 'User'}</Text>
            <Text style={styles.subGreetingText}>Your sugar analysis</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity onPress={() => navigation.navigate('Notifications')} style={styles.notificationButton}>
              <Bell size={24} color="#0f172a" />
              <View style={styles.notificationBadge} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('Profile')} style={styles.avatarCircle}>
              <Text style={styles.avatarInitials}>{initials}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Unified Analysis Card */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>Overview</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Details')}>
              <Text style={styles.viewDetailsText}>View Details</Text>
            </TouchableOpacity>
          </View>

          {/* Today's Progress (Linear) */}
          <View style={{ marginBottom: 24 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <Text style={{ fontSize: 15, fontWeight: '700', color: '#0f172a' }}>Today's Sugar</Text>
              <Text style={{ fontSize: 14, fontWeight: '600', color: '#64748b' }}>
                <Text style={{ color: dailySummary?.total_sugar_g > sugarLimit ? '#ef4444' : '#14b8a6', fontWeight: '700' }}>{dailySummary?.total_sugar_g ?? 0}g</Text> / {sugarLimit}g
              </Text>
            </View>
            <View style={{ height: 12, backgroundColor: '#f1f5f9', borderRadius: 6, overflow: 'hidden', marginBottom: 12 }}>
              <View style={{ height: '100%', backgroundColor: dailySummary?.total_sugar_g > sugarLimit ? '#ef4444' : '#14b8a6', borderRadius: 6, width: `${Math.min(((dailySummary?.total_sugar_g ?? 0) / sugarLimit) * 100, 100)}%` }} />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ fontSize: 13, fontWeight: '600', color: dailySummary?.total_sugar_g > sugarLimit ? '#ef4444' : '#14b8a6' }}>
                {dailySummary?.total_sugar_g > sugarLimit ? 'You exceeded your target.' : 'You are on track today!'}
              </Text>
            </View>
          </View>

          {/* Weekly Analysis */}
          <View>
            <Text style={{ fontSize: 15, fontWeight: '700', color: '#0f172a', marginBottom: 16 }}>This Week</Text>
            <View style={styles.chartContainer}>
              {weeklyChart.map((d, i) => (
                <View key={i} style={styles.barColumn}>
                  <View style={styles.barBackground}>
                    <View 
                      style={[
                        styles.barFill, 
                        { 
                          height: `${Math.min((d.value / sugarLimit) * 100, 100)}%`, 
                          backgroundColor: d.value > sugarLimit ? '#ef4444' : (d.isToday ? '#14b8a6' : '#ccfbf1') 
                        }
                      ]} 
                    />
                  </View>
                  <Text style={[styles.barLabel, d.isToday && styles.barLabelActive]}>{d.day}</Text>
                </View>
              ))}
            </View>

            <View style={styles.chartFooter}>
              <View>
                <Text style={styles.chartFooterValue}>{weeklyTotal.toFixed(1)}<Text style={styles.chartFooterUnit}>g</Text></Text>
                <Text style={styles.chartFooterLabel}>Total this week</Text>
              </View>
              <View style={styles.statusBadge}>
                <Text style={styles.statusTextWeekly}>{weeklyTotal > sugarLimit * 7 ? 'Warning' : 'On Track'}</Text>
              </View>
            </View>
          </View>
        </View>


        {/* Recommended Articles Section */}
        <View style={[styles.sectionHeader, { marginTop: 32 }]}>
          <Text style={styles.sectionTitle}>Health Insights</Text>
          <TouchableOpacity style={styles.ghostButton} onPress={() => navigation.navigate('HealthInsights')}>
            <Text style={styles.ghostButtonText}>See All</Text>
          </TouchableOpacity>
        </View>

        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          contentContainerStyle={styles.articlesScroll}
        >
          {/* Article 1 */}
          <TouchableOpacity style={styles.articleCard} activeOpacity={0.9} onPress={() => navigation.navigate('Article', { title: '5 Best Low-Sugar Fruits for Diabetics' })}>
            <Image 
              source={{ uri: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=300&auto=format&fit=crop' }} 
              style={styles.articleImage} 
            />
            <View style={styles.articleContent}>
              <View style={styles.articleBadge}>
                <Text style={styles.articleBadgeText}>Nutrition</Text>
              </View>
              <Text style={styles.articleTitle} numberOfLines={2}>5 Best Low-Sugar Fruits for Diabetics</Text>
              <Text style={styles.articleTime}>3 min read</Text>
            </View>
          </TouchableOpacity>

          {/* Article 2 */}
          <TouchableOpacity style={styles.articleCard} activeOpacity={0.9} onPress={() => navigation.navigate('Article', { title: 'How Daily Walks Lower Blood Sugar' })}>
            <Image 
              source={{ uri: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=300&auto=format&fit=crop' }} 
              style={styles.articleImage} 
            />
            <View style={styles.articleContent}>
              <View style={[styles.articleBadge, { backgroundColor: '#fef3c7' }]}>
                <Text style={[styles.articleBadgeText, { color: '#d97706' }]}>Lifestyle</Text>
              </View>
              <Text style={styles.articleTitle} numberOfLines={2}>How Daily Walks Lower Blood Sugar</Text>
              <Text style={styles.articleTime}>5 min read</Text>
            </View>
          </TouchableOpacity>

          {/* Article 3 */}
          <TouchableOpacity style={styles.articleCard} activeOpacity={0.9} onPress={() => navigation.navigate('Article', { title: 'Understanding the Glycemic Index' })}>
            <Image 
              source={{ uri: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=300&auto=format&fit=crop' }} 
              style={styles.articleImage} 
            />
            <View style={styles.articleContent}>
              <View style={[styles.articleBadge, { backgroundColor: '#e0e7ff' }]}>
                <Text style={[styles.articleBadgeText, { color: '#4f46e5' }]}>Diet</Text>
              </View>
              <Text style={styles.articleTitle} numberOfLines={2}>Understanding the Glycemic Index</Text>
              <Text style={styles.articleTime}>4 min read</Text>
            </View>
          </TouchableOpacity>
        </ScrollView>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scrollContent: { padding: 24, paddingBottom: 24 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  notificationButton: { position: 'relative', padding: 8, backgroundColor: '#f1f5f9', borderRadius: 20 },
  notificationBadge: { position: 'absolute', top: 6, right: 8, width: 10, height: 10, borderRadius: 5, backgroundColor: '#ef4444', borderWidth: 2, borderColor: '#f1f5f9' },
  greetingText: { fontSize: 24, fontWeight: '800', color: '#0f172a', letterSpacing: -0.4 },
  subGreetingText: { fontSize: 14, fontWeight: '600', color: '#64748b' },
  avatarCircle: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#14b8a6', alignItems: 'center', justifyContent: 'center' },
  avatarInitials: { fontSize: 16, fontWeight: '800', color: '#ffffff', letterSpacing: -0.5 },
  card: { backgroundColor: '#ffffff', borderRadius: 24, padding: 24, borderWidth: 1, borderColor: '#e2e8f0', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.03, shadowRadius: 20, elevation: 2 },
  centerCard: { alignItems: 'center', justifyContent: 'center' },
  progressContainer: { position: 'relative', width: 160, height: 160, marginBottom: 20 },
  progressTextContainer: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
  progressValue: { fontSize: 36, fontWeight: '700', color: '#14b8a6' },
  progressUnit: { fontSize: 16 },
  progressLabel: { fontSize: 12, fontWeight: '600', color: '#64748b' },
  statusText: { fontSize: 15, fontWeight: '600', color: '#0f172a' },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  cardTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a' },
  viewDetailsText: { fontSize: 13, fontWeight: '600', color: '#14b8a6' },
  toggleContainer: { flexDirection: 'row', backgroundColor: '#f1f5f9', borderRadius: 12, padding: 4, marginBottom: 24 },
  toggleButton: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 10 },
  toggleButtonActive: { backgroundColor: '#ffffff', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  toggleText: { fontSize: 13, fontWeight: '600', color: '#64748b' },
  toggleTextActive: { color: '#0f172a', fontWeight: '700' },
  chartContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 140, marginBottom: 20 },
  barColumn: { alignItems: 'center', gap: 8 },
  barBackground: { width: 32, height: 100, backgroundColor: '#f1f5f9', borderRadius: 16, justifyContent: 'flex-end', overflow: 'hidden' },
  barFill: { width: '100%', borderRadius: 16 },
  barLabel: { fontSize: 13, fontWeight: '600', color: '#94a3b8' },
  barLabelActive: { color: '#0f172a', fontWeight: '700' },
  chartFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 16, borderTopWidth: 1, borderTopColor: '#f1f5f9' },
  chartFooterValue: { fontSize: 24, fontWeight: '700', color: '#0f172a' },
  chartFooterUnit: { fontSize: 14, color: '#64748b' },
  chartFooterLabel: { fontSize: 12, fontWeight: '600', color: '#64748b' },
  statusBadge: { backgroundColor: '#ccfbf1', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  statusTextWeekly: { fontSize: 13, fontWeight: '700', color: '#14b8a6' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 16 },
  statCard: { flex: 1, padding: 16, alignItems: 'center' },
  statIcon: { marginBottom: 8 },
  statValue: { fontSize: 20, fontWeight: '700', color: '#0f172a' },
  statLabel: { fontSize: 12, fontWeight: '600', color: '#64748b' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a' },
  ghostButton: { paddingHorizontal: 8, paddingVertical: 4 },
  ghostButtonText: { fontSize: 13, fontWeight: '600', color: '#14b8a6' },

  // Articles Section
  articlesScroll: { gap: 16, paddingRight: 24 },
  articleCard: { width: 240, backgroundColor: '#ffffff', borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: '#e2e8f0' },
  articleImage: { width: '100%', height: 120, backgroundColor: '#f1f5f9' },
  articleContent: { padding: 16 },
  articleBadge: { alignSelf: 'flex-start', backgroundColor: '#ccfbf1', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginBottom: 8 },
  articleBadgeText: { fontSize: 11, fontWeight: '700', color: '#14b8a6', textTransform: 'uppercase' },
  articleTitle: { fontSize: 15, fontWeight: '700', color: '#0f172a', lineHeight: 22, marginBottom: 12 },
  articleTime: { fontSize: 12, fontWeight: '600', color: '#64748b' },

  mealsContainer: { gap: 12 },
  mealCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  mealLeft: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  iconCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#ccfbf1', alignItems: 'center', justifyContent: 'center' },
  mealName: { fontSize: 15, fontWeight: '700', color: '#0f172a' },
  mealTime: { fontSize: 12, fontWeight: '600', color: '#64748b' },
  mealSugar: { fontSize: 14, fontWeight: '700', color: '#14b8a6' },
  mealSugarWarning: { fontSize: 14, fontWeight: '700', color: '#ef4444' },
  primaryButton: { backgroundColor: '#14b8a6', padding: 16, borderRadius: 16, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 16 },
  primaryButtonText: { color: '#ffffff', fontSize: 16, fontWeight: '700' },

  // AI Card
  aiCard: { backgroundColor: '#f0fdfa', borderRadius: 24, padding: 20, marginTop: 24, borderWidth: 1, borderColor: '#ccfbf1' },
  aiHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  aiTitle: { fontSize: 16, fontWeight: '700', color: '#0d9488' },
  aiContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#ffffff', borderRadius: 16, padding: 16 },
  aiStat: { flex: 1, alignItems: 'center' },
  aiValue: { fontSize: 24, fontWeight: '800', color: '#0f172a' },
  aiUnit: { fontSize: 14, fontWeight: '600', color: '#64748b' },
  aiLabel: { fontSize: 12, fontWeight: '600', color: '#64748b', marginTop: 4 },
  aiDivider: { width: 1, height: '80%', backgroundColor: '#e2e8f0' },
  aiError: { fontSize: 14, color: '#64748b', textAlign: 'center', marginVertical: 10 },
});
