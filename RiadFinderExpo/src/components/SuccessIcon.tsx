// src/components/SuccessIcon.tsx
import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { theme } from '../styles/theme';

const SuccessIcon: React.FC = () => {
    return (
        <View style={styles.successCircle}>
            <Text style={styles.checkmark}>✓</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    successCircle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: theme.colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    checkmark: {
        fontSize: 80,
        color: 'white',
    },
});

export default SuccessIcon;