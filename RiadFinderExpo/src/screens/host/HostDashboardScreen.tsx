// src/screens/host/HostDashboardScreen.tsx
import React, { useEffect } from 'react';
import {
    View,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
} from 'react-native';
import {
    Text,
    Title,
    Card,
    Button,
    ActivityIndicator,
    FAB,
    List,
    Avatar,
    DataTable,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import {
    loadRiadsStart,
    loadRiadsSuccess,
    loadBookingsStart,
    loadBookingsSuccess,
    setHostMode,
    updateBookingStatusSuccess,
} from '../../store/slices/hostSlice';
import { mockRiads } from '../../utils/mockData';
import { theme } from '../../styles/theme';

// Types pour les réservations
type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

interface Booking {
    id: string;
    riadId: string;
    roomId: string;
    userName: string;
    userEmail: string;
    checkInDate: string;
    checkOutDate: string;
    guests: number;
    totalPrice: number;
    status: BookingStatus;
    createdAt: string;
}

const HostDashboardScreen: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigation = useNavigation();

    const { isHost, riads, bookingsReceived, earnings, isLoading } = useSelector(
        (state: RootState) => state.host
    );
    const { user } = useSelector((state: RootState) => state.auth);

    // Charger les données au montage du composant
    useEffect(() => {
        // Si l'utilisateur n'est pas en mode hôte, activer le mode hôte
        if (!isHost) {
            dispatch(setHostMode(true));
        }

        // Charger les riads de l'hôte
        dispatch(loadRiadsStart());

        // Simuler le chargement des données avec le bon typage pour setTimeout
        const timer: any = setTimeout(() => {
            // Dans une vraie application, cela viendrait de l'API
            dispatch(loadRiadsSuccess(mockRiads.slice(0, 2)));

            // Générer des réservations fictives avec le bon typage
            const fakeBookings: Booking[] = [
                {
                    id: '1',
                    riadId: mockRiads[0].id,
                    roomId: mockRiads[0].rooms[0].id,
                    userName: 'Sophie Martin',
                    userEmail: 'sophie.martin@example.com',
                    checkInDate: '2025-06-10',
                    checkOutDate: '2025-06-15',
                    guests: 2,
                    totalPrice: mockRiads[0].rooms[0].price * 5,
                    status: 'confirmed',
                    createdAt: '2025-05-05T14:23:45',
                },
                {
                    id: '2',
                    riadId: mockRiads[0].id,
                    roomId: mockRiads[0].rooms[0].id,
                    userName: 'Thomas Dupont',
                    userEmail: 'thomas.dupont@example.com',
                    checkInDate: '2025-07-20',
                    checkOutDate: '2025-07-25',
                    guests: 3,
                    totalPrice: mockRiads[0].rooms[0].price * 5,
                    status: 'pending',
                    createdAt: '2025-05-15T09:12:34',
                },
                {
                    id: '3',
                    riadId: mockRiads[1].id,
                    roomId: mockRiads[1].rooms[0].id,
                    userName: 'Emma Laurent',
                    userEmail: 'emma.laurent@example.com',
                    checkInDate: '2025-05-25',
                    checkOutDate: '2025-05-30',
                    guests: 2,
                    totalPrice: mockRiads[1].rooms[0].price * 5,
                    status: 'completed',
                    createdAt: '2025-04-12T11:45:22',
                },
            ];

            dispatch(loadBookingsSuccess(fakeBookings));
        }, 1000);

        // Cleanup function
        return () => {
            if (timer) {
                clearTimeout(timer);
            }
        };
    }, [dispatch, isHost]);

    // Fonctions utilitaires
    const formatCurrency = (amount: number): string => {
        return `${amount.toLocaleString()} DH`;
    };

    const formatDate = (dateString: string): string => {
        const options: Intl.DateTimeFormatOptions = {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        };
        return new Date(dateString).toLocaleDateString('fr-FR', options);
    };

    const getStatusText = (status: BookingStatus): string => {
        switch (status) {
            case 'confirmed': return 'Confirmée';
            case 'completed': return 'Terminée';
            case 'cancelled': return 'Annulée';
            case 'pending': return 'En attente';
            default: return status;
        }
    };

    const getStatusColor = (status: BookingStatus): string => {
        switch (status) {
            case 'confirmed': return theme.colors.primary;
            case 'completed': return '#4CAF50';
            case 'cancelled': return theme.colors.error || '#F44336';
            case 'pending': return theme.colors.secondary || '#FF9800';
            default: return theme.colors.primary;
        }
    };

    // Données calculées
    const recentBookings = [...bookingsReceived]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 3);

    const pendingBookings = bookingsReceived.filter((b: any) => b.status === 'pending');

    // Gestion des actions sur les réservations
    const handleAcceptBooking = (bookingId: string): void => {
        dispatch(updateBookingStatusSuccess({
            id: bookingId,
            status: 'confirmed',
        }));
    };

    const handleRejectBooking = (bookingId: string): void => {
        dispatch(updateBookingStatusSuccess({
            id: bookingId,
            status: 'cancelled',
        }));
    };

    if (isLoading) {
        return (
            <View style={[styles.container, styles.centered]}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={styles.loadingText}>Chargement du tableau de bord...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* En-tête avec accueil et bouton d'ajout */}
                <View style={styles.header}>
                    <View style={styles.welcome}>
                        <Avatar.Icon
                            size={40}
                            icon="account"
                            style={styles.avatar}
                        />
                        <View style={styles.welcomeText}>
                            <Text style={styles.hello}>Bonjour,</Text>
                            <Title style={styles.name}>{user?.name || 'Hôte'}</Title>
                        </View>
                    </View>
                    <Button
                        mode="contained"
                        icon="plus"
                        onPress={() => navigation.navigate('AddRiad' as never)}
                        style={styles.addButton}
                    >
                        Ajouter un Riad
                    </Button>
                </View>

                {/* Statistiques de l'activité */}
                <Card style={styles.card}>
                    <Card.Content>
                        <Title style={styles.cardTitle}>Votre activité</Title>

                        <View style={styles.statsGrid}>
                            <View style={styles.statItem}>
                                <Text style={styles.statValue}>{riads.length}</Text>
                                <Text style={styles.statLabel}>Riads</Text>
                            </View>
                            <View style={styles.statItem}>
                                <Text style={styles.statValue}>{bookingsReceived.length}</Text>
                                <Text style={styles.statLabel}>Réservations</Text>
                            </View>
                            <View style={styles.statItem}>
                                <Text style={styles.statValue}>{formatCurrency(earnings.thisMonth)}</Text>
                                <Text style={styles.statLabel}>Ce mois</Text>
                            </View>
                            <View style={styles.statItem}>
                                <Text style={styles.statValue}>{formatCurrency(earnings.total)}</Text>
                                <Text style={styles.statLabel}>Total</Text>
                            </View>
                        </View>

                        {/* Bouton pour voir les statistiques détaillées */}
                        <Button
                            mode="contained"
                            icon="chart-line"
                            onPress={() => navigation.navigate('HostAnalytics' as never)}
                            style={styles.analyticsButton}
                        >
                            Voir les statistiques détaillées
                        </Button>
                    </Card.Content>
                </Card>

                {/* Réservations en attente */}
                <Card style={styles.card}>
                    <Card.Content>
                        <Title style={styles.cardTitle}>
                            Réservations en attente ({pendingBookings.length})
                        </Title>

                        {pendingBookings.length === 0 ? (
                            <Text style={styles.emptyText}>
                                Aucune réservation en attente
                            </Text>
                        ) : (
                            pendingBookings.map((booking: any) => {
                                const riad = riads.find((r: any) => r.id === booking.riadId);
                                return (
                                    <View key={booking.id} style={styles.pendingBooking}>
                                        <List.Item
                                            title={booking.userName}
                                            description={`${formatDate(booking.checkInDate)} - ${formatDate(booking.checkOutDate)}`}
                                            left={props => <List.Icon {...props} icon="calendar-clock" />}
                                        />
                                        <View style={styles.bookingActions}>
                                            <Button
                                                mode="contained"
                                                compact
                                                onPress={() => handleAcceptBooking(booking.id)}
                                                style={styles.acceptButton}
                                            >
                                                Accepter
                                            </Button>
                                            <Button
                                                mode="outlined"
                                                compact
                                                onPress={() => handleRejectBooking(booking.id)}
                                                style={styles.rejectButton}
                                            >
                                                Refuser
                                            </Button>
                                        </View>
                                    </View>
                                );
                            })
                        )}

                        {/* Bouton pour gérer toutes les réservations */}
                        <Button
                            mode="text"
                            onPress={() => navigation.navigate('HostBookings' as never)}
                            style={styles.viewAllButton}
                        >
                            Gérer toutes les réservations
                        </Button>
                    </Card.Content>
                </Card>

                {/* Vos Riads */}
                <Card style={styles.card}>
                    <Card.Content>
                        <Title style={styles.cardTitle}>Vos Riads ({riads.length})</Title>

                        {riads.length === 0 ? (
                            <View style={styles.emptyRiads}>
                                <Text style={styles.emptyText}>
                                    Vous n'avez pas encore ajouté de Riad
                                </Text>
                                <Button
                                    mode="contained"
                                    icon="plus"
                                    onPress={() => navigation.navigate('AddRiad' as never)}
                                    style={styles.addRiadButton}
                                >
                                    Ajouter votre premier Riad
                                </Button>
                            </View>
                        ) : (
                            <>
                                {riads.map((riad: any) => (
                                    <TouchableOpacity
                                        key={riad.id}
                                        onPress={() => navigation.navigate('HostRiadDetail' as never, { riadId: riad.id } as never)}
                                        activeOpacity={0.7}
                                    >
                                        <Card style={styles.riadCard}>
                                            <Card.Cover
                                                source={{ uri: riad.image }}
                                                style={styles.riadImage}
                                            />
                                            <Card.Content>
                                                <Title style={styles.riadName}>{riad.name}</Title>
                                                <Text style={styles.riadLocation}>
                                                    {riad.city}, {riad.region}
                                                </Text>
                                                <View style={styles.riadStats}>
                                                    <Text style={styles.riadStat}>
                                                        {riad.rooms.length} chambres
                                                    </Text>
                                                    <Text style={styles.riadStat}>
                                                        {riad.price} DH/nuit
                                                    </Text>
                                                    <Text style={styles.riadStat}>
                                                        {riad.rating} ★
                                                    </Text>
                                                </View>
                                            </Card.Content>
                                        </Card>
                                    </TouchableOpacity>
                                ))}

                                <Button
                                    mode="outlined"
                                    icon="plus"
                                    onPress={() => navigation.navigate('AddRiad' as never)}
                                    style={styles.addMoreButton}
                                >
                                    Ajouter un autre Riad
                                </Button>
                            </>
                        )}
                    </Card.Content>
                </Card>

                {/* Dernières réservations */}
                <Card style={styles.card}>
                    <Card.Content>
                        <Title style={styles.cardTitle}>Dernières réservations</Title>

                        {recentBookings.length === 0 ? (
                            <Text style={styles.emptyText}>
                                Aucune réservation récente
                            </Text>
                        ) : (
                            <DataTable>
                                <DataTable.Header>
                                    <DataTable.Title>Client</DataTable.Title>
                                    <DataTable.Title>Dates</DataTable.Title>
                                    <DataTable.Title numeric>Montant</DataTable.Title>
                                    <DataTable.Title>Statut</DataTable.Title>
                                </DataTable.Header>

                                {recentBookings.map((booking: any) => (
                                    <DataTable.Row key={booking.id}>
                                        <DataTable.Cell>{booking.userName}</DataTable.Cell>
                                        <DataTable.Cell>{formatDate(booking.checkInDate)}</DataTable.Cell>
                                        <DataTable.Cell numeric>{booking.totalPrice} DH</DataTable.Cell>
                                        <DataTable.Cell>
                                            <Text
                                                style={{
                                                    "color": getStatusColor(booking.status),
                                                    "fontWeight": '500',
                                                }}
                                            >
                                                {getStatusText(booking.status)}
                                            </Text>
                                        </DataTable.Cell>
                                    </DataTable.Row>
                                ))}
                            </DataTable>
                        )}

                        {bookingsReceived.length > 3 && (
                            <Button
                                mode="text"
                                onPress={() => navigation.navigate('HostBookings' as never)}
                                style={styles.viewAllButton}
                            >
                                Voir toutes les réservations
                            </Button>
                        )}
                    </Card.Content>
                </Card>
            </ScrollView>

            {/* FAB pour les messages */}
            <FAB
                style={styles.fab}
                icon="message"
                label="Messages"
                onPress={() => navigation.navigate('HostMessages' as never)}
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
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: '#666',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#fff',
        elevation: 2,
    },
    welcome: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    avatar: {
        backgroundColor: theme.colors.primary,
    },
    welcomeText: {
        marginLeft: 12,
    },
    hello: {
        fontSize: 14,
        color: '#666',
    },
    name: {
        fontSize: 18,
        marginTop: -4,
        fontWeight: 'bold',
    },
    addButton: {
        paddingHorizontal: 8,
    },
    card: {
        margin: 16,
        marginTop: 8,
        borderRadius: 8,
        elevation: 2,
    },
    cardTitle: {
        fontSize: 18,
        marginBottom: 16,
        fontWeight: 'bold',
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    statItem: {
        width: '48%',
        backgroundColor: '#f8f9fa',
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 12,
    },
    statValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: theme.colors.primary,
        marginBottom: 4,
    },
    statLabel: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
    },
    analyticsButton: {
        marginTop: 8,
    },
    emptyText: {
        textAlign: 'center',
        marginVertical: 16,
        color: '#666',
        fontSize: 16,
    },
    pendingBooking: {
        marginBottom: 12,
    },
    bookingActions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        paddingHorizontal: 16,
        paddingBottom: 8,
    },
    acceptButton: {
        marginRight: 8,
        backgroundColor: '#4CAF50',
    },
    rejectButton: {
        borderColor: theme.colors.error || '#F44336',
    },
    viewAllButton: {
        marginTop: 12,
        alignSelf: 'center',
    },
    emptyRiads: {
        alignItems: 'center',
        padding: 16,
    },
    addRiadButton: {
        marginTop: 16,
    },
    riadCard: {
        marginBottom: 16,
        borderRadius: 8,
        elevation: 1,
    },
    riadImage: {
        height: 140,
        borderTopLeftRadius: 8,
        borderTopRightRadius: 8,
    },
    riadName: {
        fontSize: 16,
        marginTop: 8,
        fontWeight: 'bold',
    },
    riadLocation: {
        fontSize: 14,
        color: '#666',
        marginBottom: 8,
    },
    riadStats: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    riadStat: {
        fontSize: 14,
        fontWeight: '500',
        color: theme.colors.primary,
    },
    addMoreButton: {
        marginTop: 8,
    },
    fab: {
        position: 'absolute',
        margin: 16,
        right: 0,
        bottom: 0,
        backgroundColor: theme.colors.primary,
    },
});

export default HostDashboardScreen;