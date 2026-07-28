// src/screens/host/HostBookingsScreen.tsx
import React, { useEffect, useState } from 'react';
import {
    View,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Alert,
} from 'react-native';
import {
    Text,
    Title,
    Card,
    Badge,
    Button,
    Divider,
    ActivityIndicator,
    Searchbar,
    Menu,
    IconButton,
    List,
    Avatar,
} from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { AppDispatch, RootState } from '../../store';
import {
    loadBookingsStart,
    loadBookingsSuccess,
    updateBookingStatusStart,
    updateBookingStatusSuccess,
} from '../../store/slices/hostSlice';
import { theme, commonStyles } from '../../styles/theme';

type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

// Interface pour une réservation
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

const HostBookingsScreen: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigation = useNavigation();

    const { bookingsReceived, isLoading, riads } = useSelector(
        (state: RootState) => state.host
    );

    // État local
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<BookingStatus | 'all'>('all');
    const [menuVisible, setMenuVisible] = useState(false);
    const [selectedBookingMenu, setSelectedBookingMenu] = useState<string | null>(null);

    // Charger les réservations
    useEffect(() => {
        dispatch(loadBookingsStart());

        // Simuler le chargement des données avec types explicites
        setTimeout(() => {
            const fakeBookings: Booking[] = [
                {
                    id: '1',
                    riadId: 'riad1',
                    roomId: 'room1',
                    userName: 'Sophie Martin',
                    userEmail: 'sophie.martin@example.com',
                    checkInDate: '2025-06-10',
                    checkOutDate: '2025-06-15',
                    guests: 2,
                    totalPrice: 750,
                    status: 'pending',
                    createdAt: '2025-05-20T14:23:45',
                },
                {
                    id: '2',
                    riadId: 'riad1',
                    roomId: 'room2',
                    userName: 'Thomas Dupont',
                    userEmail: 'thomas.dupont@example.com',
                    checkInDate: '2025-07-20',
                    checkOutDate: '2025-07-25',
                    guests: 3,
                    totalPrice: 1200,
                    status: 'confirmed',
                    createdAt: '2025-05-15T09:12:34',
                },
                {
                    id: '3',
                    riadId: 'riad2',
                    roomId: 'room1',
                    userName: 'Emma Laurent',
                    userEmail: 'emma.laurent@example.com',
                    checkInDate: '2025-05-25',
                    checkOutDate: '2025-05-30',
                    guests: 2,
                    totalPrice: 900,
                    status: 'completed',
                    createdAt: '2025-04-12T11:45:22',
                },
                {
                    id: '4',
                    riadId: 'riad1',
                    roomId: 'room1',
                    userName: 'Lucas Bernard',
                    userEmail: 'lucas.bernard@example.com',
                    checkInDate: '2025-08-15',
                    checkOutDate: '2025-08-20',
                    guests: 4,
                    totalPrice: 1500,
                    status: 'cancelled',
                    createdAt: '2025-05-10T16:30:12',
                },
            ];

            dispatch(loadBookingsSuccess(fakeBookings));
        }, 1000);
    }, [dispatch]);

    // Filtrer les réservations
    const filteredBookings = bookingsReceived.filter(booking => {
        const matchesSearch = booking.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            booking.userEmail.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === 'all' || booking.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    // Formater une date
    const formatDate = (dateString: string) => {
        const options: Intl.DateTimeFormatOptions = {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        };
        return new Date(dateString).toLocaleDateString('fr-FR', options);
    };

    // Obtenir la couleur du statut
    const getStatusColor = (status: BookingStatus) => {
        switch (status) {
            case 'pending': return theme.colors.accent;
            case 'confirmed': return theme.colors.primary;
            case 'completed': return 'green';
            case 'cancelled': return theme.colors.error;
            default: return theme.colors.primary;
        }
    };

    // Obtenir le texte du statut
    const getStatusText = (status: BookingStatus) => {
        switch (status) {
            case 'pending': return 'En attente';
            case 'confirmed': return 'Confirmée';
            case 'completed': return 'Terminée';
            case 'cancelled': return 'Annulée';
            default: return status;
        }
    };

    // Changer le statut d'une réservation
    const handleStatusChange = (bookingId: string, newStatus: BookingStatus) => {
        dispatch(updateBookingStatusStart());

        // Fermer le menu
        setSelectedBookingMenu(null);

        // Simuler l'appel API
        setTimeout(() => {
            dispatch(updateBookingStatusSuccess({id: bookingId, status: newStatus}));

            const statusText = getStatusText(newStatus);
            Alert.alert('Succès', `La réservation a été ${statusText.toLowerCase()}.`);
        }, 1000);
    };

    // Confirmer l'action avec un dialogue
    const confirmStatusChange = (bookingId: string, newStatus: BookingStatus, userName: string) => {
        const actionText = getStatusText(newStatus).toLowerCase();

        Alert.alert(
            'Confirmer l\'action',
            `Êtes-vous sûr de vouloir ${actionText === 'confirmée' ? 'confirmer' : actionText === 'annulée' ? 'annuler' : 'marquer comme terminée'} la réservation de ${userName} ?`,
            [
                { text: 'Non', style: 'cancel' },
                {
                    text: 'Oui',
                    onPress: () => handleStatusChange(bookingId, newStatus),
                },
            ]
        );
    };

    // Calculer les statistiques
    const stats = {
        total: bookingsReceived.length,
        pending: bookingsReceived.filter(b => b.status === 'pending').length,
        confirmed: bookingsReceived.filter(b => b.status === 'confirmed').length,
        completed: bookingsReceived.filter(b => b.status === 'completed').length,
    };

    // Rendu d'une réservation
    const renderBookingItem = ({ item }: { item: Booking }) => {
        const riad = riads.find(r => r.id === item.riadId);
        const room = riad?.rooms.find(r => r.id === item.roomId);

        return (
            <Card style={styles.bookingCard}>
                <Card.Content>
                    <View style={styles.bookingHeader}>
                        <View style={styles.userInfo}>
                            <Avatar.Text
                                size={40}
                                label={item.userName.split(' ').map(n => n[0]).join('')}
                            />
                            <View style={styles.userDetails}>
                                <Title style={styles.userName}>{item.userName}</Title>
                                <Text style={styles.userEmail}>{item.userEmail}</Text>
                            </View>
                        </View>

                        <Menu
                            visible={selectedBookingMenu === item.id}
                            onDismiss={() => setSelectedBookingMenu(null)}
                            anchor={
                                <IconButton
                                    icon="dots-vertical"
                                    onPress={() => setSelectedBookingMenu(item.id)}
                                />
                            }
                        >
                            {item.status === 'pending' && (
                                <>
                                    <Menu.Item
                                        leadingIcon="check"
                                        onPress={() => confirmStatusChange(item.id, 'confirmed', item.userName)}
                                        title="Confirmer"
                                    />
                                    <Menu.Item
                                        leadingIcon="close"
                                        onPress={() => confirmStatusChange(item.id, 'cancelled', item.userName)}
                                        title="Refuser"
                                    />
                                </>
                            )}

                            {item.status === 'confirmed' && (
                                <>
                                    <Menu.Item
                                        leadingIcon="check-all"
                                        onPress={() => confirmStatusChange(item.id, 'completed', item.userName)}
                                        title="Marquer terminée"
                                    />
                                    <Menu.Item
                                        leadingIcon="close"
                                        onPress={() => confirmStatusChange(item.id, 'cancelled', item.userName)}
                                        title="Annuler"
                                    />
                                </>
                            )}

                            <Menu.Item
                                leadingIcon="message"
                                onPress={() => {
                                    setSelectedBookingMenu(null);
                                    // Navigation vers les messages
                                    navigation.navigate('HostMessages' as never, {
                                        userId: item.userEmail
                                    } as never);
                                }}
                                title="Envoyer un message"
                            />
                        </Menu>
                    </View>

                    <View style={styles.bookingInfo}>
                        <View style={styles.statusContainer}>
                            <Badge style={{ backgroundColor: getStatusColor(item.status) }}>
                                {getStatusText(item.status)}
                            </Badge>
                            <Text style={styles.bookingDate}>
                                Réservé le {formatDate(item.createdAt)}
                            </Text>
                        </View>
                    </View>

                    <Divider style={styles.divider} />

                    <View style={styles.stayDetails}>
                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Riad:</Text>
                            <Text style={styles.detailValue}>{riad?.name || 'Riad inconnu'}</Text>
                        </View>

                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Chambre:</Text>
                            <Text style={styles.detailValue}>{room?.name || 'Chambre inconnue'}</Text>
                        </View>

                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Dates:</Text>
                            <Text style={styles.detailValue}>
                                {formatDate(item.checkInDate)} - {formatDate(item.checkOutDate)}
                            </Text>
                        </View>

                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Personnes:</Text>
                            <Text style={styles.detailValue}>{item.guests}</Text>
                        </View>

                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Total:</Text>
                            <Text style={[styles.detailValue, styles.priceValue]}>
                                {item.totalPrice} DH
                            </Text>
                        </View>
                    </View>

                    {/* Actions rapides pour les réservations en attente */}
                    {item.status === 'pending' && (
                        <View style={styles.quickActions}>
                            <Button
                                mode="contained"
                                compact
                                onPress={() => confirmStatusChange(item.id, 'confirmed', item.userName)}
                                style={styles.confirmButton}
                            >
                                Confirmer
                            </Button>
                            <Button
                                mode="outlined"
                                compact
                                onPress={() => confirmStatusChange(item.id, 'cancelled', item.userName)}
                                style={styles.rejectButton}
                            >
                                Refuser
                            </Button>
                        </View>
                    )}
                </Card.Content>
            </Card>
        );
    };

    if (isLoading) {
        return (
            <View style={[styles.container, styles.centered]}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={styles.loadingText}>Chargement des réservations...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* En-tête avec statistiques */}
            <Card style={styles.statsCard}>
                <Card.Content>
                    <Title style={styles.statsTitle}>Réservations</Title>
                    <View style={styles.statsGrid}>
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{stats.total}</Text>
                            <Text style={styles.statLabel}>Total</Text>
                        </View>
                        <View style={styles.statItem}>
                            <Text style={[styles.statValue, { color: theme.colors.accent }]}>
                                {stats.pending}
                            </Text>
                            <Text style={styles.statLabel}>En attente</Text>
                        </View>
                        <View style={styles.statItem}>
                            <Text style={[styles.statValue, { color: theme.colors.primary }]}>
                                {stats.confirmed}
                            </Text>
                            <Text style={styles.statLabel}>Confirmées</Text>
                        </View>
                        <View style={styles.statItem}>
                            <Text style={[styles.statValue, { color: 'green' }]}>
                                {stats.completed}
                            </Text>
                            <Text style={styles.statLabel}>Terminées</Text>
                        </View>
                    </View>
                </Card.Content>
            </Card>

            {/* Barre de recherche et filtres */}
            <View style={styles.filterContainer}>
                <Searchbar
                    placeholder="Rechercher par nom ou email..."
                    onChangeText={setSearchQuery}
                    value={searchQuery}
                    style={styles.searchbar}
                />

                <Menu
                    visible={menuVisible}
                    onDismiss={() => setMenuVisible(false)}
                    anchor={
                        <Button
                            mode="outlined"
                            onPress={() => setMenuVisible(true)}
                            style={styles.filterButton}
                        >
                            Filtrer: {statusFilter === 'all' ? 'Tous' : getStatusText(statusFilter as BookingStatus)}
                        </Button>
                    }
                >
                    <Menu.Item
                        onPress={() => {
                            setStatusFilter('all');
                            setMenuVisible(false);
                        }}
                        title="Toutes les réservations"
                        leadingIcon="format-list-bulleted"
                    />
                    <Menu.Item
                        onPress={() => {
                            setStatusFilter('pending');
                            setMenuVisible(false);
                        }}
                        title="En attente"
                        leadingIcon="clock-outline"
                    />
                    <Menu.Item
                        onPress={() => {
                            setStatusFilter('confirmed');
                            setMenuVisible(false);
                        }}
                        title="Confirmées"
                        leadingIcon="check-circle-outline"
                    />
                    <Menu.Item
                        onPress={() => {
                            setStatusFilter('completed');
                            setMenuVisible(false);
                        }}
                        title="Terminées"
                        leadingIcon="check-all"
                    />
                    <Menu.Item
                        onPress={() => {
                            setStatusFilter('cancelled');
                            setMenuVisible(false);
                        }}
                        title="Annulées"
                        leadingIcon="close-circle-outline"
                    />
                </Menu>
            </View>

            {/* Liste des réservations */}
            {filteredBookings.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>
                        {searchQuery || statusFilter !== 'all'
                            ? 'Aucune réservation ne correspond à vos critères'
                            : 'Vous n\'avez pas encore reçu de réservation'}
                    </Text>
                    {!searchQuery && statusFilter === 'all' && (
                        <Button
                            mode="contained"
                            onPress={() => navigation.navigate('AddRiad' as never)}
                            style={styles.addRiadButton}
                        >
                            Ajouter un riad
                        </Button>
                    )}
                </View>
            ) : (
                <FlatList
                    data={filteredBookings}
                    renderItem={renderBookingItem}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.listContainer}
                    showsVerticalScrollIndicator={false}
                />
            )}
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
    },
    statsCard: {
        margin: 16,
        borderRadius: 8,
    },
    statsTitle: {
        fontSize: 20,
        marginBottom: 16,
        textAlign: 'center',
    },
    statsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-around',
    },
    statItem: {
        alignItems: 'center',
    },
    statValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: theme.colors.primary,
    },
    statLabel: {
        fontSize: 12,
        color: theme.colors.placeholder,
        marginTop: 4,
    },
    filterContainer: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        paddingBottom: 8,
        gap: 12,
    },
    searchbar: {
        flex: 1,
    },
    filterButton: {
        alignSelf: 'center',
    },
    listContainer: {
        paddingBottom: 16,
    },
    bookingCard: {
        margin: 16,
        marginVertical: 8,
        borderRadius: 8,
    },
    bookingHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    userDetails: {
        marginLeft: 12,
        flex: 1,
    },
    userName: {
        fontSize: 16,
        marginBottom: 2,
    },
    userEmail: {
        fontSize: 14,
        color: theme.colors.placeholder,
    },
    bookingInfo: {
        marginBottom: 12,
    },
    statusContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    bookingDate: {
        fontSize: 12,
        color: theme.colors.placeholder,
    },
    divider: {
        marginVertical: 12,
    },
    stayDetails: {
        marginBottom: 12,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 6,
    },
    detailLabel: {
        fontSize: 14,
        color: theme.colors.placeholder,
    },
    detailValue: {
        fontSize: 14,
        fontWeight: '500',
    },
    priceValue: {
        color: theme.colors.primary,
        fontWeight: 'bold',
    },
    quickActions: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginTop: 16,
    },
    confirmButton: {
        backgroundColor: 'green',
        flex: 1,
        marginRight: 8,
    },
    rejectButton: {
        borderColor: theme.colors.error,
        flex: 1,
        marginLeft: 8,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 32,
    },
    emptyText: {
        fontSize: 16,
        textAlign: 'center',
        color: theme.colors.placeholder,
        marginBottom: 24,
    },
    addRiadButton: {
        paddingHorizontal: 24,
    },
});

export default HostBookingsScreen;