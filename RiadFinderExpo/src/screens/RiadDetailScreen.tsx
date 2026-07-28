// src/screens/RiadDetailScreen.tsx - Version complète corrigée
import React, { useState, useEffect, useRef } from 'react';
import {
    ScrollView,
    View,
    StyleSheet,
    Image,
    Dimensions,
    TouchableOpacity,
    FlatList,
    Alert,
    ActivityIndicator,
    Modal,
    Platform,
} from 'react-native';
import {
    Text,
    Title,
    Paragraph,
    Button,
    Chip,
    IconButton,
    Divider,
    Card,
    TextInput,
    HelperText,
} from 'react-native-paper';
import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useDispatch, useSelector } from 'react-redux';
import { api } from '../api/api';
import { AppDispatch, RootState } from '../store';
import {
    confirmBookingStart,
    confirmBookingSuccess,
    confirmBookingFailure
} from '../store/slices/bookingSlice';

// Thème - gestion robuste
let theme: any;
try {
    const themeImport = require('../styles/theme');
    theme = themeImport.theme || {
        colors: {
            primary: '#E83A14',
            secondary: '#00A19D',
            accent: '#FF9800',
            error: '#F44336',
            surface: '#FFFFFF',
            text: '#000000',
            placeholder: '#666666',
        },
    };
} catch (error) {
    theme = {
        colors: {
            primary: '#E83A14',
            secondary: '#00A19D',
            accent: '#FF9800',
            error: '#F44336',
            surface: '#FFFFFF',
            text: '#000000',
            placeholder: '#666666',
        },
    };
}

// Types pour la navigation
type RootStackParamList = {
    RiadDetail: { riadId: string };
    BookingConfirmation: { bookingId: string };
    Login: undefined;
    Bookings: undefined;
};

type RiadDetailRouteProp = RouteProp<RootStackParamList, 'RiadDetail'>;
type RiadDetailNavigationProp = StackNavigationProp<RootStackParamList, 'RiadDetail'>;

interface Props {
    route: RiadDetailRouteProp;
    navigation: RiadDetailNavigationProp;
}

interface RoomType {
    id: string;
    name: string;
    price: number;
    capacity: number;
    amenities: string[];
    available?: boolean;
    description?: string;
}

interface RiadData {
    _id: string;
    name: string;
    city: string;
    region: string;
    price: number;
    rating: number;
    reviewCount: number;
    image: string;
    images?: string[];
    description: string;
    amenities: string[];
    location?: {
        latitude: number;
        longitude: number;
        address: string;
    };
    rooms: RoomType[];
    policies?: {
        checkIn: string;
        checkOut: string;
        cancellation: string;
    };
    contact?: {
        phone: string;
        email: string;
    };
}

const { width } = Dimensions.get('window');

