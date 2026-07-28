// src/screens/LoginScreen.tsx
import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { TextInput, Button, Title, Text, HelperText } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { StackNavigationProp } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppDispatch, RootState } from '../store';
import { loginStart, loginSuccess, loginFailure } from '../store/slices/authSlice';
import { api } from '../api/api';
import { commonStyles } from '../styles/theme';

type RootStackParamList = {
    Login: undefined;
    ForgotPassword: undefined;
    Register: undefined;
    Home: undefined;
};

type LoginScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Login'>;

interface Props {
    navigation: LoginScreenNavigationProp;
}

const LoginScreen: React.FC<Props> = ({ navigation }) => {
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [secureTextEntry, setSecureTextEntry] = useState<boolean>(true);

    const dispatch = useDispatch<AppDispatch>();
    const { isLoading, error } = useSelector((state: RootState) => state.auth);

    const validateForm = (): boolean => {
        if (!email.trim() || !password.trim()) {
            dispatch(loginFailure('Veuillez remplir tous les champs'));
            return false;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.trim())) {
            dispatch(loginFailure('Veuillez entrer un email valide'));
            return false;
        }

        if (password.length < 6) {
            dispatch(loginFailure('Le mot de passe doit contenir au moins 6 caractères'));
            return false;
        }

        return true;
    };

    const handleLogin = async (): Promise<void> => {
        // Réinitialiser les erreurs précédentes
        dispatch(loginFailure(''));

        if (!validateForm()) return;

        dispatch(loginStart());

        try {
            console.log('Tentative de connexion avec:', email.trim());

            // Appel à l'API de connexion
            const response = await api.login(email.trim(), password);
            console.log('Réponse de connexion:', response);

            // Vérifier si la réponse est valide
            if (response && response.success && response.user && response.token) {
                // Sauvegarder le token dans AsyncStorage
                await AsyncStorage.setItem('userToken', String(response.token));
                await AsyncStorage.setItem('userData', JSON.stringify(response.user));

                // Mettre à jour le store Redux
                dispatch(loginSuccess({
                    "user": response.user,
                    "token": response.token,
                }));

                console.log('Connexion réussie pour:', response.user.email || response.user.name);

                // Navigation vers l'écran principal (optionnel - peut être géré par un navigator)
                // navigation.navigate('Home');

            } else {
                // Gestion des erreurs de l'API
                const errorMessage = response?.message || 'Email ou mot de passe incorrect';
                dispatch(loginFailure(errorMessage));
            }
        } catch (error: any) {
            console.error('Erreur lors de la connexion:', error);

            let errorMessage = 'Une erreur est survenue. Veuillez réessayer.';

            // Gestion spécifique des erreurs
            if (error.response) {
                // Erreur HTTP (4xx, 5xx)
                const status = error.response.status;
                const data = error.response.data;

                switch (status) {
                    case 400:
                        errorMessage = data?.message || 'Données invalides';
                        break;
                    case 401:
                        errorMessage = 'Email ou mot de passe incorrect';
                        break;
                    case 403:
                        errorMessage = 'Accès refusé. Vérifiez vos identifiants.';
                        break;
                    case 404:
                        errorMessage = 'Service non disponible';
                        break;
                    case 429:
                        errorMessage = 'Trop de tentatives. Veuillez patienter.';
                        break;
                    case 500:
                        errorMessage = 'Erreur serveur. Veuillez réessayer plus tard.';
                        break;
                    default:
                        errorMessage = data?.message || `Erreur ${status}`;
                }
            } else if (error.request) {
                // Erreur de réseau
                errorMessage = 'Impossible de se connecter au serveur. Vérifiez votre connexion internet.';
            } else if (error.message) {
                // Autres erreurs
                errorMessage = error.message;
            }

            dispatch(loginFailure(errorMessage));
        }
    };

    const handleSocialLogin = (provider: 'google' | 'facebook') => {
        // Placeholder pour l'authentification sociale
        Alert.alert(
            'Fonctionnalité à venir',
            `La connexion avec ${provider === 'google' ? 'Google' : 'Facebook'} sera bientôt disponible.`,
            [{ text: 'OK' }]
        );
    };

    const clearError = () => {
        if (error) {
            dispatch(loginFailure(''));
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Title style={styles.title}>Connexion</Title>

            {error ? (
                <HelperText type="error" visible={!!error} style={styles.errorText}>
                    {error}
                </HelperText>
            ) : null}

            <TextInput
                label="Email"
                value={email}
                onChangeText={(text) => {
                    setEmail(text);
                    clearError();
                }}
                style={styles.input}
                mode="outlined"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoCompleteType="email"
                textContentType="emailAddress"
                left={<TextInput.Icon icon="email" />}
                disabled={isLoading}
                error={!!error && error.toLowerCase().includes('email')}
            />

            <TextInput
                label="Mot de passe"
                value={password}
                onChangeText={(text) => {
                    setPassword(text);
                    clearError();
                }}
                style={styles.input}
                mode="outlined"
                secureTextEntry={secureTextEntry}
                autoCapitalize="none"
                autoCorrect={false}
                autoCompleteType="password"
                textContentType="password"
                right={
                    <TextInput.Icon
                        icon={secureTextEntry ? "eye" : "eye-off"}
                        onPress={() => setSecureTextEntry(!secureTextEntry)}
                        disabled={isLoading}
                    />
                }
                left={<TextInput.Icon icon="lock" />}
                disabled={isLoading}
                error={!!error && error.toLowerCase().includes('mot de passe')}
            />

            <TouchableOpacity
                onPress={() => navigation.navigate('ForgotPassword'as never)}
                disabled={isLoading}
                style={styles.forgotPasswordContainer}
            >
                <Text style={[styles.forgotPassword, isLoading && styles.disabledText]}>
                    Mot de passe oublié ?
                </Text>
            </TouchableOpacity>

            <Button
                mode="contained"
                onPress={handleLogin}
                style={styles.button}
                loading={isLoading}
                disabled={isLoading || !email.trim() || !password.trim()}
                contentStyle={styles.buttonContent}
            >
                {isLoading ? 'Connexion...' : 'Se connecter'}
            </Button>

            <View style={styles.separator}>
                <View style={styles.line} />
                <Text style={styles.separatorText}>ou</Text>
                <View style={styles.line} />
            </View>

            <Button
                mode="outlined"
                icon="google"
                onPress={() => handleSocialLogin('google')}
                style={[styles.button, styles.socialButton]}
                disabled={isLoading}
                contentStyle={styles.buttonContent}
            >
                Continuer avec Google
            </Button>

            <Button
                mode="outlined"
                icon="facebook"
                onPress={() => handleSocialLogin('facebook')}
                style={[styles.button, styles.socialButton]}
                disabled={isLoading}
                contentStyle={styles.buttonContent}
            >
                Continuer avec Facebook
            </Button>

            <View style={styles.signupContainer}>
                <Text style={isLoading && styles.disabledText}>
                    Vous n'avez pas de compte ?{' '}
                </Text>
                <TouchableOpacity
                    onPress={() => navigation.navigate('Register'as never)}
                    disabled={isLoading}
                >
                    <Text style={[styles.signupText, isLoading && styles.disabledText]}>
                        Créer un compte
                    </Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        padding: 20,
        backgroundColor: '#fff',
        justifyContent: 'center',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 30,
        textAlign: 'center',
        color: '#2c3e50',
    },
    input: {
        marginBottom: 15,
        backgroundColor: '#fff',
    },
    errorText: {
        marginBottom: 10,
        textAlign: 'center',
    },
    forgotPasswordContainer: {
        alignSelf: 'flex-end',
        marginBottom: 20,
    },
    forgotPassword: {
        color: '#3498db',
        fontSize: 14,
        textDecorationLine: 'underline',
    },
    button: {
        marginVertical: 8,
        borderRadius: 8,
    },
    buttonContent: {
        paddingVertical: 8,
    },
    socialButton: {
        borderWidth: 1,
        borderColor: '#e0e0e0',
    },
    separator: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 20,
    },
    line: {
        flex: 1,
        height: 1,
        backgroundColor: '#e0e0e0',
    },
    separatorText: {
        marginHorizontal: 15,
        color: '#757575',
        fontSize: 14,
    },
    signupContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 30,
        flexWrap: 'wrap',
    },
    signupText: {
        color: '#3498db',
        fontWeight: 'bold',
        textDecorationLine: 'underline',
    },
    disabledText: {
        opacity: 0.5,
    },
});

export default LoginScreen;