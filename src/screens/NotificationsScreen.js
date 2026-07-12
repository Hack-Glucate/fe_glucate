import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bell, Droplet, Utensils, Award, CheckCheck } from 'lucide-react-native';
import Header from '../components/Header';

export default function NotificationsScreen({ navigation }) {
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: 'reminder',
      title: 'Time to log your lunch!',
      message: 'Keep your streak alive. What did you eat today?',
      time: '10 mins ago',
      read: false,
      icon: <Utensils size={20} color="#14b8a6" />
    },
    {
      id: 2,
      type: 'alert',
      title: 'Hydration Check',
      message: 'You have only drank 1.2L today. Try to drink another glass of water soon.',
      time: '2 hours ago',
      read: false,
      icon: <Droplet size={20} color="#3b82f6" />
    },
    {
      id: 3,
      type: 'achievement',
      title: 'Sugar Goal Met!',
      message: 'Great job! You stayed under your 50g sugar limit yesterday.',
      time: 'Yesterday',
      read: true,
      icon: <Award size={20} color="#d97706" />
    }
  ]);

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const markAsRead = (id) => {
    setNotifications(notifications.map(n => (n.id === id ? { ...n, read: true } : n)));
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

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {notifications.map((notif) => (
          <TouchableOpacity 
            key={notif.id} 
            style={[styles.notificationCard, !notif.read && styles.unreadCard]}
            activeOpacity={0.8}
            onPress={() => markAsRead(notif.id)}
          >
            <View style={[styles.iconCircle, !notif.read && styles.unreadIconCircle]}>
              {notif.icon}
            </View>
            <View style={styles.content}>
              <View style={styles.titleRow}>
                <Text style={[styles.title, !notif.read && styles.unreadTitle]}>{notif.title}</Text>
                <Text style={styles.time}>{notif.time}</Text>
              </View>
              <Text style={styles.message}>{notif.message}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  markReadText: { fontSize: 13, fontWeight: '600', color: '#14b8a6' },
  scrollContent: { padding: 24, gap: 16 },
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