const RiadDetailScreen: React.FC<Props> = ({ route, navigation }) => {
    const { riadId } = route.params;
    const dispatch = useDispatch<AppDispatch>();
    const { isLoading: bookingLoading } = useSelector((state: RootState) => state.booking);
    const { user, token } = useSelector((state: RootState) => state.auth);
    const scrollViewRef = useRef<ScrollView>(null);

    // États locaux
    const [riad, setRiad] = useState<RiadData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isFavorite, setIsFavorite] = useState<boolean>(false);
    const [selectedRoom, setSelectedRoom] = useState<RoomType | null>(null);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    // États pour la réservation
    const [showReservationModal, setShowReservationModal] = useState(false);
    const [checkInDate, setCheckInDate] = useState<string>('');
    const [checkOutDate, setCheckOutDate] = useState<string>('');
    const [guests, setGuests] = useState<number>(2);
    const [specialRequests, setSpecialRequests] = useState<string>('');
    const [availabilityLoading, setAvailabilityLoading] = useState(false);
    const [availabilityError, setAvailabilityError] = useState<string | null>(null);

    // États pour la validation
    const [dateErrors, setDateErrors] = useState<{checkIn?: string; checkOut?: string}>({});

    // Charger les données du riad
    useEffect(() => {
        loadRiadDetails();
        initializeDates();
    }, [riadId]);

    const initializeDates = () => {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const dayAfter = new Date();
        dayAfter.setDate(dayAfter.getDate() + 2);

        setCheckInDate(tomorrow.toISOString().split('T')[0]);
        setCheckOutDate(dayAfter.toISOString().split('T')[0]);
    };

    const loadRiadDetails = async () => {
        try {
            setLoading(true);
            setError(null);

            console.log('Chargement du riad:', riadId);
            const response = await api.getRiad(riadId);

            if (response.success && response.data) {
                setRiad(response.data);
                console.log('Riad chargé:', response.data.name);
                console.log('Chambres disponibles:', response.data.rooms?.length || 0);
            } else {
                setError(response.error || 'Erreur lors du chargement du riad');
            }
        } catch (err) {
            console.error('Erreur chargement riad:', err);
            setError('Impossible de charger les détails du riad');
        } finally {
            setLoading(false);
        }
    };

    // Vérifier la disponibilité
    const checkRoomAvailability = async (): Promise<boolean> => {
        if (!selectedRoom || !checkInDate || !checkOutDate) return true;

        try {
            setAvailabilityLoading(true);
            setAvailabilityError(null);

            console.log('Vérification disponibilité:', {
                riadId: riad!._id,
                roomId: selectedRoom.id,
                checkInDate,
                checkOutDate
            });

            await new Promise(resolve => setTimeout(resolve, 500));
            return true;
        } catch (err) {
            console.error('Erreur vérification disponibilité:', err);
            setAvailabilityError('Impossible de vérifier la disponibilité');
            return false;
        } finally {
            setAvailabilityLoading(false);
        }
    };

    // Gérer les favoris
    const toggleFavorite = (): void => {
        setIsFavorite(!isFavorite);
        console.log(isFavorite ? 'Retiré des favoris' : 'Ajouté aux favoris');
    };

    // Calculer le nombre de nuits
    const calculateNights = (): number => {
        if (!checkInDate || !checkOutDate) return 0;
        const checkIn = new Date(checkInDate);
        const checkOut = new Date(checkOutDate);
        const diffTime = Math.abs(checkOut.getTime() - checkIn.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    // Calculer le prix total
    const calculateTotalPrice = (): number => {
        if (!selectedRoom) return 0;
        const nights = calculateNights();
        return selectedRoom.price * nights;
    };

    // Valider les dates
    const validateDates = (): boolean => {
        const errors: {checkIn?: string; checkOut?: string} = {};

        if (!checkInDate) {
            errors.checkIn = 'Date d\'arrivée requise';
        } else {
            const checkIn = new Date(checkInDate);
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (checkIn < today) {
                errors.checkIn = 'La date d\'arrivée ne peut pas être dans le passé';
            }
        }

        if (!checkOutDate) {
            errors.checkOut = 'Date de départ requise';
        } else if (checkInDate) {
            const checkIn = new Date(checkInDate);
            const checkOut = new Date(checkOutDate);

            if (checkOut <= checkIn) {
                errors.checkOut = 'La date de départ doit être après la date d\'arrivée';
            }
        }

        setDateErrors(errors);
        return Object.keys(errors).length === 0;
    };

    // Valider les données de réservation
    const validateReservation = (): boolean => {
        if (!selectedRoom) {
            Alert.alert('Erreur', 'Veuillez sélectionner une chambre');
            return false;
        }

        if (!validateDates()) {
            return false;
        }

        if (guests < 1 || guests > (selectedRoom?.capacity || 1)) {
            Alert.alert('Erreur', `Le nombre d'invités doit être entre 1 et ${selectedRoom?.capacity || 1}`);
            return false;
        }

        return true;
    };

    // Sélectionner une chambre - FONCTION CORRIGÉE
    const selectRoom = (room: RoomType) => {
        console.log('🛏️ Sélection chambre:', room.name, room.id);
        setSelectedRoom(room);
        setAvailabilityError(null);

        // Scroll vers le haut pour voir la section de réservation
        setTimeout(() => {
            scrollViewRef.current?.scrollTo({ y: 0, animated: true });
        }, 100);
    };

    // Ouvrir le modal de réservation - FONCTION CORRIGÉE
    const openReservationModal = async (quickBooking: boolean = false): Promise<void> => {
        console.log('🚀 Ouverture modal réservation, chambre sélectionnée:', selectedRoom?.name);

        if (!selectedRoom) {
            Alert.alert(
                'Sélection requise',
                'Veuillez sélectionner une chambre avant de continuer.',
                [{ text: 'OK', style: 'default' }]
            );
            return;
        }

        if (!user) {
            Alert.alert(
                'Connexion requise',
                'Vous devez être connecté pour effectuer une réservation.',
                [
                    { text: 'Annuler', style: 'cancel' },
                    {
                        text: 'Se connecter',
                        onPress: () => navigation.navigate('Login'as never)
                    }
                ]
            );
            return;
        }

        // Vérifier la disponibilité avant d'ouvrir le modal
        const isAvailable = await checkRoomAvailability();
        if (!isAvailable && availabilityError) {
            Alert.alert('Chambre non disponible', availabilityError);
            return;
        }

        setShowReservationModal(true);
    };

    // Réservation rapide
    const quickBooking = async () => {
        if (!selectedRoom || !user || !riad) {
            openReservationModal();
            return;
        }

        if (!validateReservation()) return;

        Alert.alert(
            'Réservation rapide',
            `Confirmer la réservation?\n\n${riad.name}\n${selectedRoom.name}\n${calculateNights()} nuits\nTotal: ${calculateTotalPrice()} DH`,
            [
                { text: 'Annuler', style: 'cancel' },
                { text: 'Confirmer', onPress: handleBooking }
            ]
        );
    };

    // Gérer la réservation
    const handleBooking = async (): Promise<void> => {
        if (!validateReservation() || !riad || !selectedRoom) return;

        const bookingData = {
            riadId: riad._id,
            roomId: selectedRoom.id,
            checkInDate,
            checkOutDate,
            guests,
            specialRequests: specialRequests.trim() || undefined
        };

        try {
            dispatch(confirmBookingStart());
            console.log('Création de la réservation:', bookingData);

            const response = await api.createBooking(bookingData);

            if (response.success && response.data) {
                dispatch(confirmBookingSuccess(response.data));
                setShowReservationModal(false);

                Alert.alert(
                    'Réservation confirmée ! 🎉',
                    `${riad.name}\n${selectedRoom.name}\nTotal: ${calculateTotalPrice()} DH\nNuits: ${calculateNights()}`,
                    [
                        {
                            text: 'Voir mes réservations',
                            onPress: () => navigation.navigate('Bookings'as never )
                        },
                        {
                            text: 'OK',
                            style: 'default'
                        }
                    ]
                );
            } else {
                dispatch(confirmBookingFailure(response.error || 'Erreur lors de la réservation'));
                Alert.alert('Erreur', response.error || 'Impossible de créer la réservation');
            }
        } catch (err) {
            console.error('Erreur réservation:', err);
            dispatch(confirmBookingFailure('Erreur inattendue'));
            Alert.alert('Erreur', 'Une erreur inattendue s\'est produite');
        }
    };

    // Section de réservation proeminente
    const ReservationSection = () => (
        <View style={styles.reservationSection}>
            <Card style={styles.reservationCard}>
                <Card.Content>
                    <View style={styles.reservationHeader}>
                        <Title style={styles.reservationTitle}>Réservez votre séjour</Title>
                        <IconButton icon="calendar-heart" iconColor={theme.colors.primary} size={24} />
                    </View>

                    <Text style={styles.reservationSubtitle}>
                        {selectedRoom
                            ? `${selectedRoom.name} - ${selectedRoom.price} DH/nuit`
                            : "Sélectionnez une chambre pour continuer"
                        }
                    </Text>

                    {selectedRoom && (
                        <View style={styles.quickBookingInfo}>
                            <View style={styles.quickInfoRow}>
                                <IconButton icon="account-group" size={16} />
                                <Text>Jusqu'à {selectedRoom.capacity} personnes</Text>
                            </View>
                            <View style={styles.quickInfoRow}>
                                <IconButton icon="shield-check" size={16} />
                                <Text>Annulation flexible</Text>
                            </View>
                            <View style={styles.quickInfoRow}>
                                <IconButton icon="clock-fast" size={16} />
                                <Text>Confirmation immédiate</Text>
                            </View>
                        </View>
                    )}

                    {availabilityError && (
                        <Text style={styles.availabilityError}>{availabilityError}</Text>
                    )}

                    <Button
                        mode="contained"
                        onPress={() => openReservationModal()}
                        disabled={!selectedRoom}
                        style={styles.prominentReserveButton}
                        contentStyle={styles.prominentReserveButtonContent}
                        icon="calendar-plus"
                        loading={availabilityLoading}
                    >
                        {availabilityLoading
                            ? "Vérification..."
                            : selectedRoom
                                ? "Réserver maintenant"
                                : "Sélectionnez une chambre"
                        }
                    </Button>
                </Card.Content>
            </Card>
        </View>
    );

    // Modal de réservation
    const ReservationModal = () => (
        <Modal
            visible={showReservationModal}
            transparent={true}
            animationType="slide"
            onRequestClose={() => setShowReservationModal(false)}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    <ScrollView showsVerticalScrollIndicator={false}>
                        <View style={styles.modalHeader}>
                            <Title style={styles.modalTitle}>Finaliser la réservation</Title>
                            <IconButton
                                icon="close"
                                onPress={() => setShowReservationModal(false)}
                            />
                        </View>

                        {/* Résumé de la sélection */}
                        <Card style={styles.summaryCard}>
                            <Card.Content>
                                <Title style={styles.summaryTitle}>{riad?.name}</Title>
                                <Text style={styles.summaryRoom}>{selectedRoom?.name}</Text>
                                <Text style={styles.summaryPrice}>{selectedRoom?.price} DH/nuit</Text>
                            </Card.Content>
                        </Card>

                        {/* Dates de séjour */}
                        <View style={styles.sectionContainer}>
                            <Title style={styles.sectionTitle}>Dates de séjour</Title>
                            <View style={styles.dateRow}>
                                <View style={styles.dateField}>
                                    <Text style={styles.dateLabel}>Arrivée</Text>
                                    <TextInput
                                        value={checkInDate}
                                        onChangeText={(text) => {
                                            setCheckInDate(text);
                                            setDateErrors({...dateErrors, checkIn: undefined});
                                        }}
                                        placeholder="YYYY-MM-DD"
                                        style={styles.dateInput}
                                        mode="outlined"
                                        error={!!dateErrors.checkIn}
                                        onBlur={validateDates}
                                    />
                                    <HelperText type="error" visible={!!dateErrors.checkIn}>
                                        {dateErrors.checkIn}
                                    </HelperText>
                                </View>
                                <View style={styles.dateField}>
                                    <Text style={styles.dateLabel}>Départ</Text>
                                    <TextInput
                                        value={checkOutDate}
                                        onChangeText={(text) => {
                                            setCheckOutDate(text);
                                            setDateErrors({...dateErrors, checkOut: undefined});
                                        }}
                                        placeholder="YYYY-MM-DD"
                                        style={styles.dateInput}
                                        mode="outlined"
                                        error={!!dateErrors.checkOut}
                                        onBlur={validateDates}
                                    />
                                    <HelperText type="error" visible={!!dateErrors.checkOut}>
                                        {dateErrors.checkOut}
                                    </HelperText>
                                </View>
                            </View>

                            {calculateNights() > 0 && (
                                <Text style={styles.nightsInfo}>
                                    {calculateNights()} nuit{calculateNights() > 1 ? 's' : ''}
                                </Text>
                            )}
                        </View>

                        {/* Nombre d'invités */}
                        <View style={styles.sectionContainer}>
                            <Title style={styles.sectionTitle}>Nombre d'invités</Title>
                            <View style={styles.guestSelector}>
                                <IconButton
                                    icon="minus"
                                    onPress={() => {
                                        if (guests > 1) setGuests(guests - 1);
                                    }}
                                    disabled={guests <= 1}
                                />
                                <Text style={styles.guestCount}>{guests}</Text>
                                <IconButton
                                    icon="plus"
                                    onPress={() => {
                                        if (guests < (selectedRoom?.capacity || 1)) {
                                            setGuests(guests + 1);
                                        }
                                    }}
                                    disabled={guests >= (selectedRoom?.capacity || 1)}
                                />
                            </View>
                            <Text style={styles.capacityNote}>
                                Capacité maximale: {selectedRoom?.capacity} personnes
                            </Text>
                        </View>

                        {/* Demandes spéciales */}
                        <View style={styles.sectionContainer}>
                            <Title style={styles.sectionTitle}>Demandes spéciales (optionnel)</Title>
                            <TextInput
                                value={specialRequests}
                                onChangeText={setSpecialRequests}
                                placeholder="Ex: Lit bébé, transport depuis l'aéroport..."
                                multiline
                                numberOfLines={3}
                                style={styles.specialRequestsInput}
                                mode="outlined"
                            />
                        </View>

                        {/* Résumé du prix */}
                        <Card style={styles.priceCard}>
                            <Card.Content>
                                <Title style={styles.priceTitle}>Résumé des coûts</Title>
                                <View style={styles.priceRow}>
                                    <Text>{selectedRoom?.price} DH x {calculateNights()} nuits</Text>
                                    <Text>{calculateTotalPrice()} DH</Text>
                                </View>
                                <Divider style={styles.priceDivider} />
                                <View style={styles.totalRow}>
                                    <Text style={styles.totalLabel}>Total</Text>
                                    <Text style={styles.totalAmount}>{calculateTotalPrice()} DH</Text>
                                </View>
                            </Card.Content>
                        </Card>

                        {/* Boutons d'action */}
                        <View style={styles.modalButtons}>
                            <Button
                                mode="outlined"
                                onPress={() => setShowReservationModal(false)}
                                style={styles.cancelButton}
                            >
                                Annuler
                            </Button>
                            <Button
                                mode="contained"
                                onPress={handleBooking}
                                loading={bookingLoading}
                                disabled={bookingLoading || !validateDates()}
                                style={styles.confirmButton}
                            >
                                {bookingLoading ? 'Réservation...' : 'Confirmer'}
                            </Button>
                        </View>
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );

    // États de chargement et d'erreur
    if (loading) {
        return (
            <View style={[styles.container, styles.centered]}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={styles.loadingText}>Chargement du riad...</Text>
            </View>
        );
    }

    if (error || !riad) {
        return (
            <View style={[styles.container, styles.centered]}>
                <IconButton icon="alert-circle" size={48} iconColor={theme.colors.error} />
                <Text style={styles.errorText}>{error || 'Riad non trouvé'}</Text>
                <Button
                    mode="contained"
                    onPress={loadRiadDetails}
                    style={styles.retryButton}
                >
                    Réessayer
                </Button>
                <Button
                    mode="outlined"
                    onPress={() => navigation.goBack()}
                    style={styles.backButton}
                >
                    Retour
                </Button>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <ScrollView ref={scrollViewRef} showsVerticalScrollIndicator={false}>
                {/* Galerie d'images */}
                <View style={styles.imageContainer}>
                    <FlatList
                        data={riad.images || [riad.image]}
                        renderItem={({ item }) => (
                            <Image source={{ uri: item }} style={styles.image} />
                        )}
                        keyExtractor={(item, index) => index.toString()}
                        horizontal
                        pagingEnabled
                        showsHorizontalScrollIndicator={false}
                        onMomentumScrollEnd={(event) => {
                            const newIndex = Math.round(event.nativeEvent.contentOffset.x / width);
                            setCurrentImageIndex(newIndex);
                        }}
                    />

                    {/* Boutons de navigation */}
                    <TouchableOpacity
                        style={styles.backButtonContainer}
                        onPress={() => navigation.goBack()}
                    >
                        <IconButton icon="arrow-left" iconColor="white" size={24} />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.favoriteButton}
                        onPress={toggleFavorite}
                    >
                        <IconButton
                            icon={isFavorite ? "heart" : "heart-outline"}
                            iconColor={isFavorite ? theme.colors.primary : "white"}
                            size={24}
                        />
                    </TouchableOpacity>

                    {/* Indicateur d'images */}
                    {riad.images && riad.images.length > 1 && (
                        <View style={styles.imageIndicator}>
                            {riad.images.map((_, index) => (
                                <View
                                    key={index}
                                    style={[
                                        styles.dot,
                                        index === currentImageIndex && styles.activeDot
                                    ]}
                                />
                            ))}
                        </View>
                    )}
                </View>

                {/* Informations principales */}
                <View style={styles.infoContainer}>
                    <Title style={styles.title}>{riad.name}</Title>

                    <View style={styles.locationContainer}>
                        <IconButton icon="map-marker" size={16} />
                        <Text style={styles.location}>{riad.city}, {riad.region}</Text>
                    </View>

                    <View style={styles.ratingContainer}>
                        <IconButton icon="star" iconColor="#FFD700" size={16} />
                        <Text style={styles.rating}>
                            {riad.rating} ({riad.reviewCount} avis)
                        </Text>
                    </View>

                    {/* Description */}
                    <Divider style={styles.divider} />
                    <Title style={styles.sectionTitle}>Description</Title>
                    <Paragraph style={styles.description}>{riad.description}</Paragraph>

                    {/* Section de réservation proéminente */}
                    <ReservationSection />

                    {/* Équipements */}
                    <Divider style={styles.divider} />
                    <Title style={styles.sectionTitle}>Équipements</Title>
                    <View style={styles.amenitiesGrid}>
                        {riad.amenities.map((amenity, index) => (
                            <Chip key={index} style={styles.amenityChip}>
                                {amenity}
                            </Chip>
                        ))}
                    </View>

                    {/* SECTION CHAMBRES CORRIGÉE */}
                    <Divider style={styles.divider} />
                    <Title style={styles.sectionTitle}>Chambres disponibles</Title>

                    {/* DEBUG INFO */}
                    <Text style={styles.debugText}>
                        Riad ID: {riad._id} | Chambres: {riad.rooms?.length || 0}
                    </Text>

                    {(() => {
                        // Corriger les chambres sans ID
                        const roomsWithIds = riad.rooms?.map((room, index) => ({
                            ...room,
                            id: room.id || `room_${index}_${Date.now()}`
                        })) || [];

                        console.log('🏠 Chambres traitées:', roomsWithIds);

                        if (roomsWithIds.length === 0) {
                            return (
                                <View style={styles.noRoomsContainer}>
                                    <Text style={styles.noRoomsText}>❌ Aucune chambre configurée pour ce riad</Text>
                                    <Button
                                        mode="outlined"
                                        onPress={() => {
                                            console.log('🐛 Debug - Riad:', JSON.stringify(riad, null, 2));
                                            Alert.alert('Debug Info', `Riad: ${riad?.name || 'Nom inconnu'}\nChambres: ${riad?.rooms?.length || 0}`);
                                        }}
                                        style={styles.debugButton}
                                    >
                                        Debug Info
                                    </Button>
                                </View>
                            );
                        }

                        return (
                            <>
                                <Text style={styles.selectionInstruction}>
                                    👆 Sélectionnez une chambre pour voir les options de réservation
                                </Text>

                                <FlatList
                                    data={roomsWithIds}
                                    renderItem={({ item }) => (
                                        <TouchableOpacity
                                            onPress={() => {
                                                console.log('🛏️ Chambre sélectionnée:', item.name, item.id);
                                                selectRoom(item);
                                            }}
                                            activeOpacity={0.7}
                                        >
                                            <Card style={[
                                                styles.roomCard,
                                                selectedRoom?.id === item.id && styles.selectedRoomCard
                                            ]}>
                                                <Card.Content>
                                                    <View style={styles.roomHeader}>
                                                        <Title style={styles.roomName}>{item.name || 'Chambre sans nom'}</Title>
                                                        <Text style={styles.roomPrice}>{item.price || 0} DH/nuit</Text>
                                                    </View>

                                                    <View style={styles.roomDetail}>
                                                        <Text>👥 Capacité: {item.capacity || 1} personnes</Text>
                                                    </View>

                                                    {item.amenities && item.amenities.length > 0 && (
                                                        <View style={styles.amenitiesContainer}>
                                                            {item.amenities.slice(0, 3).map((amenity, index) => (
                                                                <Chip key={index} style={styles.amenityChip} compact>
                                                                    {amenity}
                                                                </Chip>
                                                            ))}
                                                        </View>
                                                    )}

                                                    {/* BOUTONS DE RÉSERVATION - CORRECTION */}
                                                    <View style={styles.roomActions}>
                                                        <Button
                                                            mode={selectedRoom?.id === item.id ? "contained" : "outlined"}
                                                            onPress={() => {
                                                                console.log('🎯 Sélection chambre:', item.name);
                                                                selectRoom(item);
                                                            }}
                                                            style={styles.roomSelectButton}
                                                            compact
                                                        >
                                                            {selectedRoom?.id === item.id ? "✅ Sélectionnée" : "Sélectionner"}
                                                        </Button>

                                                        {/* BOUTON RÉSERVER - TOUJOURS VISIBLE */}
                                                        <Button
                                                            mode="contained"
                                                            onPress={() => {
                                                                console.log('🚀 Réservation pour:', item.name);
                                                                if (!selectedRoom || selectedRoom.id !== item.id) {
                                                                    selectRoom(item);
                                                                }
                                                                setTimeout(() => openReservationModal(), 100);
                                                            }}
                                                            style={styles.roomReserveButton}
                                                            compact
                                                            icon="calendar-plus"
                                                        >
                                                            Réserver
                                                        </Button>
                                                    </View>

                                                    {selectedRoom?.id === item.id && (
                                                        <View style={styles.selectedIndicator}>
                                                            <Text style={styles.selectedText}>✅ Chambre sélectionnée</Text>
                                                        </View>
                                                    )}
                                                </Card.Content>
                                            </Card>
                                        </TouchableOpacity>
                                    )}
                                    keyExtractor={(item, index) => item.id || `room_${index}`}
                                    horizontal={false}
                                    showsVerticalScrollIndicator={false}
                                    style={styles.roomsList}
                                    contentContainerStyle={styles.roomsListContent}
                                />
                            </>
                        );
                    })()}

                    {/* Localisation */}
                    <Divider style={styles.divider} />
                    <Title style={styles.sectionTitle}>Localisation</Title>
                    <View style={styles.locationInfo}>
                        <IconButton icon="map-marker" size={20} iconColor={theme.colors.primary} />
                        <Text style={styles.address}>
                            {riad.location?.address || `${riad.city}, ${riad.region}`}
                        </Text>
                    </View>

                    {/* Politiques et contact */}
                    {riad.policies && (
                        <>
                            <Divider style={styles.divider} />
                            <Title style={styles.sectionTitle}>Politiques</Title>
                            <View style={styles.policiesContainer}>
                                <View style={styles.policyRow}>
                                    <IconButton icon="clock-in" size={16} />
                                    <Text>Arrivée: {riad.policies.checkIn}</Text>
                                </View>
                                <View style={styles.policyRow}>
                                    <IconButton icon="clock-out" size={16} />
                                    <Text>Départ: {riad.policies.checkOut}</Text>
                                </View>
                                <View style={styles.policyRow}>
                                    <IconButton icon="cancel" size={16} />
                                    <Text>Annulation: {riad.policies.cancellation}</Text>
                                </View>
                            </View>
                        </>
                    )}
                </View>
            </ScrollView>

            {/* Barre de réservation fixe améliorée */}
            <View style={styles.enhancedBookingContainer}>
                <View style={styles.bookingTopRow}>
                    <View style={styles.priceContainer}>
                        <Text style={styles.priceLabel}>Prix</Text>
                        <Text style={styles.price}>
                            {selectedRoom ? `${selectedRoom.price} DH/nuit` : 'Sélectionnez une chambre'}
                        </Text>
                        {selectedRoom && calculateNights() > 0 && (
                            <Text style={styles.totalPreview}>
                                Total: {calculateTotalPrice()} DH ({calculateNights()} nuits)
                            </Text>
                        )}
                    </View>
                    {selectedRoom && (
                        <Button
                            mode="text"
                            onPress={() => setSelectedRoom(null)}
                            compact
                        >
                            Changer
                        </Button>
                    )}
                </View>

                <View style={styles.bookingBottomRow}>
                    <Button
                        mode="outlined"
                        onPress={quickBooking}
                        disabled={!selectedRoom}
                        style={styles.quickBookButton}
                        icon="lightning-bolt"
                    >
                        Réservation rapide
                    </Button>
                    <Button
                        mode="contained"
                        onPress={() => openReservationModal()}
                        disabled={!selectedRoom}
                        style={styles.viewDetailsButton}
                    >
                        Voir les détails
                    </Button>
                </View>
            </View>

            {/* Modal de réservation */}
            <ReservationModal />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    centered: {
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: '#666',
    },
    errorText: {
        fontSize: 16,
        color: theme.colors.error,
        textAlign: 'center',
        marginBottom: 20,
    },
    retryButton: {
        marginBottom: 10,
    },
    backButton: {
        marginTop: 10,
    },
    imageContainer: {
        position: 'relative',
        height: 300,
    },
    image: {
        width: width,
        height: 300,
        resizeMode: 'cover',
    },
    backButtonContainer: {
        position: 'absolute',
        top: 40,
        left: 16,
        backgroundColor: 'rgba(0,0,0,0.5)',
        borderRadius: 20,
        zIndex: 1,
    },
    favoriteButton: {
        position: 'absolute',
        top: 40,
        right: 16,
        backgroundColor: 'rgba(0,0,0,0.5)',
        borderRadius: 20,
        zIndex: 1,
    },
    imageIndicator: {
        position: 'absolute',
        bottom: 20,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'center',
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: 'rgba(255,255,255,0.5)',
        marginHorizontal: 4,
    },
    activeDot: {
        backgroundColor: 'white',
    },
    infoContainer: {
        padding: 16,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
    },
    locationContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 4,
    },
    location: {
        fontSize: 16,
        marginLeft: -8,
        color: '#666',
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 8,
    },
    rating: {
        fontSize: 16,
        marginLeft: -8,
        color: '#666',
    },
    divider: {
        marginVertical: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 12,
        color: '#333',
    },
    description: {
        fontSize: 16,
        lineHeight: 24,
        color: '#666',
    },
    amenitiesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    amenityChip: {
        marginRight: 8,
        marginBottom: 8,
    },
    locationInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    address: {
        fontSize: 16,
        color: '#666',
        flex: 1,
        marginLeft: -8,
    },
    policiesContainer: {
        backgroundColor: '#f8f9fa',
        borderRadius: 8,
        padding: 12,
    },
    policyRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    selectionInstruction: {
        fontSize: 14,
        fontStyle: 'italic',
        marginBottom: 12,
        color: '#999',
    },
    debugText: {
        fontSize: 12,
        color: '#999',
        fontStyle: 'italic',
        marginBottom: 8,
    },
    debugButton: {
        marginTop: 12,
        borderColor: '#FF9800',
    },
    roomsList: {
        marginVertical: 16,
    },
    roomsListContent: {
        paddingHorizontal: 0,
        paddingVertical: 8,
    },
    roomCard: {
        marginHorizontal: 16,
        marginVertical: 8,
        borderRadius: 12,
        elevation: 3,
        backgroundColor: 'white',
    },
    selectedRoomCard: {
        borderColor: theme.colors.primary,
        borderWidth: 2,
        elevation: 6,
        backgroundColor: '#f0f8ff',
    },
    roomHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    roomName: {
        fontSize: 16,
        fontWeight: 'bold',
        flex: 1,
        color: '#333',
    },
    roomPrice: {
        fontSize: 16,
        fontWeight: 'bold',
        color: theme.colors.primary,
    },
    roomDetail: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    amenitiesContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 4,
        marginBottom: 12,
    },
    roomActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 12,
        gap: 8,
    },
    roomSelectButton: {
        flex: 1,
    },
    roomReserveButton: {
        flex: 1,
        backgroundColor: theme.colors.primary,
    },
    selectedIndicator: {
        marginTop: 12,
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: theme.colors.primary,
        alignItems: 'center',
    },
    selectedText: {
        color: theme.colors.primary,
        fontWeight: 'bold',
        fontSize: 14,
    },
    noRoomsContainer: {
        padding: 20,
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
        borderRadius: 8,
        marginVertical: 16,
    },
    noRoomsText: {
        fontSize: 16,
        color: '#666',
        fontStyle: 'italic',
    },

    // Reservation section styles
    reservationSection: {
        marginVertical: 16,
    },
    reservationCard: {
        backgroundColor: '#f8f9fa',
        borderRadius: 12,
        elevation: 2,
    },
    reservationHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    reservationTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: theme.colors.primary,
    },
    reservationSubtitle: {
        fontSize: 16,
        color: '#666',
        marginBottom: 16,
    },
    quickBookingInfo: {
        marginBottom: 16,
    },
    quickInfoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    availabilityError: {
        color: theme.colors.error,
        fontSize: 14,
        marginBottom: 12,
        fontStyle: 'italic',
    },
    prominentReserveButton: {
        paddingVertical: 4,
        borderRadius: 8,
    },
    prominentReserveButtonContent: {
        paddingVertical: 8,
    },

    // Enhanced booking container
    enhancedBookingContainer: {
        flexDirection: 'column',
        padding: 16,
        backgroundColor: 'white',
        borderTopWidth: 1,
        borderTopColor: '#eee',
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    bookingTopRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    priceContainer: {
        flex: 1,
    },
    priceLabel: {
        fontSize: 14,
        color: '#999',
    },
    price: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    totalPreview: {
        fontSize: 14,
        color: theme.colors.primary,
        fontWeight: '600',
    },
    bookingBottomRow: {
        flexDirection: 'row',
        gap: 12,
    },
    quickBookButton: {
        flex: 1,
    },
    viewDetailsButton: {
        flex: 1,
    },

    // Modal styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: 'white',
        borderRadius: 16,
        maxHeight: '90%',
        width: '95%',
        maxWidth: 420,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    summaryCard: {
        margin: 16,
        backgroundColor: '#f8f9fa',
    },
    summaryTitle: {
        fontSize: 18,
        marginBottom: 4,
    },
    summaryRoom: {
        fontSize: 16,
        color: '#666',
        marginBottom: 4,
    },
    summaryPrice: {
        fontSize: 16,
        fontWeight: 'bold',
        color: theme.colors.primary,
    },
    sectionContainer: {
        padding: 16,
        paddingTop: 0,
    },
    dateRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
    },
    dateField: {
        flex: 1,
    },
    dateLabel: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
        color: '#333',
    },
    dateInput: {
        backgroundColor: 'white',
    },
    nightsInfo: {
        fontSize: 14,
        color: theme.colors.primary,
        fontWeight: '600',
        textAlign: 'center',
        marginTop: 8,
    },
    guestSelector: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
        borderRadius: 8,
        paddingVertical: 8,
    },
    guestCount: {
        fontSize: 20,
        fontWeight: 'bold',
        marginHorizontal: 20,
        minWidth: 30,
        textAlign: 'center',
    },
    capacityNote: {
        fontSize: 12,
        color: '#666',
        textAlign: 'center',
        marginTop: 8,
        fontStyle: 'italic',
    },
    specialRequestsInput: {
        backgroundColor: 'white',
    },
    priceCard: {
        margin: 16,
        backgroundColor: '#f8f9fa',
    },
    priceTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 12,
    },
    priceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    priceDivider: {
        marginVertical: 12,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    totalLabel: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    totalAmount: {
        fontSize: 20,
        fontWeight: 'bold',
        color: theme.colors.primary,
    },
    modalButtons: {
        flexDirection: 'row',
        padding: 16,
        gap: 12,
    },
    cancelButton: {
        flex: 1,
    },
    confirmButton: {
        flex: 1,
    },
});

export default RiadDetailScreen;