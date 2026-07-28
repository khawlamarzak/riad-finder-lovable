// src/components/RiadCard.tsx
import React from 'react';
import { View, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Card, Title, Paragraph, Chip, IconButton } from 'react-native-paper';
import { Riad } from '../utils/mockData';
import { theme } from '../styles/theme';

interface RiadCardProps {
    riad: Riad;
    onPress: () => void;
    onFavorite?: () => void;
    isFavorite?: boolean;
}

const RiadCard: React.FC<RiadCardProps> = ({
                                               riad,
                                               onPress,
                                               onFavorite,
                                               isFavorite = false
                                           }) => {
    return (
        <TouchableOpacity onPress={onPress}>
            <Card style={styles.card}>
                <View style={styles.imageContainer}>
                    <Image source={{ uri: riad.image }} style={styles.image} />
                    <View style={styles.favoriteButton}>
                        <IconButton
                            icon={isFavorite ? "heart" : "heart-outline"}
                            iconColor={isFavorite ? theme.colors.primary : "white"}
                            size={24}
                            onPress={onFavorite}
                        />
                    </View>
                    <View style={styles.priceTag}>
                        <Chip textStyle={styles.priceText}>{riad.price}DH/nuit</Chip>
                    </View>
                </View>

                <Card.Content style={styles.content}>
                    <Title style={styles.title}>{riad.name}</Title>
                    <View style={styles.locationRow}>
                        <IconButton icon="map-marker" size={16} />
                        <Paragraph style={styles.location}>
                            {riad.city}, {riad.region}
                        </Paragraph>
                    </View>

                    <View style={styles.ratingRow}>
                        <IconButton icon="star" iconColor={theme.colors.accent} size={16} />
                        <Paragraph style={styles.rating}>
                            {riad.rating} ({riad.reviewCount} avis)
                        </Paragraph>
                    </View>

                    <View style={styles.amenitiesContainer}>
                        {riad.amenities.slice(0, 3).map((amenity, index) => (
                            <Chip key={index} style={styles.amenityChip} compact>
                                {amenity}
                            </Chip>
                        ))}
                        {riad.amenities.length > 3 && (
                            <Chip style={styles.amenityChip} compact>
                                +{riad.amenities.length - 3}
                            </Chip>
                        )}
                    </View>
                </Card.Content>
            </Card>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        margin: 12,
        borderRadius: 12,
        elevation: 4,
    },
    imageContainer: {
        position: 'relative',
    },
    image: {
        width: '100%',
        height: 200,
        borderTopLeftRadius: 12,
        borderTopRightRadius: 12,
    },
    favoriteButton: {
        position: 'absolute',
        top: 8,
        right: 8,
        backgroundColor: 'rgba(0,0,0,0.5)',
        borderRadius: 20,
    },
    priceTag: {
        position: 'absolute',
        bottom: 8,
        right: 8,
    },
    priceText: {
        fontWeight: 'bold',
        color: theme.colors.primary,
    },
    content: {
        padding: 16,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    location: {
        color: theme.colors.text,
        marginLeft: -8,
    },
    ratingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    rating: {
        color: theme.colors.text,
        marginLeft: -8,
    },
    amenitiesContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
    },
    amenityChip: {
        marginRight: 6,
        marginBottom: 6,
    },
});

export default RiadCard;