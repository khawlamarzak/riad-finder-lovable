// src/screens/HomeScreen.js
import React from 'react';
import { View, StyleSheet, ImageBackground } from 'react-native';
import { Button, Title, Paragraph } from 'react-native-paper';
import { commonStyles } from '../styles/theme';

const HomeScreen = ({ navigation }) => {
    return (
        <View style={styles.container}>
            <ImageBackground
                source={{ uri: 'https://images.unsplash.com/photo-1539650116574-75c0c6d0d853?ixlib=rb-4.0.3&auto=format&fit=crop&w=1171&q=80' }}
                style={styles.backgroundImage}
            >
                <View style={styles.overlay}>
                    <Title style={styles.title}>🏛️ RiadFinder</Title>
                    <Paragraph style={styles.subtitle}>
                        🇲🇦 Découvrez l'authenticité du Maroc{'\n'}
                        Réservez les plus beaux riads traditionnels
                    </Paragraph>
                    <View style={styles.buttonContainer}>
                        <Button
                            mode="contained"
                            style={styles.button}
                            onPress={() => navigation.navigate('Login')}
                        >
                            Se connecter
                        </Button>
                        <Button
                            mode="outlined"
                            style={[styles.button, styles.outlinedButton]}
                            onPress={() => navigation.navigate('Register')}
                        >
                            Créer un compte
                        </Button>
                        <Button
                            mode="text"
                            style={styles.button}
                            onPress={() => navigation.navigate('Search')}
                        >
                            Explorer sans compte
                        </Button>
                    </View>
                </View>
            </ImageBackground>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    backgroundImage: {
        flex: 1,
        resizeMode: 'cover',
    },
    overlay: {
        backgroundColor: 'rgba(0,0,0,0.5)',
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 10,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: 'white',
        marginBottom: 30,
        textAlign: 'center',
    },
    buttonContainer: {
        width: '100%',
        maxWidth: 300,
    },
    button: {
        marginVertical: 10,
        paddingVertical: 6,
    },
    outlinedButton: {
        borderColor: 'white',
    },
});

export default HomeScreen;