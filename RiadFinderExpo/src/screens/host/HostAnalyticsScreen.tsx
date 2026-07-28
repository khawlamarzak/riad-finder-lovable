// src/screens/host/HostAnalyticsScreen.tsx
import React, { useEffect, useState } from 'react';
import {
    View,
    StyleSheet,
    ScrollView,
    Dimensions,
} from 'react-native';
import {
    Text,
    Title,
    Card,
    ActivityIndicator,
    SegmentedButtons,
    DataTable,
} from 'react-native-paper';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { theme, commonStyles } from '../../styles/theme';

const { width: screenWidth } = Dimensions.get('window');

const HostAnalyticsScreen: React.FC = () => {
    const { bookingsReceived, earnings, riads } = useSelector(
        (state: RootState) => state.host
    );

    const [period, setPeriod] = useState('month');
    const [isLoading, setIsLoading] = useState(true);

    // Simuler le chargement des données
    useEffect(() => {
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 1000);

        // Cleanup function
        return () => {
            timer && clearTimeout(timer);
        };
    }, []);




    // Calculer les données pour les graphiques
    const getRevenueData = () => {
        // Simuler des données de revenus sur 6 mois
        return {
            labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin'],
            datasets: [{
                data: [3200, 4500, 3800, 5200, 4100, 4800],
                color: (opacity = 1) => `rgba(232, 58, 20, ${opacity})`,
                strokeWidth: 2,
            }],
        };
    };

    const getBookingsData = () => {
        // Simuler des données de réservations par mois
        return {
            labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin'],
            datasets: [{
                data: [8, 12, 10, 15, 11, 14],
            }],
        };
    };

    const getRiadPerformanceData = () => {
        // Données de performance par riad
        return riads.map((riad, index) => ({
            name: riad.name.substring(0, 10) + (riad.name.length > 10 ? '...' : ''),
            bookings: Math.floor(Math.random() * 20) + 5,
            revenue: Math.floor(Math.random() * 5000) + 2000,
            color: index === 0 ? theme.colors.primary :
                index === 1 ? theme.colors.accent :
                    '#' + Math.floor(Math.random()*16777215).toString(16),
            legendFontColor: theme.colors.text,
            legendFontSize: 12,
        }));
    };

    // Calculer les métriques clés
    const calculateMetrics = () => {
        const totalBookings = bookingsReceived.length;
        const confirmedBookings = bookingsReceived.filter(b => b.status === 'confirmed').length;
        const cancelledBookings = bookingsReceived.filter(b => b.status === 'cancelled').length;
        const completedBookings = bookingsReceived.filter(b => b.status === 'completed').length;

        const occupancyRate = totalBookings > 0 ? (confirmedBookings + completedBookings) / totalBookings * 100 : 0;
        const cancellationRate = totalBookings > 0 ? cancelledBookings / totalBookings * 100 : 0;
        const averageBookingValue = totalBookings > 0 ?
            bookingsReceived.reduce((sum, b) => sum + b.totalPrice, 0) / totalBookings : 0;

        return {
            totalBookings,
            confirmedBookings,
            cancelledBookings,
            completedBookings,
            occupancyRate: occupancyRate.toFixed(1),
            cancellationRate: cancellationRate.toFixed(1),
            averageBookingValue: Math.round(averageBookingValue),
        };
    };

    const metrics = calculateMetrics();
    const riadPerformanceData = getRiadPerformanceData();

    if (isLoading) {
        return (
            <View style={[styles.container, styles.centered]}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={styles.loadingText}>Chargement des statistiques...</Text>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            {/* Sélecteur de période */}
            <Card style={styles.card}>
                <Card.Content>
                    <SegmentedButtons
                        value={period}
                        onValueChange={setPeriod}
                        buttons={[
                            { value: 'week', label: 'Semaine' },
                            { value: 'month', label: 'Mois' },
                            { value: 'year', label: 'Année' },
                        ]}
                    />
                </Card.Content>
            </Card>

            {/* Métriques principales */}
            <Card style={styles.card}>
                <Card.Content>
                    <Title style={styles.sectionTitle}>Métriques clés</Title>

                    <View style={styles.metricsGrid}>
                        <View style={styles.metricItem}>
                            <Text style={styles.metricValue}>{earnings.thisMonth} DH</Text>
                            <Text style={styles.metricLabel}>Revenus ce mois</Text>
                        </View>

                        <View style={styles.metricItem}>
                            <Text style={styles.metricValue}>{metrics.totalBookings}</Text>
                            <Text style={styles.metricLabel}>Total réservations</Text>
                        </View>

                        <View style={styles.metricItem}>
                            <Text style={styles.metricValue}>{metrics.occupancyRate}%</Text>
                            <Text style={styles.metricLabel}>Taux d'occupation</Text>
                        </View>

                        <View style={styles.metricItem}>
                            <Text style={styles.metricValue}>{metrics.averageBookingValue} DH</Text>
                            <Text style={styles.metricLabel}>Panier moyen</Text>
                        </View>
                    </View>
                </Card.Content>
            </Card>

            {/* Graphique des revenus */}
            <Card style={styles.card}>
                <Card.Content>
                    <Title style={styles.sectionTitle}>Évolution des revenus</Title>
                    <LineChart
                        data={getRevenueData()}
                        width={screenWidth - 64}
                        height={220}
                        yAxisLabel=""
                        yAxisSuffix=" DH"
                        yAxisInterval={1}
                        chartConfig={{
                            backgroundColor: theme.colors.surface,
                            backgroundGradientFrom: theme.colors.surface,
                            backgroundGradientTo: theme.colors.surface,
                            decimalPlaces: 0,
                            color: (opacity = 1) => `rgba(232, 58, 20, ${opacity})`,
                            labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                            style: {
                                borderRadius: 16,
                            },
                            propsForDots: {
                                r: '6',
                                strokeWidth: '2',
                                stroke: theme.colors.primary,
                            },
                        }}
                        bezier
                        style={styles.chart}
                    />
                </Card.Content>
            </Card>

            {/* Graphique des réservations */}
            <Card style={styles.card}>
                <Card.Content>
                    <Title style={styles.sectionTitle}>Réservations par mois</Title>
                    <BarChart
                        data={getBookingsData()}
                        width={screenWidth - 64}
                        height={220}
                        yAxisLabel=""
                        yAxisSuffix=""
                        chartConfig={{
                            backgroundColor: theme.colors.surface,
                            backgroundGradientFrom: theme.colors.surface,
                            backgroundGradientTo: theme.colors.surface,
                            decimalPlaces: 0,
                            color: (opacity = 1) => `rgba(0, 161, 157, ${opacity})`,
                            labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                            style: {
                                borderRadius: 16,
                            },
                        }}
                        style={styles.chart}
                    />
                </Card.Content>
            </Card>

            {/* Performance par riad */}
            {riads.length > 0 && (
                <Card style={styles.card}>
                    <Card.Content>
                        <Title style={styles.sectionTitle}>Performance par riad</Title>

                        <DataTable>
                            <DataTable.Header>
                                <DataTable.Title>Riad</DataTable.Title>
                                <DataTable.Title numeric>Réservations</DataTable.Title>
                                <DataTable.Title numeric>Revenus</DataTable.Title>
                            </DataTable.Header>

                            {riadPerformanceData.map((riad, index) => (
                                <DataTable.Row key={index}>
                                    <DataTable.Cell>{riad.name}</DataTable.Cell>
                                    <DataTable.Cell numeric>{riad.bookings}</DataTable.Cell>
                                    <DataTable.Cell numeric>{riad.revenue} DH</DataTable.Cell>
                                </DataTable.Row>
                            ))}
                        </DataTable>
                    </Card.Content>
                </Card>
            )}

            {/* Répartition des statuts */}
            <Card style={styles.card}>
                <Card.Content>
                    <Title style={styles.sectionTitle}>Répartition des réservations</Title>

                    <View style={styles.statusGrid}>
                        <View style={styles.statusItem}>
                            <View style={[styles.statusDot, { backgroundColor: theme.colors.primary }]} />
                            <Text style={styles.statusText}>
                                Confirmées: {metrics.confirmedBookings}
                            </Text>
                        </View>

                        <View style={styles.statusItem}>
                            <View style={[styles.statusDot, { backgroundColor: theme.colors.accent }]} />
                            <Text style={styles.statusText}>
                                En attente: {bookingsReceived.filter(b => b.status === 'pending').length}
                            </Text>
                        </View>

                        <View style={styles.statusItem}>
                            <View style={[styles.statusDot, { backgroundColor: 'green' }]} />
                            <Text style={styles.statusText}>
                                Terminées: {metrics.completedBookings}
                            </Text>
                        </View>

                        <View style={styles.statusItem}>
                            <View style={[styles.statusDot, { backgroundColor: theme.colors.error }]} />
                            <Text style={styles.statusText}>
                                Annulées: {metrics.cancelledBookings}
                            </Text>
                        </View>
                    </View>
                </Card.Content>
            </Card>

            {/* Conseils d'amélioration */}
            <Card style={styles.card}>
                <Card.Content>
                    <Title style={styles.sectionTitle}>Conseils d'amélioration</Title>

                    <View style={styles.tipsContainer}>
                        {parseFloat(metrics.cancellationRate) > 10 && (
                            <View style={styles.tipItem}>
                                <Text style={styles.tipIcon}>⚠️</Text>
                                <Text style={styles.tipText}>
                                    Votre taux d'annulation ({metrics.cancellationRate}%) est élevé.
                                    Considérez améliorer vos descriptions ou photos.
                                </Text>
                            </View>
                        )}

                        {parseFloat(metrics.occupancyRate) < 60 && (
                            <View style={styles.tipItem}>
                                <Text style={styles.tipIcon}>📈</Text>
                                <Text style={styles.tipText}>
                                    Votre taux d'occupation ({metrics.occupancyRate}%) peut être amélioré.
                                    Essayez d'ajuster vos prix ou d'améliorer votre visibilité.
                                </Text>
                            </View>
                        )}

                        {riads.length === 1 && (
                            <View style={styles.tipItem}>
                                <Text style={styles.tipIcon}>🏠</Text>
                                <Text style={styles.tipText}>
                                    Considérez ajouter plus de riads pour diversifier vos revenus.
                                </Text>
                            </View>
                        )}
                    </View>
                </Card.Content>
            </Card>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
  
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
    },
    card: {
        margin: 16,
        marginVertical: 8,
        borderRadius: 8,
    },
    sectionTitle: {
        fontSize: 18,
        marginBottom: 16,
    },
    metricsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    metricItem: {
        width: '48%',
        backgroundColor: '#f8f9fa',
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 12,
    },
    metricValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: theme.colors.primary,
        marginBottom: 4,
    },
    metricLabel: {
        fontSize: 12,
        color: theme.colors.placeholder,
        textAlign: 'center',
    },
    chart: {
        marginVertical: 8,
        borderRadius: 16,
    },
    statusGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    statusItem: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '48%',
        marginBottom: 12,
    },
    statusDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        marginRight: 8,
    },
    statusText: {
        fontSize: 14,
    },
    tipsContainer: {
        marginTop: 8,
    },
    tipItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: '#fff3cd',
        padding: 12,
        borderRadius: 8,
        marginBottom: 12,
    },
    tipIcon: {
        fontSize: 16,
        marginRight: 8,
        marginTop: 2,
    },
    tipText: {
        fontSize: 14,
        flex: 1,
        lineHeight: 20,
    }, container: {alignItems: undefined, flex: undefined, justifyContent: undefined}

});

export default HostAnalyticsScreen;