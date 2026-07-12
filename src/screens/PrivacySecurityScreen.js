import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Header from '../components/Header';

export default function PrivacySecurityScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Header title="Privacy & Security" onBack={() => navigation.goBack()} />
      <View style={styles.content}>
        <Text style={styles.text}>This feature is coming soon!</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  text: { fontSize: 16, color: '#64748b' }
});
