import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    Alert,
    ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    Star,
    Clock,
    Calendar,
    CheckCircle2,
    Wifi,
    Users,
    Briefcase,
    CheckCheck,
    CalendarX2
} from 'lucide-react-native';
import Header from '../components/Header';
import { bookConsultation } from '../services/consultation';
import { getDoctorSchedule } from '../services/doctor';

export default function DoctorDetailScreen({ route, navigation }) {
    const { doctor } = route.params;
    const [selectedDate, setSelectedDate] = useState(null);
    const [selectedTime, setSelectedTime] = useState(null);
    
    const [schedule, setSchedule] = useState({ dates: [], timeSlots: [] });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSchedule = async () => {
            try {
                const data = await getDoctorSchedule(doctor.id);
                setSchedule({
                    dates: data.dates || [],
                    timeSlots: data.timeSlots || []
                });
            } catch (err) {
                console.warn("Failed to fetch doctor schedule", err);
            } finally {
                setLoading(false);
            }
        };
        fetchSchedule();
    }, [doctor.id]);

    const handleBook = async () => {
        if (!selectedDate || !selectedTime) {
            Alert.alert('Select schedule', 'Please choose a date and time before booking.');
            return;
        }
        try {
            const res = await bookConsultation({
                doctor_id: doctor.id,
                schedule_time: `2026-07-${selectedDate.day.padStart(2, '0')}T${selectedTime.time}:00Z`,
                complaint: "General checkup",
            });
            Alert.alert(
                'Booking Initiated',
                `Consultation created with ID: ${res.consultation?.id || res.id || res.consultation_id}.\nPlease proceed to payment (Simulated).`,
                [{ text: 'Done', onPress: () => navigation.goBack() }]
            );
        } catch (e) {
            Alert.alert('Error', e.message);
        }
    };

    const isReady = selectedDate && selectedTime;

    return (
        <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>

            {/* Top bar */}
            <Header title="Doctor Profile" />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >

                {/* Hero Profile Card */}
                <View style={styles.heroCard}>
                    {/* Teal accent blob */}
                    <View style={styles.heroBlob} />

                    <View style={styles.heroTop}>
                        <View style={styles.avatarRing}>
                            <Image source={{ uri: doctor.avatar }} style={styles.avatar} />
                        </View>
                        <View style={styles.heroInfo}>
                            <Text style={styles.heroName}>{doctor.name}</Text>
                            <Text style={styles.heroSpecialty}>{doctor.specialty}</Text>
                            <View style={styles.ratingRow}>
                                <Star size={13} color="#f59e0b" fill="#f59e0b" />
                                <Text style={styles.ratingVal}>{doctor.rating}</Text>
                                <Text style={styles.ratingCount}>({doctor.reviews} reviews)</Text>
                            </View>
                        </View>
                    </View>

                    {/* Stat chips */}
                    <View style={styles.statRow}>
                        <View style={styles.statChip}>
                            <Briefcase size={14} color="#14b8a6" />
                            <Text style={styles.statChipValue}>{doctor.experience}</Text>
                            <Text style={styles.statChipLabel}>Experience</Text>
                        </View>
                        <View style={styles.statSep} />
                        <View style={styles.statChip}>
                            <Users size={14} color="#14b8a6" />
                            <Text style={styles.statChipValue}>{doctor.patients}</Text>
                            <Text style={styles.statChipLabel}>Patients</Text>
                        </View>
                        <View style={styles.statSep} />
                        <View style={styles.statChip}>
                            <Wifi size={14} color="#14b8a6" />
                            <Text style={styles.statChipValue}>{doctor.duration}</Text>
                            <Text style={styles.statChipLabel}>Per session</Text>
                        </View>
                    </View>
                </View>

                {/* About */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>About</Text>
                    <Text style={styles.aboutText}>{doctor.about}</Text>
                </View>

                {/* Schedule Loading State */}
                {loading ? (
                    <View style={{ padding: 40, alignItems: 'center' }}>
                        <ActivityIndicator size="large" color="#14b8a6" />
                        <Text style={{ marginTop: 12, color: '#64748b' }}>Loading doctor's schedule...</Text>
                    </View>
                ) : schedule.dates.length === 0 ? (
                    <View style={{ padding: 40, alignItems: 'center', opacity: 0.5 }}>
                        <CalendarX2 size={48} color="#94a3b8" />
                        <Text style={{ marginTop: 12, color: '#64748b', textAlign: 'center' }}>No available schedules right now.</Text>
                    </View>
                ) : (
                    <>
                        {/* Select Date */}
                        <View style={styles.section}>
                            <View style={styles.sectionHeader}>
                                <Calendar size={16} color="#0f172a" />
                                <Text style={styles.sectionTitle}>Select Date</Text>
                            </View>
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={styles.dateScroll}
                            >
                                {schedule.dates.map(d => {
                                    const active = selectedDate?.day === d.day;
                                    return (
                                        <TouchableOpacity
                                            key={d.day}
                                            onPress={() => setSelectedDate(d)}
                                            activeOpacity={0.8}
                                            style={[styles.dateChip, active && styles.dateChipActive]}
                                        >
                                            <Text style={[styles.dateLabel, active && styles.dateLabelActive]}>{d.label}</Text>
                                            <Text style={[styles.dateDay, active && styles.dateDayActive]}>{d.day}</Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </ScrollView>
                        </View>

                        {/* Select Time */}
                        <View style={styles.section}>
                            <View style={styles.sectionHeader}>
                                <Clock size={16} color="#0f172a" />
                                <Text style={styles.sectionTitle}>Select Time</Text>
                            </View>
                            <View style={styles.timeGrid}>
                                {schedule.timeSlots.map(slot => {
                                    const active = selectedTime?.time === slot.time;
                                    return (
                                        <TouchableOpacity
                                            key={slot.time}
                                            onPress={() => setSelectedTime(slot)}
                                            activeOpacity={0.8}
                                            style={[styles.timeChip, active && styles.timeChipActive]}
                                        >
                                            <Text style={[styles.timeText, active && styles.timeTextActive]}>{slot.time}</Text>
                                            <Text style={[styles.timePeriod, active && styles.timePeriodActive]}>{slot.period}</Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </View>
                    </>
                )}

                {/* Booking summary */}
                {isReady && (
                    <View style={styles.summaryCard}>
                        <CheckCheck size={18} color="#14b8a6" />
                        <View style={{ flex: 1 }}>
                            <Text style={styles.summaryTitle}>Your appointment</Text>
                            <Text style={styles.summaryDetail}>
                                {selectedDate.label} {selectedDate.day} July · {selectedTime.time} · {doctor.duration}
                            </Text>
                        </View>
                    </View>
                )}

                {/* Spacer for bottom bar */}
                <View style={{ height: 120 }} />
            </ScrollView>

            {/* Bottom CTA */}
            <View style={styles.bottomBar}>
                <View style={styles.feeRow}>
                    <View>
                        <Text style={styles.feeLabel}>Consultation fee</Text>
                        <Text style={styles.feeValue}>{doctor.price} / session</Text>
                    </View>
                    {isReady && (
                        <View style={styles.readyBadge}>
                            <CheckCircle2 size={13} color="#14b8a6" />
                            <Text style={styles.readyText}>Ready</Text>
                        </View>
                    )}
                </View>
                <TouchableOpacity
                    style={[styles.bookBtn, !isReady && styles.bookBtnOff]}
                    onPress={handleBook}
                    activeOpacity={0.9}
                    disabled={!isReady}
                >
                    <Text style={styles.bookBtnText}>
                        {isReady ? 'Confirm Booking' : 'Select Date & Time'}
                    </Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#ffffff' },

    scrollContent: { paddingHorizontal: 20, paddingTop: 4, backgroundColor: '#f8fafc' },

    // Hero card
    heroCard: {
        backgroundColor: '#ffffff',
        borderRadius: 28,
        borderWidth: 1,
        borderColor: '#e8eef6',
        padding: 22,
        marginBottom: 20,
        overflow: 'hidden',
        shadowColor: '#0f172a',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.07,
        shadowRadius: 24,
        elevation: 4,
        gap: 18,
    },
    heroBlob: {
        position: 'absolute', top: -40, right: -40,
        width: 160, height: 160, borderRadius: 80,
        backgroundColor: '#ccfbf1', opacity: 0.5,
    },
    heroTop: { flexDirection: 'row', gap: 16, alignItems: 'center' },
    avatarRing: {
        width: 82, height: 82, borderRadius: 26, overflow: 'hidden',
        borderWidth: 3, borderColor: '#ccfbf1',
    },
    avatar: { width: '100%', height: '100%' },
    heroInfo: { flex: 1, gap: 3 },
    heroName: { fontSize: 19, fontWeight: '800', color: '#0f172a' },
    heroSpecialty: { fontSize: 13, fontWeight: '600', color: '#64748b' },
    ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 },
    ratingVal: { fontSize: 13, fontWeight: '700', color: '#0f172a' },
    ratingCount: { fontSize: 12, color: '#94a3b8' },

    // Stats
    statRow: {
        flexDirection: 'row', backgroundColor: '#f0fdfa',
        borderRadius: 18, padding: 14, alignItems: 'center',
        borderWidth: 1, borderColor: '#d1fae5',
    },
    statChip: { flex: 1, alignItems: 'center', gap: 4 },
    statChipValue: { fontSize: 15, fontWeight: '800', color: '#0f172a' },
    statChipLabel: { fontSize: 11, fontWeight: '500', color: '#64748b' },
    statSep: { width: 1, height: 40, backgroundColor: '#a7f3d0' },

    // Sections
    section: { marginBottom: 24 },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 14 },
    sectionTitle: { fontSize: 16, fontWeight: '800', color: '#0f172a' },
    aboutText: { fontSize: 14, lineHeight: 23, color: '#64748b', fontWeight: '500' },

    // Date picker
    dateScroll: { gap: 10, paddingVertical: 4 },
    dateChip: {
        width: 58, paddingVertical: 12, borderRadius: 18,
        backgroundColor: '#ffffff', borderWidth: 1.5, borderColor: '#e2e8f0',
        alignItems: 'center', gap: 4,
    },
    dateChipActive: { backgroundColor: '#14b8a6', borderColor: '#14b8a6' },
    dateLabel: { fontSize: 11, fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.4 },
    dateLabelActive: { color: 'rgba(255,255,255,0.8)' },
    dateDay: { fontSize: 18, fontWeight: '800', color: '#0f172a' },
    dateDayActive: { color: '#ffffff' },

    // Time picker
    timeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    timeChip: {
        paddingHorizontal: 18, paddingVertical: 11, borderRadius: 14,
        backgroundColor: '#ffffff', borderWidth: 1.5, borderColor: '#e2e8f0',
        alignItems: 'center', flexDirection: 'row', gap: 5,
    },
    timeChipActive: { backgroundColor: '#0f172a', borderColor: '#0f172a' },
    timeText: { fontSize: 14, fontWeight: '800', color: '#0f172a' },
    timeTextActive: { color: '#ffffff' },
    timePeriod: { fontSize: 11, fontWeight: '600', color: '#94a3b8' },
    timePeriodActive: { color: 'rgba(255,255,255,0.55)' },

    // Summary banner
    summaryCard: {
        flexDirection: 'row', alignItems: 'center', gap: 12,
        backgroundColor: '#f0fdfa', borderRadius: 18, padding: 16,
        borderWidth: 1, borderColor: '#99f6e4',
        marginBottom: 8,
    },
    summaryTitle: { fontSize: 12, fontWeight: '700', color: '#0f766e', textTransform: 'uppercase', letterSpacing: 0.4 },
    summaryDetail: { fontSize: 14, fontWeight: '600', color: '#0f172a', marginTop: 2 },

    // Bottom bar
    bottomBar: {
        position: 'absolute', bottom: 0, left: 0, right: 0,
        backgroundColor: '#ffffff',
        borderTopWidth: 1, borderTopColor: '#f1f5f9',
        paddingHorizontal: 22, paddingTop: 16, paddingBottom: 34,
        gap: 12,
        shadowColor: '#000', shadowOffset: { width: 0, height: -8 }, shadowOpacity: 0.06, shadowRadius: 20, elevation: 12,
    },
    feeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    feeLabel: { fontSize: 12, fontWeight: '500', color: '#94a3b8' },
    feeValue: { fontSize: 18, fontWeight: '800', color: '#0f172a', marginTop: 2 },
    readyBadge: {
        flexDirection: 'row', alignItems: 'center', gap: 5,
        backgroundColor: '#f0fdfa', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6,
        borderWidth: 1, borderColor: '#99f6e4',
    },
    readyText: { fontSize: 12, fontWeight: '700', color: '#14b8a6' },
    bookBtn: {
        backgroundColor: '#14b8a6', paddingVertical: 17, borderRadius: 20,
        alignItems: 'center',
        shadowColor: '#14b8a6', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 16, elevation: 5,
    },
    bookBtnOff: { backgroundColor: '#cbd5e1', shadowOpacity: 0 },
    bookBtnText: { color: '#ffffff', fontSize: 16, fontWeight: '800', letterSpacing: 0.1 },
});
