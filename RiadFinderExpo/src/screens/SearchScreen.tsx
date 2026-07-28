// src/screens/SearchScreen.tsx - Version connectée à l'API
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import {
    Searchbar,
    Card,
    Title,
    Button,
    Chip,
    Text,
    IconButton
} from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { AppDispatch, RootState } from '../store';
import {
    updateFilters,
    searchStart,
    searchSuccess,
    searchFailure
} from '../store/slices/searchSlice';
import { api } from '../api/api';
import RiadCard from '../components/RiadCard';
import { theme, commonStyles } from '../styles/theme';

const SearchScreen: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigation = useNavigation();
    const { filters, results, isLoading, hasSearched } = useSelector(
        (state: RootState) => state.search
    );

    const [showFilters, setShowFilters] = useState(false);
    const [searchQuery, setSearchQuery] = useState<string>(filters.city || '');
    const [cities, setCities] = useState<string[]>([]);

    // Charger les villes disponibles
    useEffect(() => {
        const loadCities = async () => {
            try {
                const response = await api.getCities();
                if (response.success) {
                    setCities(response.data);
                }
            } catch (error) {
                console.log('Erreur lors du chargement des villes:', error);
                // Utiliser les villes par défaut en cas d'erreur
                setCities(['Marrakech', 'Casablanca', 'Fès', 'Rabat', 'Essaouira', 'Chefchaouen']);
            }
        };

        loadCities();
    }, []);

    // Navigation vers les détails du riad - FIX: Use _id instead of id
    const handleRiadPress = (riadId: string) => {
        console.log('Navigation vers riad avec ID:', riadId);
        navigation.navigate('RiadDetail' as never, { riadId } as never);
    };

    // Recherche via API
    const handleSearch = async () => {
        dispatch(searchStart());

        try {
            console.log('Recherche avec filtres:', {
                city: filters.city,
                minPrice: filters.minPrice,
                maxPrice: filters.maxPrice
            });

            const response = await api.getRiads({
                city: filters.city,
                minPrice: filters.minPrice > 0 ? filters.minPrice : undefined,
                maxPrice: filters.maxPrice < 1000 ? filters.maxPrice : undefined,
                page: 1,
                limit: 20
            });

            console.log('Résultats de recherche:', response);

            if (response.success) {
                dispatch(searchSuccess(response.data));
            } else {
                dispatch(searchFailure(response.message || 'Erreur lors de la recherche'));
            }
        } catch (error) {
            console.error('Erreur de recherche:', error);
            dispatch(searchFailure('Impossible de se connecter au serveur'));
        }
    };

    const handleCitySelect = (city: string) => {
        setSearchQuery(city);
        dispatch(updateFilters({ city }));
    };

    const handleSearchSubmit = () => {
        dispatch(updateFilters({ city: searchQuery }));
        handleSearch();
    };

    const popularAmenities = ['Piscine', 'Spa', 'Restaurant', 'Wifi', 'Parking'];

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Barre de recherche */}
                <Card style={styles.searchCard}>
                    <Card.Content>
                        <Title style={styles.sectionTitle}>Où souhaitez-vous aller ?</Title>
                        <Searchbar
                            placeholder="Rechercher une ville..."
                            onChangeText={setSearchQuery}
                            value={searchQuery}
                            style={styles.searchbar}
                            onSubmitEditing={handleSearchSubmit}
                        />

                        {/* Suggestions de villes */}
                        <View style={styles.citiesContainer}>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                {cities.map((city, index) => (
                                    <Chip
                                        key={index}
                                        style={styles.cityChip}
                                        selected={filters.city === city}
                                        onPress={() => handleCitySelect(city)}
                                    >
                                        {city}
                                    </Chip>
                                ))}
                            </ScrollView>
                        </View>
                    </Card.Content>
                </Card>

                {/* Filtres */}
                <Card style={styles.filterCard}>
                    <Card.Content>
                        <View style={styles.filterHeader}>
                            <Title style={styles.sectionTitle}>Filtres</Title>
                            <IconButton
                                icon={showFilters ? 'chevron-up' : 'chevron-down'}
                                onPress={() => setShowFilters(!showFilters)}
                            />
                        </View>

                        {showFilters && (
                            <View style={styles.filterContent}>
                                {/* Nombre de personnes */}
                                <View style={styles.guestSelector}>
                                    <Text style={styles.filterLabel}>Nombre de personnes</Text>
                                    <View style={styles.guestCounter}>
                                        <IconButton
                                            icon="minus"
                                            onPress={() => {
                                                if (filters.guests > 1) {
                                                    dispatch(updateFilters({ guests: filters.guests - 1 }));
                                                }
                                            }}
                                        />
                                        <Text style={styles.guestCount}>{filters.guests}</Text>
                                        <IconButton
                                            icon="plus"
                                            onPress={() => {
                                                dispatch(updateFilters({ guests: filters.guests + 1 }));
                                            }}
                                        />
                                    </View>
                                </View>

                                {/* Prix */}
                                <View style={styles.priceSelector}>
                                    <Text style={styles.filterLabel}>Prix par nuit (DH)</Text>
                                    <View style={styles.priceRange}>
                                        <Text>Min: {filters.minPrice} DH</Text>
                                        <Text>Max: {filters.maxPrice} DH</Text>
                                    </View>
                                    <View style={styles.priceButtons}>
                                        <Button
                                            mode={filters.maxPrice <= 150 ? "contained" : "outlined"}
                                            compact
                                            onPress={() => dispatch(updateFilters({ minPrice: 0, maxPrice: 150 }))}
                                        >
                                            &lt; 150 DH
                                        </Button>
                                        <Button
                                            mode={filters.minPrice >= 150 && filters.maxPrice <= 300 ? "contained" : "outlined"}
                                            compact
                                            onPress={() => dispatch(updateFilters({ minPrice: 150, maxPrice: 300 }))}
                                        >
                                            150-300 DH
                                        </Button>
                                        <Button
                                            mode={filters.minPrice >= 300 ? "contained" : "outlined"}
                                            compact
                                            onPress={() => dispatch(updateFilters({ minPrice: 300, maxPrice: 1000 }))}
                                        >
                                            &gt; 300 DH
                                        </Button>
                                    </View>
                                </View>

                                {/* Équipements */}
                                <Text style={styles.filterLabel}>Équipements</Text>
                                <View style={styles.amenitiesContainer}>
                                    {popularAmenities.map((amenity, index) => (
                                        <Chip
                                            key={index}
                                            style={styles.amenityChip}
                                            selected={filters.amenities.includes(amenity)}
                                            onPress={() => {
                                                const currentAmenities = filters.amenities;
                                                const newAmenities = currentAmenities.includes(amenity)
                                                    ? currentAmenities.filter(a => a !== amenity)
                                                    : [...currentAmenities, amenity];
                                                dispatch(updateFilters({ amenities: newAmenities }));
                                            }}
                                        >
                                            {amenity}
                                        </Chip>
                                    ))}
                                </View>
                            </View>
                        )}
                    </Card.Content>
                </Card>

                {/* Bouton de recherche */}
                <Button
                    mode="contained"
                    style={styles.searchButton}
                    onPress={handleSearch}
                    loading={isLoading}
                    disabled={isLoading}
                >
                    {isLoading ? 'Recherche...' : 'Rechercher'}
                </Button>

                {/* Résultats */}
                {hasSearched && (
                    <View style={styles.resultsContainer}>
                        <Title style={styles.resultsTitle}>
                            {results.length} riad{results.length > 1 ? 's' : ''} trouvé{results.length > 1 ? 's' : ''}
                            {filters.city && ` à ${filters.city}`}
                        </Title>

                        {results.length === 0 ? (
                            <Card style={styles.noResultsCard}>
                                <Card.Content>
                                    <Text style={styles.noResultsText}>
                                        Aucun riad ne correspond à vos critères
                                    </Text>
                                    <Text style={styles.noResultsSubtext}>
                                        Essayez de modifier vos filtres ou de chercher dans une autre ville
                                    </Text>
                                </Card.Content>
                            </Card>
                        ) : (
                            results.map((riad) => (
                                <RiadCard
                                    key={riad._id}
                                    riad={riad}
                                    onPress={() => handleRiadPress(riad._id)}
                                    onFavorite={() => console.log('Ajouter aux favoris:', riad._id)}
                                />
                            ))
                        )}
                    </View>
                )}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    searchCard: {
        margin: 16,
        borderRadius: 12,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    searchbar: {
        marginBottom: 16,
    },
    citiesContainer: {
        marginTop: 8,
    },
    cityChip: {
        marginRight: 8,
    },
    filterCard: {
        marginHorizontal: 16,
        marginBottom: 16,
        borderRadius: 12,
    },
    filterHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    filterContent: {
        marginTop: 16,
    },
    filterLabel: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 12,
        color: theme.colors.text,
    },
    guestSelector: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    guestCounter: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    guestCount: {
        fontSize: 18,
        fontWeight: 'bold',
        marginHorizontal: 16,
    },
    priceSelector: {
        marginBottom: 20,
    },
    priceRange: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    priceButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 8,
    },
    amenitiesContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 16,
    },
    amenityChip: {
        marginRight: 8,
        marginBottom: 8,
    },
    searchButton: {
        marginHorizontal: 16,
        marginBottom: 16,
        paddingVertical: 8,
    },
    resultsContainer: {
        marginTop: 8,
    },
    resultsTitle: {
        marginHorizontal: 16,
        marginBottom: 8,
        fontSize: 20,
        fontWeight: 'bold',
    },
    noResultsCard: {
        margin: 16,
        borderRadius: 12,
    },
    noResultsText: {
        fontSize: 16,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 8,
    },
    noResultsSubtext: {
        fontSize: 14,
        textAlign: 'center',
        color: theme.colors.placeholder,
    },
});

export default SearchScreen;