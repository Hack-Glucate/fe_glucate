import React from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, SafeAreaView, KeyboardAvoidingView, Platform } from 'react-native';
import { Activity, UserCircle2, ArrowRight } from 'lucide-react-native';

export default function LoginScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardView}>
        
        {/* Background Decorative Shapes */}
        <View style={styles.circleTopRight} />
        <View style={styles.circleBottomLeft} />

        <View style={styles.content}>
          {/* Logo and Branding */}
          <View style={styles.branding}>
            <View style={styles.logoCircle}>
              <Activity size={32} color="#ffffff" />
            </View>
            <Text style={styles.brandTitle}>Glucate</Text>
            <Text style={styles.brandSubtitle}>Your Personal Diabetes Companion</Text>
          </View>

          {/* Login Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Welcome Back</Text>
              <Text style={styles.cardSubtitle}>Sign in to sync your health data</Text>
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email Address</Text>
              <View style={styles.inputWrapper}>
                <UserCircle2 size={18} color="#94a3b8" style={styles.inputIcon} />
                <TextInput style={styles.input} placeholder="alex@example.com" placeholderTextColor="#94a3b8" keyboardType="email-address" autoCapitalize="none" />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>Password</Text>
                <TouchableOpacity><Text style={styles.forgotText}>Forgot?</Text></TouchableOpacity>
              </View>
              <View style={styles.inputWrapper}>
                <TextInput style={[styles.input, { paddingLeft: 16 }]} placeholder="••••••••" placeholderTextColor="#94a3b8" secureTextEntry />
              </View>
            </View>

            <TouchableOpacity style={styles.primaryButton} onPress={() => navigation.replace('MainTabs')}>
              <Text style={styles.primaryButtonText}>Sign In Securely</Text>
              <ArrowRight size={20} color="#ffffff" />
            </TouchableOpacity>

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>Don't have an account? </Text>
              <TouchableOpacity><Text style={styles.signupText}>Create one</Text></TouchableOpacity>
            </View>
          </View>
        </View>

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  keyboardView: { flex: 1, position: 'relative' },
  circleTopRight: { position: 'absolute', top: -100, right: -100, width: 300, height: 300, borderRadius: 150, backgroundColor: '#ccfbf1', opacity: 0.6 },
  circleBottomLeft: { position: 'absolute', bottom: -50, left: -100, width: 250, height: 250, borderRadius: 125, backgroundColor: '#e0f2fe', opacity: 0.5 },
  content: { flex: 1, justifyContent: 'center', padding: 24, zIndex: 1 },
  branding: { alignItems: 'center', marginBottom: 40 },
  logoCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#14b8a6', alignItems: 'center', justifyContent: 'center', elevation: 8, shadowColor: '#14b8a6', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16, marginBottom: 16 },
  brandTitle: { fontSize: 32, fontWeight: '800', color: '#0f172a', letterSpacing: -0.5 },
  brandSubtitle: { fontSize: 14, fontWeight: '600', color: '#64748b', marginTop: 4 },
  card: { backgroundColor: 'rgba(255, 255, 255, 0.95)', borderRadius: 24, padding: 24, borderWidth: 1, borderColor: '#e2e8f0', shadowColor: '#000', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.05, shadowRadius: 32, elevation: 4 },
  cardHeader: { alignItems: 'center', marginBottom: 24 },
  cardTitle: { fontSize: 20, fontWeight: '700', color: '#0f172a' },
  cardSubtitle: { fontSize: 13, color: '#64748b', marginTop: 4 },
  inputGroup: { marginBottom: 16 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  label: { fontSize: 13, fontWeight: '600', color: '#0f172a', marginBottom: 8 },
  forgotText: { fontSize: 12, fontWeight: '600', color: '#14b8a6' },
  inputWrapper: { position: 'relative', justifyContent: 'center' },
  inputIcon: { position: 'absolute', left: 16, zIndex: 1 },
  input: { backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12, paddingVertical: 14, paddingRight: 16, paddingLeft: 44, fontSize: 15, color: '#0f172a' },
  primaryButton: { backgroundColor: '#14b8a6', padding: 16, borderRadius: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 },
  primaryButtonText: { color: '#ffffff', fontSize: 16, fontWeight: '700' },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  footerText: { fontSize: 13, color: '#64748b', fontWeight: '500' },
  signupText: { fontSize: 13, color: '#14b8a6', fontWeight: '700' },
});
