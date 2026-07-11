import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

/**
 * Single pulsing skeleton block.
 * Props: width, height, borderRadius, style
 */
export function SkeletonBlock({ width, height, borderRadius = 10, style }) {
    const opacity = useRef(new Animated.Value(0.35)).current;

    useEffect(() => {
        const anim = Animated.loop(
            Animated.sequence([
                Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
                Animated.timing(opacity, { toValue: 0.35, duration: 700, useNativeDriver: true }),
            ])
        );
        anim.start();
        return () => anim.stop();
    }, []);

    return (
        <Animated.View
            style={[
                { width, height, borderRadius, backgroundColor: '#e2e8f0', opacity },
                style,
            ]}
        />
    );
}

/**
 * Profile screen skeleton
 */
export function ProfileSkeleton() {
    return (
        <View style={s.container}>
            {/* Profile card */}
            <View style={s.card}>
                <SkeletonBlock width={80} height={80} borderRadius={40} />
                <View style={s.infoCol}>
                    <SkeletonBlock width={140} height={18} borderRadius={9} />
                    <SkeletonBlock width={90} height={14} borderRadius={7} style={{ marginTop: 8 }} />
                    <SkeletonBlock width={110} height={13} borderRadius={7} style={{ marginTop: 6 }} />
                </View>
            </View>

            {/* Stats */}
            <View style={s.statsRow}>
                <View style={[s.card, { flex: 1, alignItems: 'center', gap: 10 }]}>
                    <SkeletonBlock width={40} height={40} borderRadius={20} />
                    <SkeletonBlock width={40} height={18} borderRadius={9} />
                    <SkeletonBlock width={60} height={12} borderRadius={6} />
                </View>
                <View style={[s.card, { flex: 1, alignItems: 'center', gap: 10 }]}>
                    <SkeletonBlock width={40} height={40} borderRadius={20} />
                    <SkeletonBlock width={40} height={18} borderRadius={9} />
                    <SkeletonBlock width={60} height={12} borderRadius={6} />
                </View>
            </View>

            {/* Menu */}
            <View style={s.card}>
                <SkeletonBlock width="75%" height={16} borderRadius={8} />
            </View>
        </View>
    );
}

/**
 * Doctor list skeleton
 */
export function DoctorListSkeleton() {
    return (
        <View style={s.container}>
            {/* Search bar */}
            <SkeletonBlock width="100%" height={50} borderRadius={18} style={{ marginBottom: 8 }} />
            <SkeletonBlock width={130} height={13} borderRadius={6} style={{ marginBottom: 16 }} />

            {[1, 2, 3].map(i => (
                <View key={i} style={s.card}>
                    {/* Top row */}
                    <View style={s.cardTop}>
                        <SkeletonBlock width={66} height={66} borderRadius={22} />
                        <View style={s.infoCol}>
                            <SkeletonBlock width={130} height={16} borderRadius={8} />
                            <SkeletonBlock width={90} height={13} borderRadius={6} style={{ marginTop: 6 }} />
                            <SkeletonBlock width={80} height={12} borderRadius={6} style={{ marginTop: 6 }} />
                        </View>
                        <SkeletonBlock width={36} height={28} borderRadius={8} />
                    </View>
                    {/* Bottom row */}
                    <View style={s.bottomRow}>
                        <SkeletonBlock width={60} height={26} borderRadius={10} />
                        <SkeletonBlock width={60} height={26} borderRadius={10} />
                        <SkeletonBlock width={60} height={26} borderRadius={10} />
                    </View>
                </View>
            ))}
        </View>
    );
}

const s = StyleSheet.create({
    container: { gap: 16 },
    card: {
        backgroundColor: '#ffffff', borderRadius: 24, padding: 20,
        borderWidth: 1, borderColor: '#e8eef6',
        shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.03, shadowRadius: 16, elevation: 2,
        gap: 12,
    },
    infoCol: { flex: 1, justifyContent: 'center', gap: 4 },
    statsRow: { flexDirection: 'row', gap: 16 },
    cardTop: { flexDirection: 'row', gap: 14, alignItems: 'center' },
    bottomRow: {
        flexDirection: 'row', gap: 8,
        borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 14,
    },
});
