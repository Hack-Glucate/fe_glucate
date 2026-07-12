import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { getSugarLimit, getToken } from '../services/storage';
import { fetchMe } from '../services/auth';
import api from '../services/api';
import { ArrowRight, Bell } from 'lucide-react-native';
import Svg, { Circle } from 'react-native-svg';

export default function DashboardScreen({ navigation }) {
  const [sugarLimit, setSugarLimit] = useState(50);
  const [userName, setUserName] = useState('');
  const [summary, setSummary] = useState(null);
  const articlesScrollRef = React.useRef(null);

  React.useEffect(() => {
    let currentIdx = 0;
    const totalItems = 4;
    const itemWidth = 256; // 240 (card width) + 16 (gap)
    
    const interval = setInterval(() => {
      currentIdx = (currentIdx + 1) % totalItems;
      articlesScrollRef.current?.scrollTo({ x: currentIdx * itemWidth, y: 0, animated: true });
    }, 3500);
    
    return () => clearInterval(interval);
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      getSugarLimit().then(limit => setSugarLimit(limit || 50));
      
      const loadUser = async () => {
        try {
          const token = await getToken();
          if (token) {
            const [userRes, summaryRes] = await Promise.all([
              fetchMe().catch(() => null),
              api.get('/logs/summary').catch(() => null)
            ]);
            
            if (userRes && userRes.user && userRes.user.name) {
              setUserName(userRes.user.name);
            }
            if (summaryRes && summaryRes.data) {
              setSummary(summaryRes.data);
            }
          }
        } catch (e) {
          console.warn('Failed to load dashboard data', e);
        }
      };
      loadUser();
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
                <Text style={{ color: summary?.sugar_percentage > 100 ? '#ef4444' : '#14b8a6', fontWeight: '700' }}>
                  {summary?.total_sugar_g ?? 0}g
                </Text> / {summary?.daily_sugar_target_g ?? sugarLimit}g
              </Text>
            </View>
            <View style={{ height: 12, backgroundColor: '#f1f5f9', borderRadius: 6, overflow: 'hidden', marginBottom: 12 }}>
              <View style={{ 
                height: '100%', 
                backgroundColor: summary?.sugar_percentage > 100 ? '#ef4444' : '#14b8a6', 
                borderRadius: 6, 
                width: `${Math.min(summary?.sugar_percentage ?? 0, 100)}%` 
              }} />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ fontSize: 13, fontWeight: '600', color: summary?.sugar_percentage > 100 ? '#ef4444' : '#14b8a6' }}>
                {summary?.sugar_percentage > 100 ? 'You exceeded your limit today.' : 'You are on track today!'}
              </Text>
            </View>
          </View>

          {/* Weekly Analysis */}
          <View>
            <Text style={{ fontSize: 15, fontWeight: '700', color: '#0f172a', marginBottom: 16 }}>This Week</Text>
            <View style={styles.chartContainer}>
              {[
                { day: 'M', value: 45 },
                { day: 'T', value: 30 },
                { day: 'W', value: 55, exceed: true }, 
                { day: 'T', value: 40 },
                { day: 'F', value: 32 }, 
                { day: 'S', value: 0 },
                { day: 'S', value: 0 },
              ].map((d, i) => (
                <View key={i} style={styles.barColumn}>
                  <View style={styles.barBackground}>
                    <View 
                      style={[
                        styles.barFill, 
                        { 
                          height: `${Math.min((d.value / sugarLimit) * 100, 100)}%`, 
                          backgroundColor: d.exceed ? '#ef4444' : (i === 4 ? '#14b8a6' : '#ccfbf1') 
                        }
                      ]} 
                    />
                  </View>
                  <Text style={[styles.barLabel, i === 4 && styles.barLabelActive]}>{d.day}</Text>
                </View>
              ))}
            </View>

            <View style={styles.chartFooter}>
              <View>
                <Text style={styles.chartFooterValue}>202<Text style={styles.chartFooterUnit}>g</Text></Text>
                <Text style={styles.chartFooterLabel}>Total this week</Text>
              </View>
              <View style={styles.statusBadge}>
                <Text style={styles.statusTextWeekly}>On Track</Text>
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
          ref={articlesScrollRef}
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

          {/* Article 4 */}
          <TouchableOpacity style={styles.articleCard} activeOpacity={0.9} onPress={() => navigation.navigate('Article', { title: 'The Role of Sleep in Managing Diabetes' })}>
            <Image 
              source={{ uri: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?q=80&w=300&auto=format&fit=crop' }} 
              style={styles.articleImage} 
            />
            <View style={styles.articleContent}>
              <View style={[styles.articleBadge, { backgroundColor: '#fce7f3' }]}>
                <Text style={[styles.articleBadgeText, { color: '#db2777' }]}>Wellness</Text>
              </View>
              <Text style={styles.articleTitle} numberOfLines={2}>The Role of Sleep in Managing Diabetes</Text>
              <Text style={styles.articleTime}>6 min read</Text>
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
});
