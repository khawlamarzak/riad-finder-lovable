// src/screens/RegisterScreen.tsx
import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { TextInput, Button, Title, Text, HelperText } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { StackNavigationProp } from '@react-navigation/stack';
import { AppDispatch, RootState } from '../store';
import { registerStart, registerSuccess, registerFailure } from '../store/slices/authSlice';
import { api } from '../api/api';
import { commonStyles } from '../styles/theme';

type RootStackParamList = {
    Register: undefined;
    Login: undefined;
};

type RegisterScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Register'>;

interface Props {
    navigation: RegisterScreenNavigationProp;
}

const RegisterScreen: React.FC<Props> = ({ navigation }) => {
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [confirmPassword, setConfirmPassword] = useState<string>('');
    const [name, setName] = useState<string>('');
    const [secureTextEntry, setSecureTextEntry] = useState<boolean>(true);
    const [confirmSecureTextEntry, setConfirmSecureTextEntry] = useState<boolean>(true);

    const dispatch = useDispatch<AppDispatch>();
    const { isLoading, error } = useSelector((state: RootState) => state.auth);

    const validateForm = (): boolean => {
        if (!email || !password || !confirmPassword || !name) {
            dispatch(registerFailure('Veuillez remplir tous les champs'));
            return false;
        }

        if (!email.includes('@')) {
            dispatch(registerFailure('Veuillez entrer un email valide'));
            return false;
        }

        if (password !== confirmPassword) {
            dispatch(registerFailure('Les mots de passe ne correspondent pas'));
            return false;
        }

        if (password.length < 6) {
            dispatch(registerFailure('Le mot de passe doit contenir au moins 6 caractères'));
            return false;
        }

        return true;
    };

    const handleRegister = async (): Promise<void> => {
        if (!validateForm()) return;

        dispatch(registerStart());

        try {
            console.log('Tentative d\'inscription avec:', { name, email });
            const response = await api.register(name, email, password);
            console.log('Réponse d\'inscription:', response);

            if (response.success && response.token) {
                dispatch(registerSuccess({
                    user: response.user,
                    token: response.token,
                }));
                console.log('Inscription réussie');
            } else {
                dispatch(registerFailure(response.message || 'Erreur lors de l\'inscription'));
            }
        } catch (error) {
            console.error('Erreur lors de l\'inscription:', error);

            if (error instanceof Error && error.message.includes('Network')) {
                dispatch(registerFailure('Impossible de se connecter au serveur. Vérifiez votre connexion.'));
            } else {
                dispatch(registerFailure('Une erreur est survenue. Veuillez réessayer.'));
            }
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Title style={styles.title}>Créer un compte</Title>

            {error ? <HelperText type="error" visible={!!error}>{error}</HelperText> : null}

            <TextInput
                label="Nom complet"
                value={name}
                onChangeText={setName}
                style={styles.input}
                mode="outlined"
                left={<TextInput.Icon icon="account" />}
            />

            <TextInput
                label="Email"
                value={email}
                onChangeText={setEmail}
                style={styles.input}
                mode="outlined"
                keyboardType="email-address"
                autoCapitalize="none"
                left={<TextInput.Icon icon="email" />}
            />

            <TextInput
                label="Mot de passe"
                value={password}
                onChangeText={setPassword}
                style={styles.input}
                mode="outlined"
                secureTextEntry={secureTextEntry}
                right={
                    <TextInput.Icon
                        icon={secureTextEntry ? "eye" : "eye-off"}
                        onPress={() => setSecureTextEntry(!secureTextEntry)}
                    />
                }
                left={<TextInput.Icon icon="lock" />}
            />

            <TextInput
                label="Confirmer le mot de passe"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                style={styles.input}
                mode="outlined"
                secureTextEntry={confirmSecureTextEntry}
                right={
                    <TextInput.Icon
                        icon={confirmSecureTextEntry ? "eye" : "eye-off"}
                        onPress={() => setConfirmSecureTextEntry(!confirmSecureTextEntry)}
                    />
                }
                left={<TextInput.Icon icon="lock-check" />}
            />

            <Button
                mode="contained"
                onPress={handleRegister}
                style={styles.button}
                loading={isLoading}
                disabled={isLoading}
            >
                Créer un compte
            </Button>

            <View style={styles.separator}>
                <View style={styles.line} />
                <Text style={styles.separatorText}>ou</Text>
                <View style={styles.line} />
            </View>

            <Button
                mode="outlined"
                icon="google"
                onPress={() => console.log('Google register')}
                style={[styles.button, styles.socialButton]}
            >
                S'inscrire avec Google
            </Button>

            <Button
                mode="outlined"
                icon="facebook"
                onPress={() => console.log('Facebook register')}
                style={[styles.button, styles.socialButton]}
            >
                S'inscrire avec Facebook
            </Button>

            <View style={styles.loginContainer}>
                <Text>Vous avez déjà un compte ? </Text>
                <TouchableOpacity onPress={() => (navigation as any).navigate('Login')}>
                    <Text style={styles.loginText}>Se connecter</Text>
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
    },
    title: {
        fontSize: 24,
        marginBottom: 20,
        alignSelf: 'center',
    },
    input: {
        marginBottom: 15,
    },
    button: {
        marginVertical: 10,
        paddingVertical: 6,
    },
    socialButton: {
        borderWidth: 1,
    },
    separator: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 15,
    },
    line: {
        flex: 1,
        height: 1,
        backgroundColor: '#e0e0e0',
    },
    separatorText: {
        marginHorizontal: 10,
        color: '#757575',
    },
    loginContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 20,
    },
    loginText: {
        color: '#3498db',
        fontWeight: 'bold',
    },
});

export default RegisterScreen;