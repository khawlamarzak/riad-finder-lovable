// src/screens/ProfileScreen.tsx - Version connectée API complète
import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    StyleSheet,
    Alert,
    ScrollView,
    RefreshControl,
    TouchableOpacity,
    Linking
} from 'react-native';
import {
    Text,
    Button,
    Card,
    Title,
    Avatar,
    Divider,
    ActivityIndicator,
    Badge,
    IconButton,
    Surface
} from 'react-native-paper';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RootState, AppDispatch } from '../store';
import { logout } from '../store/slices/authSlice';
import { setHostMode } from '../store/slices/hostSlice';
import { api } from '../api/api';
import { commonStyles, theme } from '../styles/theme';

// Interface pour les statistiques utilisateur
interface UserStats {
    totalBookings: number;
    activeBookings: number;
    completedBookings: number;
    cancelledBookings: number;
    totalFavorites: number;
    totalReviews: number;
    averageRating: number;
    riadsVisited: number;
    hostStats?: {
        totalRiads: number;
        totalEarnings: number;
        hostRating: number;
        totalHostReviews: number;
    };
}

interface ProfileState {
    stats: UserStats | null;
    loading: boolean;
    refreshing: boolean;
    error: string | null;
}

const ProfileScreen: React.FC = () => {
    const { user, token } = useSelector((state: RootState) => state.auth);
    const { isHost } = useSelector((state: RootState) => state.host);
    const dispatch = useDispatch<AppDispatch>();
    const navigation = useNavigation();

    const [state, setState] = useState<ProfileState>({
        stats: null,
        loading: true,
        refreshing: false,
        error: null,
    });
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [isTogglingHost, setIsTogglingHost] = useState(false);

    // Charger les données utilisateur au focus
    useFocusEffect(
        useCallback(() => {
            if (user?.id) {
                loadUserData();
            }
        }, [user?.id])
    );

    const loadUserData = async (silent: boolean = false): Promise<void> => {
        if (!user?.id) {
            setState(prev => ({
                ...prev,
                loading: false,
                error: 'Utilisateur non connecté'
            }));
            return;
        }

        try {
            if (!silent) {
                setState(prev => ({ ...prev, loading: true, error: null }));
            }

            console.log('Chargement des statistiques utilisateur...');

            // Récupérer les statistiques en parallèle
            const [bookingsResponse, favoritesResponse, hostResponse] = await Promise.all([
                api.getBookings(),
                api.getFavorites(user.id),
                isHost ? api.getHostDashboard() : Promise.resolve({ success: true, data: null })
            ]);

            // Traitement des réservations
            const bookings = bookingsResponse.success ? bookingsResponse.data || [] : [];
            const activeBookings = bookings.filter((b: any) => ['confirmed', 'pending'].includes(b.status));
            const completedBookings = bookings.filter((b: any) => b.status === 'completed');
            const cancelledBookings = bookings.filter((b: any) => b.status === 'cancelled');

            // Traitement des favoris
            const favorites = favoritesResponse.success ? favoritesResponse.data || [] : [];

            // Statistiques de base
            const stats: UserStats = {
                totalBookings: bookings.length,
                activeBookings: activeBookings.length,
                completedBookings: completedBookings.length,
                cancelledBookings: cancelledBookings.length,
                totalFavorites: favorites.length,
                totalReviews: 0, // À implémenter si vous avez un système d'avis
                averageRating: 0, // À implémenter
                riadsVisited: new Set(bookings.map((b: any) => b.riadId)).size,
            };

            // Ajouter les statistiques hôte si applicable
            if (isHost && hostResponse.success && hostResponse.data) {
                stats.hostStats = {
                    totalRiads: hostResponse.data.totalRiads || 0,
                    totalEarnings: hostResponse.data.totalEarnings || 0,
                    hostRating: hostResponse.data.averageRating || 0,
                    totalHostReviews: hostResponse.data.totalReviews || 0,
                };
            }

            setState(prev => ({
                ...prev,
                stats,
                loading: false,
                error: null,
            }));

        } catch (error: any) {
            console.error('Erreur lors du chargement des données:', error);
            setState(prev => ({
                ...prev,
                loading: false,
                error: 'Impossible de charger les données du profil',
            }));
        }
    };

    const handleRefresh = async (): Promise<void> => {
        setState(prev => ({ ...prev, refreshing: true }));
        await loadUserData(true);
        setState(prev => ({ ...prev, refreshing: false }));
    };

    const handleLogout = async () => {
        Alert.alert(
            'Déconnexion',
            'Êtes-vous sûr de vouloir vous déconnecter ?',
            [
                { text: 'Annuler', style: 'cancel' },
                {
                    text: 'Déconnexion',
                    style: 'destructive',
                    onPress: async () => {
                        setIsLoggingOut(true);
                        try {
                            // Appel API de déconnexion
                            await api.logout();

                            // Nettoyer AsyncStorage
                            await AsyncStorage.multiRemove([
                                'userToken',
                                'userData',
                                'hostMode'
                            ]);

                            // Nettoyer le token API
                            api.clearToken();

                            // Nettoyer le store Redux
                            dispatch(logout());

                            console.log('Déconnexion réussie');
                        } catch (error) {
                            console.error('Erreur lors de la déconnexion:', error);
                            // Forcer la déconnexion même en cas d'erreur
                            dispatch(logout());
                        } finally {
                            setIsLoggingOut(false);
                        }
                    }
                }
            ]
        );
    };

    const toggleHostMode = async () => {
        try {
            setIsTogglingHost(true);

            const newHostMode = !isHost;

            // Sauvegarder le mode hôte
            await AsyncStorage.setItem('hostMode', JSON.stringify(newHostMode));
            dispatch(setHostMode(newHostMode));

            // Recharger les données avec le nouveau mode
            await loadUserData();

            if (newHostMode) {
                Alert.alert(
                    'Mode hôte activé',
                    'Vous pouvez maintenant gérer vos riads et réservations.',
                    [
                        {
                            text: 'Ajouter un riad',
                            onPress: () => navigation.navigate('AddRiadScreen' as never)
                        },
                        {
                            text: 'Aller au dashboard',
                            onPress: () => navigation.navigate('HostDashboard' as never)
                        },
                        { text: 'Plus tard', style: 'cancel' }
                    ]
                );
            } else {
                Alert.alert('Mode client', 'Vous êtes maintenant en mode client.');
            }
        } catch (error) {
            console.error('Erreur changement de mode:', error);
            Alert.alert('Erreur', 'Impossible de changer de mode.');
        } finally {
            setIsTogglingHost(false);
        }
    };

    const handleUpdateProfile = () => {
        navigation.navigate('EditProfileScreen' as never);
    };

    const handleViewBookings = () => {
        navigation.navigate('BookingsScreen' as never);
    };

    const handleViewFavorites = () => {
        navigation.navigate('Favorites' as never);
    };

    const handleSupport = () => {
        Alert.alert(
            'Support RiadFinder',
            'Comment souhaitez-vous nous contacter ?',
            [
                {
                    text: 'Email',
                    onPress: () => Linking.openURL('mailto:support@riadfinder.ma')
                },
                {
                    text: 'Téléphone',
                    onPress: () => Linking.openURL('tel:+212522334455')
                },
                { text: 'Annuler', style: 'cancel' }
            ]
        );
    };

    const handleSettings = () => {
        navigation.navigate('SettingsScreen' as never);
    };

    if (state.loading && !state.stats) {
        return (
            <View style={[styles.container, styles.centered]}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={styles.loadingText}>Chargement du profil...</Text>
            </View>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            refreshControl={
                <RefreshControl
                    refreshing={state.refreshing}
                    onRefresh={handleRefresh}
                    colors={[theme.colors.primary]}
                />
            }
        >
            {/* En-tête profil */}
            <Card style={styles.card}>
                <Card.Content style={styles.cardContent}>
                    <View style={styles.avatarContainer}>
                        <Avatar.Icon
                            size={80}
                            icon="account"
                            style={styles.avatar}
                            theme={{ colors: { primary: theme.colors.primary } }}
                        />
                        <IconButton
                            icon="pencil"
                            size={20}
                            onPress={handleUpdateProfile}
                            style={styles.editButton}
                        />
                    </View>

                    <Title style={styles.name}>{user?.name || 'Utilisateur'}</Title>
                    <Text style={styles.email}>{user?.email || 'email@example.com'}</Text>

                    <View style={styles.badgeContainer}>
                        {isHost && (
                            <Badge style={styles.hostBadge}>🏛️ Mode Hôte</Badge>
                        )}
                        <Badge style={styles.memberBadge}>
                            👤 Membre depuis {new Date().getFullYear()}
                        </Badge>
                    </View>
                </Card.Content>
            </Card>

            {/* Statistiques utilisateur */}
            <Card style={styles.card}>
                <Card.Content>
                    <Title style={styles.sectionTitle}>Vos statistiques</Title>

                    {state.stats ? (
                        <>
                            <View style={styles.statsGrid}>
                                <TouchableOpacity
                                    style={styles.statItem}
                                    onPress={handleViewBookings}
                                >
                                    <Text style={styles.statNumber}>{state.stats.totalBookings}</Text>
                                    <Text style={styles.statLabel}>Réservations</Text>
                                    {state.stats.activeBookings > 0 && (
                                        <Badge style={styles.activeBadge}>{state.stats.activeBookings}</Badge>
                                    )}
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.statItem}
                                    onPress={handleViewFavorites}
                                >
                                    <Text style={styles.statNumber}>{state.stats.totalFavorites}</Text>
                                    <Text style={styles.statLabel}>Favoris</Text>
                                </TouchableOpacity>

                                <View style={styles.statItem}>
                                    <Text style={styles.statNumber}>{state.stats.riadsVisited}</Text>
                                    <Text style={styles.statLabel}>Riads visités</Text>
                                </View>
                            </View>

                            {/* Statistiques hôte si applicable */}
                            {isHost && state.stats.hostStats && (
                                <>
                                    <Divider style={styles.divider} />
                                    <Text style={styles.subSectionTitle}>Statistiques hôte</Text>
                                    <View style={styles.statsGrid}>
                                        <View style={styles.statItem}>
                                            <Text style={styles.statNumber}>{state.stats.hostStats.totalRiads}</Text>
                                            <Text style={styles.statLabel}>Mes riads</Text>
                                        </View>
                                        <View style={styles.statItem}>
                                            <Text style={styles.statNumber}>
                                                {state.stats.hostStats.totalEarnings.toLocaleString()}€
                                            </Text>
                                            <Text style={styles.statLabel}>Revenus</Text>
                                        </View>
                                        <View style={styles.statItem}>
                                            <Text style={styles.statNumber}>
                                                {state.stats.hostStats.hostRating.toFixed(1)} ⭐
                                            </Text>
                                            <Text style={styles.statLabel}>Note moyenne</Text>
                                        </View>
                                    </View>
                                </>
                            )}
                        </>
                    ) : (
                        <View style={styles.statsPlaceholder}>
                            <Text style={styles.placeholderText}>
                                {state.error || 'Statistiques indisponibles'}
                            </Text>
                        </View>
                    )}
                </Card.Content>
            </Card>

            {/* Actions rapides */}
            <Card style={styles.card}>
                <Card.Content>
                    <Title style={styles.sectionTitle}>Actions rapides</Title>

                    <View style={styles.quickActions}>
                        <Surface style={styles.quickActionItem}>
                            <IconButton
                                icon="calendar"
                                size={24}
                                onPress={handleViewBookings}
                            />
                            <Text style={styles.quickActionText}>Réservations</Text>
                        </Surface>

                        <Surface style={styles.quickActionItem}>
                            <IconButton
                                icon="heart"
                                size={24}
                                onPress={handleViewFavorites}
                            />
                            <Text style={styles.quickActionText}>Favoris</Text>
                        </Surface>

                        <Surface style={styles.quickActionItem}>
                            <IconButton
                                icon="message"
                                size={24}
                                onPress={() => navigation.navigate('Messages' as never)}
                            />
                            <Text style={styles.quickActionText}>Messages</Text>
                        </Surface>

                        <Surface style={styles.quickActionItem}>
                            <IconButton
                                icon="cog"
                                size={24}
                                onPress={handleSettings}
                            />
                            <Text style={styles.quickActionText}>Paramètres</Text>
                        </Surface>
                    </View>
                </Card.Content>
            </Card>

            {isHost && (
                <Card style={styles.card}>
                    <Card.Content>
                        <Title style={styles.sectionTitle}>Gestion hôte</Title>

                        <View style={styles.quickActions}>
                            <Surface style={styles.quickActionItem}>
                                <IconButton
                                    icon="plus-circle"
                                    size={24}
                                    onPress={() => navigation.navigate('AddRiadScreen' as never)}
                                />
                                <Text style={styles.quickActionText}>Ajouter Riad</Text>
                            </Surface>

                            <Surface style={styles.quickActionItem}>
                                <IconButton
                                    icon="home-city"
                                    size={24}
                                    onPress={() => navigation.navigate('MyRiadsScreen' as never)}
                                />
                                <Text style={styles.quickActionText}>Mes Riads</Text>
                            </Surface>

                            <Surface style={styles.quickActionItem}>
                                <IconButton
                                    icon="calendar-clock"
                                    size={24}
                                    onPress={() => navigation.navigate('HostBookingsScreen' as never)}
                                />
                                <Text style={styles.quickActionText}>Réservations</Text>
                            </Surface>

                            <Surface style={styles.quickActionItem}>
                                <IconButton
                                    icon="chart-line"
                                    size={24}
                                    onPress={() => navigation.navigate('HostDashboard' as never)}
                                />
                                <Text style={styles.quickActionText}>Dashboard</Text>
                            </Surface>
                        </View>
                    </Card.Content>
                </Card>
            )}

            {/* Actions principales */}
            <Card style={styles.card}>
                <Card.Content>
                    <Title style={styles.sectionTitle}>Compte</Title>

                    <Button
                        mode="outlined"
                        icon={isHost ? "account" : "home-city"}
                        onPress={toggleHostMode}
                        style={styles.button}
                        disabled={isTogglingHost}
                        loading={isTogglingHost}
                    >
                        {isHost ? "Passer en mode client" : "Devenir hôte"}
                    </Button>

                    <Button
                        mode="outlined"
                        icon="account-edit"
                        onPress={handleUpdateProfile}
                        style={styles.button}
                    >
                        Modifier le profil
                    </Button>

                    <Button
                        mode="outlined"
                        icon="help-circle"
                        onPress={handleSupport}
                        style={styles.button}
                    >
                        Aide et support
                    </Button>

                    <Divider style={styles.divider} />

                    <Button
                        mode="contained"
                        icon="logout"
                        onPress={handleLogout}
                        style={[styles.button, styles.logoutButton]}
                        disabled={isLoggingOut}
                        loading={isLoggingOut}
                    >
                        Se déconnecter
                    </Button>
                </Card.Content>
            </Card>

            <View style={styles.footer}>
                <Text style={styles.footerText}>RiadFinder v1.0.0</Text>
                <Text style={styles.footerText}>© 2024 RiadFinder</Text>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
        padding: 16,
    },
    centered: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: '#6c757d',
    },
    card: {
        marginBottom: 16,
        borderRadius: 12,
        elevation: 2,
        backgroundColor: '#fff',
    },
    cardContent: {
        alignItems: 'center',
        paddingVertical: 24,
    },
    avatarContainer: {
        position: 'relative',
        marginBottom: 16,
    },
    avatar: {
        backgroundColor: theme.colors.primary,
    },
    editButton: {
        position: 'absolute',
        bottom: -8,
        right: -8,
        backgroundColor: '#fff',
        elevation: 2,
    },
    name: {
        fontSize: 22,
        marginBottom: 4,
        fontWeight: 'bold',
        color: '#2c3e50',
    },
    email: {
        color: '#6c757d',
        fontSize: 16,
        marginBottom: 12,
    },
    badgeContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: 8,
    },
    hostBadge: {
        backgroundColor: theme.colors.primary,
        color: '#fff',
    },
    memberBadge: {
        backgroundColor: '#e3f2fd',
        color: '#1976d2',
    },
    sectionTitle: {
        fontSize: 18,
        marginBottom: 16,
        fontWeight: 'bold',
        color: '#2c3e50',
    },
    subSectionTitle: {
        fontSize: 16,
        marginBottom: 12,
        fontWeight: '600',
        color: '#495057',
    },
    statsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        flexWrap: 'wrap',
    },
    statItem: {
        alignItems: 'center',
        minWidth: 80,
        marginBottom: 12,
        position: 'relative',
    },
    statNumber: {
        fontSize: 24,
        fontWeight: 'bold',
        color: theme.colors.primary,
    },
    statLabel: {
        fontSize: 12,
        color: '#6c757d',
        marginTop: 4,
        textAlign: 'center',
    },
    activeBadge: {
        position: 'absolute',
        top: -8,
        right: -8,
        backgroundColor: '#28a745',
        minWidth: 20,
    },
    statsPlaceholder: {
        alignItems: 'center',
        paddingVertical: 20,
    },
    placeholderText: {
        color: '#6c757d',
        fontStyle: 'italic',
    },
    quickActions: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        flexWrap: 'wrap',
    },
    quickActionItem: {
        alignItems: 'center',
        padding: 12,
        borderRadius: 8,
        elevation: 1,
        minWidth: 70,
        margin: 4,
    },
    quickActionText: {
        fontSize: 12,
        color: '#495057',
        textAlign: 'center',
        marginTop: 4,
    },
    button: {
        marginBottom: 12,
        paddingVertical: 4,
    },
    logoutButton: {
        backgroundColor: '#dc3545',
    },
    divider: {
        marginVertical: 16,
    },
    footer: {
        alignItems: 'center',
        paddingVertical: 20,
        marginTop: 16,
    },
    footerText: {
        fontSize: 12,
        color: '#adb5bd',
        textAlign: 'center',
    },
});

export default ProfileScreen;