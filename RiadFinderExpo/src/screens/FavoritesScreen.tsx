// src/screens/FavoritesScreen.tsx - Version connectée API
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Text, Title, ActivityIndicator, IconButton } from 'react-native-paper';
import { useSelector } from 'react-redux';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { RootState } from '../store';
import { api } from '../api/api';
import { mockRiads } from '../utils/mockData';
import RiadCard from '../components/RiadCard';
import { commonStyles, theme } from '../styles/theme';

const FavoritesScreen: React.FC = () => {
    const navigation = useNavigation();
    const { user } = useSelector((state: RootState) => state.auth);

    const [favorites, setFavorites] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // Charger les favoris au focus de l'écran
    useFocusEffect(
        React.useCallback(() => {
            if (user) {
                loadFavorites();
            }
        }, [user])
    );

    const loadFavorites = async () => {
        if (!user) {
            setIsLoading(false);
            return;
        }

        try {
            setIsLoading(true);
            console.log('Chargement des favoris pour:', user.id);

            // Pour la démo, simuler des favoris avec les riads mock
            // Dans une vraie app, vous feriez : const response = await api.getFavorites(user.id);

            // Simulation de favoris
            const favoriteRiads = mockRiads.slice(0, 3); // Prendre les 3 premiers riads comme favoris
            setFavorites(favoriteRiads);

            console.log('Favoris chargés:', favoriteRiads.length);
        } catch (error) {
            console.error('Erreur chargement favoris:', error);
            setFavorites([]);
        } finally {
            setIsLoading(false);
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await loadFavorites();
        setRefreshing(false);
    };

    const toggleFavorite = async (riadId: string) => {
        try {
            console.log('Toggle favori pour riad:', riadId);

            // Vérifier si le riad est déjà en favoris
            const isFavorite = favorites.some(fav => fav.id === riadId);

            if (isFavorite) {
                // Retirer des favoris
                // await api.removeFromFavorites(user.id, riadId);
                setFavorites(prev => prev.filter(fav => fav.id !== riadId));
                console.log('Riad retiré des favoris');
            } else {
                // Ajouter aux favoris
                // await api.addToFavorites(user.id, riadId);
                const riadToAdd = mockRiads.find(r => r.id === riadId);
                if (riadToAdd) {
                    setFavorites(prev => [...prev, riadToAdd]);
                    console.log('Riad ajouté aux favoris');
                }
            }
        } catch (error) {
            console.error('Erreur toggle favori:', error);
        }
    };

    const navigateToRiad = (riadId: string) => {
        navigation.navigate('RiadDetail' as never, { riadId } as never);
    };

    const renderFavoriteItem = ({ item }: { item: any }) => (
        <RiadCard
            riad={item}
            onPress={() => navigateToRiad(item.id)}
            onFavorite={() => toggleFavorite(item.id)}
            isFavorite={true}
        />
    );

    // Écran si pas connecté
    if (!user) {
        return (
            <View style={[styles.container, styles.centered]}>
                <IconButton icon="heart-outline" size={64} iconColor="#ccc" />
                <Title style={styles.centerTitle}>Connexion requise</Title>
                <Text style={styles.centerText}>
                    Connectez-vous pour voir vos riads favoris
                </Text>
            </View>
        );
    }

    // Écran de chargement
    if (isLoading) {
        return (
            <View style={[styles.container, styles.centered]}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={styles.loadingText}>Chargement de vos favoris...</Text>
            </View>
        );
    }

    // Pas de favoris
    if (favorites.length === 0) {
        return (
            <View style={[styles.container, styles.centered]}>
                <IconButton icon="heart-outline" size={64} iconColor="#ccc" />
                <Title style={styles.centerTitle}>Aucun favori</Title>
                <Text style={styles.centerText}>
                    Vous n'avez pas encore ajouté de riads à vos favoris.{'\n'}
                    Découvrez nos magnifiques riads !
                </Text>
            </View>
        );
    }

    // Liste des favoris
    return (
        <View style={styles.container}>
            {/* En-tête */}
            <View style={styles.header}>
                <Title style={styles.headerTitle}>Mes Favoris</Title>
                <Text style={styles.headerSubtitle}>
                    {favorites.length} riad{favorites.length > 1 ? 's' : ''} favori{favorites.length > 1 ? 's' : ''}
                </Text>
            </View>

            {/* Liste des favoris */}
            <FlatList
                data={favorites}
                renderItem={renderFavoriteItem}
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
        ...commonStyles.container,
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
        marginTop: 16,
    },
    centerText: {
        fontSize: 16,
        textAlign: 'center',
        color: '#666',
        lineHeight: 22,
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: '#666',
    },
    header: {
        padding: 16,
        backgroundColor: 'white',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
    },
    headerSubtitle: {
        fontSize: 14,
        color: '#666',
        marginTop: 4,
    },
    listContainer: {
        paddingBottom: 20,
    },
});

export default FavoritesScreen;