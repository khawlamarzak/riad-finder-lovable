// src/screens/BookingConfirmationScreen.tsx - Version corrigée
import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import {
    Text,
    Title,
    Button,
    Card,
    Divider,
    Appbar,
    Paragraph,
} from 'react-native-paper';
import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { theme } from '../styles/theme';
import SuccessIcon from '../components/SuccessIcon';

// Type definitions - Utilise any pour éviter les erreurs de typage
type BookingConfirmationRouteProp = RouteProp<any, 'BookingConfirmation'>;
type BookingConfirmationNavigationProp = StackNavigationProp<any>;

interface Props {
    route: BookingConfirmationRouteProp;
    navigation: BookingConfirmationNavigationProp;
}

const BookingConfirmationScreen: React.FC<Props> = ({ route, navigation }) => {
    const { bookingId } = route.params;

    // Get booking information from Redux
    const booking = useSelector((state: RootState) =>
        state.booking.bookings.find(b => b.id === bookingId)
    );

    if (!booking) {
        return (
            <View style={[styles.container, styles.centered]}>
                <Appbar.Header>
                    <Appbar.Content title="Confirmation" />
                </Appbar.Header>
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>Réservation non trouvée</Text>
                    <Button
                        mode="contained"
                        onPress={() => (navigation as any).navigate('Main')}
                        style={styles.button}
                    >
                        Retour à l'accueil
                    </Button>
                </View>
            </View>
        );
    }

    const formatDate = (dateString: string) => {
        const options: Intl.DateTimeFormatOptions = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };
        return new Date(dateString).toLocaleDateString('fr-FR', options);
    };

    const navigateToBookings = () => {
        // Navigation sécurisée vers l'écran principal
        (navigation as any).navigate('Main');
    };

    const navigateToHome = () => {
        // Navigation sécurisée vers l'écran principal
        (navigation as any).navigate('Main');
    };

    return (
        <View style={styles.container}>
            <Appbar.Header>
                <Appbar.Content title="Confirmation" />
            </Appbar.Header>

            <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollViewContent}>
                {/* Section succès avec animation */}
                <View style={styles.successContainer}>
                    <SuccessIcon />

                    <Title style={styles.successTitle}>
                        Réservation confirmée ! 🎉
                    </Title>

                    <Paragraph style={styles.successMessage}>
                        Votre réservation a bien été enregistrée. Un email de confirmation sera envoyé à l'adresse fournie.
                    </Paragraph>
                </View>

                {/* Détails de la réservation */}
                <Card style={styles.card}>
                    <Card.Content>
                        <Title style={styles.cardTitle}>Détails de la réservation</Title>

                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Numéro de réservation:</Text>
                            <Text style={styles.detailValue}>{booking.id}</Text>
                        </View>

                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Statut:</Text>
                            <Text style={[styles.detailValue, styles.statusText]}>
                                {booking.status === 'confirmed' ? 'Confirmée' :
                                    booking.status === 'pending' ? 'En attente' :
                                        booking.status === 'cancelled' ? 'Annulée' :
                                            booking.status === 'completed' ? 'Terminée' : booking.status}
                            </Text>
                        </View>

                        <Divider style={styles.divider} />

                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Riad:</Text>
                            <Text style={styles.detailValue}>{booking.riadName}</Text>
                        </View>

                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Chambre:</Text>
                            <Text style={styles.detailValue}>{booking.roomName}</Text>
                        </View>

                        <Divider style={styles.divider} />

                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Arrivée:</Text>
                            <Text style={styles.detailValue}>{formatDate(booking.checkInDate)}</Text>
                        </View>

                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Départ:</Text>
                            <Text style={styles.detailValue}>{formatDate(booking.checkOutDate)}</Text>
                        </View>

                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Nombre de personnes:</Text>
                            <Text style={styles.detailValue}>{booking.guests}</Text>
                        </View>

                        <Divider style={styles.divider} />

                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Prix par nuit:</Text>
                            <Text style={styles.detailValue}>{booking.price} DH</Text>
                        </View>

                        <View style={styles.totalRow}>
                            <Text style={styles.totalLabel}>Total:</Text>
                            <Text style={styles.totalValue}>{booking.totalPrice} DH</Text>
                        </View>
                    </Card.Content>
                </Card>

                {/* Informations supplémentaires */}
                <Card style={styles.card}>
                    <Card.Content>
                        <Title style={styles.cardTitle}>Informations importantes</Title>

                        <View style={styles.infoItem}>
                            <Text style={styles.infoTitle}>📧 Email de confirmation</Text>
                            <Text style={styles.infoText}>
                                Vous recevrez un email avec tous les détails de votre réservation et les informations de contact du riad.
                            </Text>
                        </View>

                        <View style={styles.infoItem}>
                            <Text style={styles.infoTitle}>🏛️ À propos du riad</Text>
                            <Text style={styles.infoText}>
                                Votre riad vous contactera 24-48h avant votre arrivée pour organiser l'accueil et vous donner des conseils locaux.
                            </Text>
                        </View>

                        <View style={styles.infoItem}>
                            <Text style={styles.infoTitle}>🗺️ Localisation</Text>
                            <Text style={styles.infoText}>
                                Les riads se trouvent souvent dans les médinas. Nous vous recommandons d'arriver en journée pour faciliter l'accès.
                            </Text>
                        </View>
                    </Card.Content>
                </Card>

                {/* Boutons d'action */}
                <View style={styles.buttonContainer}>
                    <Button
                        mode="contained"
                        onPress={navigateToBookings}
                        style={styles.button}
                        icon="calendar-check"
                    >
                        Voir mes réservations
                    </Button>

                    <Button
                        mode="outlined"
                        onPress={navigateToHome}
                        style={styles.button}
                        icon="home"
                    >
                        Retour à l'accueil
                    </Button>
                </View>

                {/* Espace en bas pour éviter que le contenu soit coupé */}
                <View style={styles.bottomSpacing} />
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    scrollView: {
        flex: 1,
    },
    scrollViewContent: {
        paddingBottom: 20,
    },
    centered: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    errorText: {
        fontSize: 18,
        color: theme.colors.error,
        marginBottom: 20,
        textAlign: 'center',
    },
    successContainer: {
        alignItems: 'center',
        paddingVertical: 32,
        paddingHorizontal: 16,
        backgroundColor: 'white',
        marginHorizontal: 16,
        marginTop: 16,
        borderRadius: 12,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    successTitle: {
        fontSize: 24,
        textAlign: 'center',
        marginBottom: 12,
        marginTop: 16,
        color: theme.colors.primary,
        fontWeight: 'bold',
    },
    successMessage: {
        fontSize: 16,
        textAlign: 'center',
        color: '#666',
        lineHeight: 22,
    },
    card: {
        margin: 16,
        borderRadius: 12,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    cardTitle: {
        fontSize: 18,
        marginBottom: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
        paddingVertical: 4,
    },
    detailLabel: {
        fontSize: 16,
        color: '#666',
        flex: 1,
    },
    detailValue: {
        fontSize: 16,
        fontWeight: '500',
        color: '#333',
        flex: 1,
        textAlign: 'right',
    },
    statusText: {
        color: theme.colors.primary,
        fontWeight: 'bold',
    },
    divider: {
        marginVertical: 12,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 2,
        borderTopColor: theme.colors.primary,
    },
    totalLabel: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
    },
    totalValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: theme.colors.primary,
    },
    infoItem: {
        marginBottom: 16,
    },
    infoTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 4,
    },
    infoText: {
        fontSize: 14,
        color: '#666',
        lineHeight: 20,
    },
    buttonContainer: {
        marginHorizontal: 16,
        marginTop: 8,
    },
    button: {
        marginBottom: 12,
        paddingVertical: 12,
        borderRadius: 8,
    },
    bottomSpacing: {
        height: 20,
    },
});

export default BookingConfirmationScreen;