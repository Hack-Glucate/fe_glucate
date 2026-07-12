import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    ActivityIndicator,
    Image,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
    Activity,
    ArrowRight,
    Eye,
    EyeOff,
    Lock,
    Mail,
    User,
    AlertCircle,
    CheckCircle2,
    Phone,
} from 'lucide-react-native';
import { register } from '../services/auth';

export default function RegisterScreen({ navigation }) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const insets = useSafeAreaInsets();

    const handleRegister = async () => {
        if (!name.trim() || !email.trim() || !phone.trim() || !password || !confirmPassword) {
            setError('Please fill in all fields.');
            return;
        }
        if (password.length < 6) {
            setError('Password must be at least 6 characters.');
            return;
        }
        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setError('');
        setLoading(true);
        try {
            await register(name.trim(), email.trim(), phone.trim(), password);
            navigation.replace('MainTabs');
        } catch (e) {
            setError(e.message ?? 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
            <StatusBar style="dark" />

            <KeyboardAvoidingView
                style={styles.keyboardView}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <View style={styles.bgAccentTop} />
                <View style={styles.bgAccentBottom} />

                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Brand */}
                    <View style={styles.header}>
                        <Image
                            source={require('../../assets/images/logo-horizontal.png')}
                            style={{ width: 156, height: 44}}
                            resizeMode="contain"
                        />
                        <Text style={[styles.brandSubtitle, { marginTop: 6, marginLeft: 0 }]}>Personal diabetes companion</Text>
                    </View>

                    {/* Hero */}
                    <View style={styles.heroCopy}>
                        <Text style={styles.heroTitle}>Create your account</Text>
                        <Text style={styles.heroSubtitle}>
                            Start tracking your blood sugar and nutrition in just a few seconds.
                        </Text>
                    </View>

                    {/* Form Card */}
                    <View style={styles.formCard}>
                        <Text style={styles.formTitle}>Get started</Text>
                        <Text style={styles.formSubtitle}>Fill in your details to create a free account.</Text>

                        {/* Name */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Full name</Text>
                            <View style={styles.inputWrapper}>
                                <User size={18} color="#94a3b8" style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Your full name"
                                    placeholderTextColor="#94a3b8"
                                    autoCapitalize="words"
                                    autoCorrect={false}
                                    value={name}
                                    onChangeText={setName}
                                    editable={!loading}
                                />
                            </View>
                        </View>

                        {/* Email */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Email address</Text>
                            <View style={styles.inputWrapper}>
                                <Mail size={18} color="#94a3b8" style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="you@example.com"
                                    placeholderTextColor="#94a3b8"
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    value={email}
                                    onChangeText={setEmail}
                                    editable={!loading}
                                />
                            </View>
                        </View>

                        {/* Phone */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Phone number</Text>
                            <View style={styles.inputWrapper}>
                                <Phone size={18} color="#94a3b8" style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Your phone number"
                                    placeholderTextColor="#94a3b8"
                                    keyboardType="phone-pad"
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    value={phone}
                                    onChangeText={setPhone}
                                    editable={!loading}
                                />
                            </View>
                        </View>

                        {/* Password */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Password</Text>
                            <View style={styles.inputWrapper}>
                                <Lock size={18} color="#94a3b8" style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Min. 6 characters"
                                    placeholderTextColor="#94a3b8"
                                    secureTextEntry={!showPassword}
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    value={password}
                                    onChangeText={setPassword}
                                    editable={!loading}
                                />
                                <TouchableOpacity
                                    onPress={() => setShowPassword(p => !p)}
                                    style={styles.visibilityButton}
                                    activeOpacity={0.75}
                                >
                                    {showPassword
                                        ? <EyeOff size={18} color="#64748b" />
                                        : <Eye size={18} color="#64748b" />}
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Confirm Password */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Confirm password</Text>
                            <View style={styles.inputWrapper}>
                                <Lock size={18} color="#94a3b8" style={styles.inputIcon} />
                                <TextInput
                                    style={[
                                        styles.input,
                                        confirmPassword.length > 0 && password !== confirmPassword && styles.inputError,
                                        confirmPassword.length > 0 && password === confirmPassword && styles.inputSuccess,
                                    ]}
                                    placeholder="Re-enter your password"
                                    placeholderTextColor="#94a3b8"
                                    secureTextEntry={!showConfirm}
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                    editable={!loading}
                                    returnKeyType="done"
                                    onSubmitEditing={handleRegister}
                                />
                                <TouchableOpacity
                                    onPress={() => setShowConfirm(p => !p)}
                                    style={styles.visibilityButton}
                                    activeOpacity={0.75}
                                >
                                    {showConfirm
                                        ? <EyeOff size={18} color="#64748b" />
                                        : <Eye size={18} color="#64748b" />}
                                </TouchableOpacity>
                                {/* Match indicator */}
                                {confirmPassword.length > 0 && password === confirmPassword && (
                                    <CheckCircle2 size={16} color="#14b8a6" style={styles.matchIcon} />
                                )}
                            </View>
                        </View>

                        {/* Error Banner */}
                        {!!error && (
                            <View style={styles.errorBanner}>
                                <AlertCircle size={15} color="#ef4444" />
                                <Text style={styles.errorText}>{error}</Text>
                            </View>
                        )}

                        {/* Submit */}
                        <TouchableOpacity
                            style={[styles.primaryButton, loading && { opacity: 0.75 }]}
                            onPress={handleRegister}
                            activeOpacity={0.9}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator size="small" color="#ffffff" />
                            ) : (
                                <>
                                    <Text style={styles.primaryButtonText}>Create account</Text>
                                    <ArrowRight size={20} color="#ffffff" />
                                </>
                            )}
                        </TouchableOpacity>

                        {/* Login link */}
                        <View style={styles.loginRow}>
                            <Text style={styles.loginNote}>Already have an account?</Text>
                            <TouchableOpacity
                                onPress={() => navigation.navigate('Login')}
                                activeOpacity={0.8}
                            >
                                <Text style={styles.loginLink}> Sign in</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8fafc' },
    keyboardView: { flex: 1, position: 'relative' },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 24,
        paddingTop: 12,
        paddingBottom: 36,
    },
    bgAccentTop: {
        position: 'absolute',
        top: -110, right: -110,
        width: 220, height: 220,
        borderRadius: 110,
        backgroundColor: '#ccfbf1',
        opacity: 0.42,
    },
    bgAccentBottom: {
        position: 'absolute',
        bottom: -90, left: -100,
        width: 200, height: 200,
        borderRadius: 100,
        backgroundColor: '#e0f2fe',
        opacity: 0.28,
    },

    // Brand
    header: { alignItems: 'flex-start', marginBottom: 20, marginTop: 8 },
    brandSubtitle: { fontSize: 14, fontWeight: '600', color: '#64748b' },

    // Hero
    heroCopy: { marginBottom: 20 },
    heroTitle: { fontSize: 26, fontWeight: '800', color: '#0f172a', lineHeight: 34, letterSpacing: -0.4 },
    heroSubtitle: { marginTop: 10, fontSize: 15, lineHeight: 24, color: '#64748b', fontWeight: '500' },

    // Form card
    formCard: {
        backgroundColor: 'rgba(255,255,255,0.98)',
        borderRadius: 32, borderWidth: 1, borderColor: '#e6edf5',
        padding: 22,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.05, shadowRadius: 24, elevation: 4,
    },
    formTitle: { fontSize: 22, fontWeight: '800', color: '#0f172a', letterSpacing: -0.2 },
    formSubtitle: { marginTop: 6, fontSize: 14, lineHeight: 21, color: '#64748b', fontWeight: '500', marginBottom: 18 },

    // Inputs
    inputGroup: { marginBottom: 16 },
    label: { fontSize: 13, fontWeight: '700', color: '#0f172a', marginBottom: 8 },
    inputWrapper: { position: 'relative', justifyContent: 'center' },
    inputIcon: { position: 'absolute', left: 16, zIndex: 1 },
    input: {
        backgroundColor: '#fbfdff',
        borderWidth: 1, borderColor: '#e5ebf3',
        borderRadius: 18,
        paddingVertical: 15, paddingLeft: 44, paddingRight: 48,
        fontSize: 15, color: '#0f172a', fontWeight: '500',
    },
    inputError: { borderColor: '#fca5a5', backgroundColor: '#fff5f5' },
    inputSuccess: { borderColor: '#99f6e4' },
    visibilityButton: {
        position: 'absolute', right: 14,
        height: 40, width: 28,
        alignItems: 'center', justifyContent: 'center',
    },
    matchIcon: { position: 'absolute', right: 42 },

    // Error
    errorBanner: {
        flexDirection: 'row', alignItems: 'center', gap: 8,
        backgroundColor: '#fef2f2', borderWidth: 1, borderColor: '#fecaca',
        borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 12,
    },
    errorText: { flex: 1, fontSize: 13, fontWeight: '600', color: '#ef4444', lineHeight: 18 },

    // Buttons
    primaryButton: {
        marginTop: 4,
        backgroundColor: '#14b8a6', paddingVertical: 16, borderRadius: 20,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingHorizontal: 18,
        shadowColor: '#14b8a6',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.18, shadowRadius: 16, elevation: 4,
    },
    primaryButtonText: { color: '#ffffff', fontSize: 16, fontWeight: '800', letterSpacing: 0.1 },

    // Login link
    loginRow: {
        flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
        marginTop: 18,
    },
    loginNote: { fontSize: 14, fontWeight: '500', color: '#64748b' },
    loginLink: { fontSize: 14, fontWeight: '800', color: '#14b8a6' },
});
