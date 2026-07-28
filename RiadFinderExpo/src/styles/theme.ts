// src/styles/theme.ts
import { DefaultTheme } from 'react-native-paper';
import { ViewStyle, TextStyle } from 'react-native';


export const theme = {
    ...DefaultTheme,
    colors: {
        ...DefaultTheme.colors,
        primary: '#E83A14',     // Rouge marocain
        secondary: '#00A19D',   // Bleu/vert menthe
        accent: '#FFC857',      // Jaune safran
        background: '#F5F5F5',
        surface: '#FFFFFF',
        text: '#333333',
        error: '#B00020',
        disabled: '#BBBBBB',
        placeholder: '#888888',
        backdrop: 'rgba(0,0,0,0.5)',
    },
    roundness: 8,
    animation: {
        scale: 1.0,
    },
};

interface CommonStyles {
    container: ViewStyle;
    padding: ViewStyle;
    card: ViewStyle;
    shadow: ViewStyle;
    title: TextStyle;
    subtitle: TextStyle;
    row: ViewStyle;
}

export const commonStyles: CommonStyles = {
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    padding: {
        padding: 16,
    },
    card: {
        marginVertical: 8,
        marginHorizontal: 16,
        borderRadius: 8,
    },
    shadow: {
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.23,
        shadowRadius: 2.62,
        elevation: 4,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    subtitle: {
        fontSize: 18,
        marginBottom: 12,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
};