import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bell, Droplet, Utensils, Award, CheckCheck, Info } from 'lucide-react-native';
import Header from '../components/Header';
import { getNotifications, markNotificationAsRead } from '../services/notifications';

export default function NotificationsScreen({ navigation }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchNotifs = async () => {
    try {
      const data = await getNotifications();
      setNotifications(Array.isArray(data) ? data : []);
    } catch (err) {
      console.warn("Failed to fetch notifications:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNotifs();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchNotifs();
  }, []);

  const markAllAsRead = () => {
    // Optimistic UI update
    setNotifications(notifications.map(n => ({ ...n, read: true })));
    // Real implementation would call API for all unread
  };

  const markAsRead = async (id, isRead) => {
    if (isRead) return;
    
    // Optimistic UI
    setNotifications(notifications.map(n => (n.id === id ? { ...n, read: true } : n)));
    
    try {
      await markNotificationAsRead(id);
    } catch (e) {
      // Revert if failed
      setNotifications(notifications.map(n => (n.id === id ? { ...n, read: false } : n)));
    }
  };

  const getIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'reminder': return <Utensils size={20} color="#14b8a6" />;
      case 'alert': return <Droplet size={20} color="#3b82f6" />;
      case 'achievement': return <Award size={20} color="#d97706" />;
      default: return <Bell size={20} color="#64748b" />;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <Header
        title="Notifications"
        rightComponent={
          <TouchableOpacity onPress={markAllAsRead} style={{ padding: 4 }}>
            <CheckCheck size={22} color="#14b8a6" />
          </TouchableOpacity>
        }
      />

      <ScrollView 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#14b8a6" />}
      >
        {loading ? (
          <ActivityIndicator size="large" color="#14b8a6" style={{ marginTop: 40 }} />
        ) : notifications.length === 0 ? (
          <View style={styles.emptyState}>
            <Bell size={48} color="#94a3b8" />
            <Text style={styles.emptyText}>No new notifications</Text>
          </View>
        ) : (
          notifications.map((notif) => (
            <TouchableOpacity 
              key={notif.id || Math.random().toString()} 
              style={[styles.notificationCard, !notif.read && styles.unreadCard]}
              activeOpacity={0.8}
              onPress={() => markAsRead(notif.id, notif.read)}
            >
              <View style={[styles.iconCircle, !notif.read && styles.unreadIconCircle]}>
                {getIcon(notif.type)}
              </View>
              <View style={styles.content}>
                <View style={styles.titleRow}>
                  <Text style={[styles.title, !notif.read && styles.unreadTitle]}>{notif.title || 'Notification'}</Text>
                  <Text style={styles.time}>{notif.time || ''}</Text>
                </View>
                <Text style={styles.message}>{notif.message || ''}</Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  markReadText: { fontSize: 13, fontWeight: '600', color: '#14b8a6' },
  scrollContent: { padding: 24, gap: 16 },
  emptyState: { alignItems: 'center', marginTop: 60, opacity: 0.6 },
  emptyText: { marginTop: 16, fontSize: 16, fontWeight: '500', color: '#64748b' },
  notificationCard: {
    flexDirection: 'row',
    gap: 16,
    padding: 20,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  unreadCard: {
    backgroundColor: '#f0fdfa',
    borderColor: '#ccfbf1',
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center'
  },
  unreadIconCircle: {
    backgroundColor: '#ffffff',
    shadowColor: '#14b8a6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 2,
  },
  content: { flex: 1 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  title: { fontSize: 15, fontWeight: '600', color: '#475569' },
  unreadTitle: { fontWeight: '700', color: '#0f172a' },
  time: { fontSize: 12, fontWeight: '500', color: '#94a3b8' },
  message: { fontSize: 14, color: '#64748b', lineHeight: 20 },
});
