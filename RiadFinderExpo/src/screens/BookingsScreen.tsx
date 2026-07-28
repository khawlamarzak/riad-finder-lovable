// src/screens/BookingsScreen.tsx - Version connectée à l'API
import React, { useEffect, useState } from 'react';
import {
    View,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Alert,
    RefreshControl,
} from 'react-native';
import {
    Text,
    Title,
    Card,
    Badge,
    Button,
    Divider,
    ActivityIndicator,
    IconButton,
    Chip,
} from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { AppDispatch, RootState } from '../store';
import {
    loadBookingsStart,
    loadBookingsSuccess,
    loadBookingsFailure,
    cancelBookingStart,
    cancelBookingSuccess,
    cancelBookingFailure,
    BookingInfo,
} from '../store/slices/bookingSlice';
import { api } from '../api/api';
import { theme, commonStyles } from '../styles/theme';

const BookingsScreen: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigation = useNavigation();

    const { bookings, isLoading } = useSelector((state: RootState) => state.booking);
    const { user } = useSelector((state: RootState) => state.auth);

    const [refreshing, setRefreshing] = useState(false);
    const [localBookings, setLocalBookings] = useState<any[]>([]);

    // Charger les réservations à l'ouverture et au focus
    useFocusEffect(
        React.useCallback(() => {
            if (user) {
                loadBookings();
            }
        }, [user])
    );

    const loadBookings = async () => {
        if (!user) return;

        try {
            dispatch(loadBookingsStart());
            console.log('Chargement des réservations pour:', user.id);

            const response = await api.getBookings(user.id);

            if (response.success && response.data) {
                setLocalBookings(response.data);
                dispatch(loadBookingsSuccess(response.data));
                console.log('Réservations chargées:', response.data.length);
            } else {
                console.error('Erreur chargement réservations:', response.error);
                dispatch(loadBookingsFailure(response.error || 'Erreur lors du chargement'));
            }
        } catch (error) {
            console.error('Erreur loadBookings:', error);
            dispatch(loadBookingsFailure('Erreur de connexion'));
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await loadBookings();
        setRefreshing(false);
    };

    // Formater une date
    const formatDate = (dateString: string) => {
        const options: Intl.DateTimeFormatOptions = {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        };
        return new Date(dateString).toLocaleDateString('fr-FR', options);
    };

    // Calculer les jours restants
    const getDaysUntilCheckIn = (checkInDate: string) => {
        const today = new Date();
        const checkIn = new Date(checkInDate);
        const diffTime = checkIn.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    // Déterminer la couleur du statut
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'confirmed':
                return theme.colors.primary;
            case 'pending':
                return theme.colors.secondary || '#FF9800';
            case 'cancelled':
                return theme.colors.error;
            case 'completed':
                return '#4CAF50';
            default:
                return theme.colors.primary;
        }
    };

    // Traduire le statut
    const getStatusText = (status: string) => {
        switch (status) {
            case 'confirmed':
                return 'Confirmée';
            case 'pending':
                return 'En attente';
            case 'cancelled':
                return 'Annulée';
            case 'completed':
                return 'Terminée';
            default:
                return status;
        }
    };

    // Gérer l'annulation d'une réservation
    const handleCancelBooking = (bookingId: string, riadName: string) => {
        Alert.alert(
            'Annuler la réservation',
            `Êtes-vous sûr de vouloir annuler votre réservation pour ${riadName} ?`,
            [
                { text: 'Non', style: 'cancel' },
                {
                    text: 'Oui, annuler',
                    style: 'destructive',
                    onPress: () => confirmCancelBooking(bookingId)
                },
            ]
        );
    };

    const confirmCancelBooking = async (bookingId: string) => {
        try {
            dispatch(cancelBookingStart());

            // Simuler l'annulation (remplacer par vraie API plus tard)
            setTimeout(() => {
                dispatch(cancelBookingSuccess(bookingId));

                // Mettre à jour la liste locale
                setLocalBookings(prev =>
                    prev.map(booking =>
                        booking.id === bookingId
                            ? {...booking, status: 'cancelled'}
                            : booking
                    )
                );

                Alert.alert('Succès', 'Votre réservation a été annulée.');
            }, 1000);

        } catch (error) {
            dispatch(cancelBookingFailure('Erreur lors de l\'annulation'));
            Alert.alert('Erreur', 'Impossible d\'annuler la réservation');
        }
    };

    // Naviguer vers les détails du riad
    const viewRiadDetails = (riadId: string) => {
        navigation.navigate('RiadDetail' as never, { riadId } as never);
    };

    // Rendu d'une réservation
    const renderBookingItem = ({ item }: { item: any }) => {
        const daysUntil = getDaysUntilCheckIn(item.checkInDate);
        const isUpcoming = daysUntil > 0;
        const canCancel = isUpcoming && item.status === 'confirmed';

        return (
            <Card style={styles.bookingCard}>
                <Card.Content>
                    <View style={styles.bookingHeader}>
                        <View style={styles.titleContainer}>
                            <Title style={styles.riadName}>{item.riadName}</Title>
                            <Badge
                                style={{ backgroundColor: getStatusColor(item.status) }}
                                size={24}
                            >
                                {getStatusText(item.status)}
                            </Badge>
                        </View>

                        {item.confirmationNumber && (
                            <Text style={styles.confirmationNumber}>
                                Nº {item.confirmationNumber}
                            </Text>
                        )}
                    </View>

                    <View style={styles.roomInfo}>
                        <Text style={styles.roomName}>{item.roomName}</Text>
                        <Text style={styles.guestsInfo}>{item.guests} personne{item.guests > 1 ? 's' : ''}</Text>
                    </View>

                    <Divider style={styles.divider} />

                    <View style={styles.dateRow}>
                        <View style={styles.dateInfo}>
                            <Text style={styles.dateLabel}>Arrivée</Text>
                            <Text style={styles.date}>{formatDate(item.checkInDate)}</Text>
                        </View>
                        <View style={styles.arrow}>
                            <IconButton icon="arrow-right" size={16} />
                        </View>
                        <View style={styles.dateInfo}>
                            <Text style={styles.dateLabel}>Départ</Text>
                            <Text style={styles.date}>{formatDate(item.checkOutDate)}</Text>
                        </View>
                    </View>

                    {isUpcoming && item.status === 'confirmed' && (
                        <View style={styles.countdownContainer}>
                            <Chip
                                icon="calendar-clock"
                                style={styles.countdownChip}
                                mode="outlined"
                            >
                                {daysUntil === 1 ? 'Demain' : `Dans ${daysUntil} jours`}
                            </Chip>
                        </View>
                    )}

                    <Divider style={styles.divider} />

                    <View style={styles.priceRow}>
                        <Text style={styles.priceLabel}>
                            {item.nights} nuit{item.nights > 1 ? 's' : ''} × {item.price} DH
                        </Text>
                        <Text style={styles.totalValue}>{item.totalPrice} DH</Text>
                    </View>

                    {/* Actions */}
                    <View style={styles.actionsContainer}>
                        <Button
                            mode="outlined"
                            compact
                            onPress={() => viewRiadDetails(item.riadId || '1')}
                            style={styles.actionButton}
                            icon="eye"
                        >
                            Voir le riad
                        </Button>

                        {canCancel && (
                            <Button
                                mode="outlined"
                                compact
                                onPress={() => handleCancelBooking(item.id, item.riadName)}
                                style={[styles.actionButton, styles.cancelButton]}
                                textColor={theme.colors.error}
                                icon="close"
                            >
                                Annuler
                            </Button>
                        )}

                        {item.status === 'completed' && (
                            <Button
                                mode="contained"
                                compact
                                onPress={() => console.log('Laisser un avis')}
                                style={styles.actionButton}
                                icon="star"
                            >
                                Avis
                            </Button>
                        )}
                    </View>
                </Card.Content>
            </Card>
        );
    };

    // Écran si pas connecté
    if (!user) {
        return (
            <View style={[styles.container, styles.centered]}>
                <IconButton icon="login" size={48} iconColor={theme.colors.primary} />
                <Title style={styles.centerTitle}>Connexion requise</Title>
                <Text style={styles.centerText}>
                    Connectez-vous pour voir vos réservations
                </Text>
                <Button
                    mode="contained"
                    onPress={() => navigation.navigate('Login' as never)}
                    style={styles.loginButton}
                    icon="login"
                >
                    Se connecter
                </Button>
            </View>
        );
    }

    // Écran de chargement
    if (isLoading && localBookings.length === 0) {
        return (
            <View style={[styles.container, styles.centered]}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={styles.loadingText}>Chargement de vos réservations...</Text>
            </View>
        );
    }

    // Pas de réservations
    if (localBookings.length === 0) {
        return (
            <View style={[styles.container, styles.centered]}>
                <IconButton icon="calendar-blank" size={64} iconColor="#ccc" />
                <Title style={styles.centerTitle}>Aucune réservation</Title>
                <Text style={styles.centerText}>
                    Vous n'avez pas encore effectué de réservation.{'\n'}
                    Découvrez nos magnifiques riads !
                </Text>
                <Button
                    mode="contained"
                    onPress={() => navigation.navigate('Search' as never)}
                    style={styles.searchButton}
                    icon="magnify"
                >
                    Rechercher un riad
                </Button>
            </View>
        );
    }

    // Liste des réservations
    return (
        <View style={styles.container}>
            {/* En-tête avec statistiques */}
            <View style={styles.headerStats}>
                <Text style={styles.statsText}>
                    {localBookings.length} réservation{localBookings.length > 1 ? 's' : ''}
                </Text>
                <Text style={styles.statsSubtext}>
                    {localBookings.filter(b => b.status === 'confirmed').length} confirmée{localBookings.filter(b => b.status === 'confirmed').length > 1 ? 's' : ''}
                </Text>
            </View>

            <FlatList
                data={localBookings}
                renderItem={renderBookingItem}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContainer}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={[theme.colors.primary]}
                        tintColor={theme.colors.primary}
                    />
                }
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    centered: {
        justifyContent: 'center',
        alignItems: 'center',
        padding: 32,
    },
    centerTitle: {
        fontSize: 20,
        textAlign: 'center',
        marginBottom: 8,
    },
    centerText: {
        fontSize: 16,
        textAlign: 'center',
        color: '#666',
        marginBottom: 24,
        lineHeight: 22,
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: '#666',
    },
    loginButton: {
        paddingHorizontal: 24,
    },
    searchButton: {
        paddingHorizontal: 24,
    },
    headerStats: {
        backgroundColor: 'white',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    statsText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    statsSubtext: {
        fontSize: 14,
        color: '#666',
        marginTop: 2,
    },
    listContainer: {
        padding: 16,
        paddingTop: 8,
    },
    bookingCard: {
        marginBottom: 16,
        borderRadius: 12,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    bookingHeader: {
        marginBottom: 12,
    },
    titleContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    riadName: {
        fontSize: 18,
        fontWeight: 'bold',
        flex: 1,
        marginRight: 12,
    },
    confirmationNumber: {
        fontSize: 12,
        color: '#666',
        fontStyle: 'italic',
    },
    roomInfo: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    roomName: {
        fontSize: 16,
        color: '#333',
    },
    guestsInfo: {
        fontSize: 14,
        color: '#666',
    },
    divider: {
        marginVertical: 12,
    },
    dateRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    dateInfo: {
        flex: 1,
        alignItems: 'center',
    },
    dateLabel: {
        fontSize: 12,
        color: '#999',
        marginBottom: 4,
    },
    date: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    arrow: {
        marginHorizontal: 8,
    },
    countdownContainer: {
        alignItems: 'center',
        marginBottom: 12,
    },
    countdownChip: {
        borderColor: theme.colors.primary,
    },
    priceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    priceLabel: {
        fontSize: 14,
        color: '#666',
    },
    totalValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: theme.colors.primary,
    },
    actionsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        gap: 8,
    },
    actionButton: {
        flex: 1,
    },
    cancelButton: {
        borderColor: theme.colors.error,
    },
});

export default BookingsScreen;