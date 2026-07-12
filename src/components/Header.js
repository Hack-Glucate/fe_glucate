import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

export default function Header({ title, rightComponent }) {
    const navigation = useNavigation();

    return (
        <View style={styles.header}>
            <TouchableOpacity
                onPress={() => navigation.goBack()}
                style={styles.backButton}
                activeOpacity={0.8}
            >
                <ArrowLeft size={22} color="#0f172a" />
            </TouchableOpacity>

            <Text style={styles.headerTitle}>{title}</Text>

            <View style={styles.rightContainer}>
                {rightComponent || <View style={{ width: 44 }} />}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 12,
        backgroundColor: '#ffffff',
    },
    backButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#f1f5f9',
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        flex: 1,
        textAlign: 'center',
        fontSize: 24,
        fontWeight: '800',
        color: '#0f172a',
        letterSpacing: -0.4,
    },
    rightContainer: {
        width: 44,
        alignItems: 'flex-end',
        justifyContent: 'center',
    },
});
