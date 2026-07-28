// src/screens/host/AddRiadScreen.tsx
import React, { useState } from 'react';
import {
    View,
    StyleSheet,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    Image,
    TouchableOpacity,
    Alert,
} from 'react-native';
import {
    Text,
    Title,
    Button,
    TextInput,
    Card,
    Appbar,
    HelperText,
    Chip,
    List,
    Switch,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import * as ImagePicker from 'expo-image-picker';
import { AppDispatch, RootState } from '../../store';
import {
    addRiadStart,
    addRiadSuccess,
    addRiadFailure,
} from '../../store/slices/hostSlice';
import { moroccanCities } from '../../utils/mockData';
import { theme } from '../../styles/theme';

interface RoomForm {
    name: string;
    price: number;
    capacity: number;
    amenities: string[];
    available: boolean;
}

const AddRiadScreen: React.FC = () => {
    const navigation = useNavigation();
    const dispatch = useDispatch<AppDispatch>();
    const { isLoading } = useSelector((state: RootState) => state.host);

    // État du formulaire principal
    const [formData, setFormData] = useState({
        name: '',
        city: '',
        region: '',
        description: '',
        images: [] as string[],
        amenities: [] as string[],
    });

    // État des chambres
    const [rooms, setRooms] = useState<RoomForm[]>([
        {
            name: '',
            price: 0,
            capacity: 2,
            amenities: [],
            available: true,
        },
    ]);

    // État des erreurs
    const [errors, setErrors] = useState<{
        name?: string;
        city?: string;
        description?: string;
        images?: string;
        rooms?: string;
    }>({});

    // Équipements disponibles
    const availableAmenities = [
        'Wifi', 'Piscine', 'Spa', 'Restaurant', 'Climatisation',
        'Parking', 'Jardins', 'Terrasse', 'Vue mer', 'Vue montagne',
        'Petit déjeuner inclus', 'Service de ménage', 'Blanchisserie',
        'Réception 24h/24', 'Excursions', 'Location de voitures',
        'Accès handicapés', 'Animaux acceptés', 'Salle de sport',
    ];

    const roomAmenities = [
        'Climatisation', 'TV', 'Minibar', 'Coffre-fort',
        'Balcon', 'Vue mer', 'Vue montagne', 'Baignoire',
        'Douche', 'Sèche-cheveux', 'Peignoirs', 'Téléphone',
    ];

    // Sélection d'images
    const pickImages = async (): Promise<void> => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (status !== 'granted') {
            Alert.alert(
                'Permission requise',
                'Nous avons besoin de la permission pour accéder à vos photos.'
            );
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsMultipleSelection: true,
            quality: 0.8,
            aspect: [4, 3],
        });

        if (!result.canceled && result.assets) {
            const newImages = result.assets.map(asset => asset.uri);
            setFormData(prev => ({
                ...prev,
                images: [...prev.images, ...newImages].slice(0, 10), // Max 10 images
            }));
        }
    };

    // Supprimer une image
    const removeImage = (index: number): void => {
        setFormData(prev => ({
            ...prev,
            images: prev.images.filter((_, i) => i !== index),
        }));
    };

    // Gestion des équipements du riad
    const toggleAmenity = (amenity: string): void => {
        setFormData(prev => ({
            ...prev,
            amenities: prev.amenities.includes(amenity)
                ? prev.amenities.filter(a => a !== amenity)
                : [...prev.amenities, amenity],
        }));
    };

    // Ajouter une chambre
    const addRoom = (): void => {
        setRooms(prev => [
            ...prev,
            {
                name: '',
                price: 0,
                capacity: 2,
                amenities: [],
                available: true,
            },
        ]);
    };

    // Supprimer une chambre
    const removeRoom = (index: number): void => {
        if (rooms.length > 1) {
            setRooms(prev => prev.filter((_, i) => i !== index));
        }
    };

    // Mettre à jour une chambre
    const updateRoom = (index: number, field: keyof RoomForm, value: any): void => {
        setRooms(prev =>
            prev.map((room, i) =>
                i === index ? { ...room, [field]: value } : room
            )
        );
    };

    // Gestion des équipements d'une chambre
    const toggleRoomAmenity = (roomIndex: number, amenity: string): void => {
        const room = rooms[roomIndex];
        const newAmenities = room.amenities.includes(amenity)
            ? room.amenities.filter(a => a !== amenity)
            : [...room.amenities, amenity];

        updateRoom(roomIndex, 'amenities', newAmenities);
    };

    // Validation du formulaire
    const validateForm = (): boolean => {
        const newErrors: typeof errors = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Le nom du riad est requis';
        }

        if (!formData.city.trim()) {
            newErrors.city = 'La ville est requise';
        }

        if (!formData.description.trim()) {
            newErrors.description = 'La description est requise';
        }

        if (formData.images.length === 0) {
            newErrors.images = 'Au moins une photo est requise';
        }

        // Validation des chambres
        const invalidRooms = rooms.some(room =>
            !room.name.trim() || room.price <= 0
        );

        if (invalidRooms) {
            newErrors.rooms = 'Toutes les chambres doivent avoir un nom et un prix';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Soumettre le formulaire
    const handleSubmit = (): void => {
        if (!validateForm()) return;

        dispatch(addRiadStart());

        // Simuler l'ajout avec setTimeout corrigé
        const timer: any = setTimeout(() => {
            const newRiad = {
                id: Math.random().toString(36).substring(2, 15),
                name: formData.name,
                city: formData.city,
                region: formData.region || 'Centre-ville',
                price: Math.min(...rooms.map(r => r.price)),
                rating: 0,
                reviewCount: 0,
                image: formData.images[0] || 'https://via.placeholder.com/400x300',
                amenities: formData.amenities,
                description: formData.description,
                rooms: rooms.map((room, index) => ({
                    id: `room_${index}`,
                    name: room.name,
                    price: room.price,
                    capacity: room.capacity,
                    amenities: room.amenities,
                    available: room.available,
                })),
            };

            dispatch(addRiadSuccess(newRiad));

            Alert.alert(
                'Succès',
                'Votre riad a été ajouté avec succès !',
                [
                    {
                        text: 'OK',
                        onPress: () => navigation.goBack(),
                    },
                ]
            );
        }, 2000);
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
    <Appbar.Header>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
    <Appbar.Content title="Ajouter un Riad" />
        </Appbar.Header>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Informations de base */}
        <Card style={styles.card}>
    <Card.Content>
        <Title style={styles.sectionTitle}>Informations générales</Title>

    <TextInput
    label="Nom du riad *"
    value={formData.name}
    onChangeText={text => {
        setFormData(prev => ({ ...prev, name: text }));
        setErrors(prev => ({ ...prev, name: undefined }));
    }}
    style={styles.input}
    error={!!errors.name}
    />
    {errors.name && (
        <HelperText type="error">{errors.name}</HelperText>
    )}

    <TextInput
        label="Ville *"
    value={formData.city}
    onChangeText={text => {
        setFormData(prev => ({ ...prev, city: text }));
        setErrors(prev => ({ ...prev, city: undefined }));
    }}
    style={styles.input}
    error={!!errors.city}
    />
    {errors.city && (
        <HelperText type="error">{errors.city}</HelperText>
    )}

    {/* Suggestions de villes */}
    <View style={styles.citySuggestions}>
    <Text style={styles.suggestionLabel}>Villes populaires :</Text>
    <View style={styles.chipContainer}>
        {moroccanCities.slice(0, 6).map((city) => (
                <Chip
                    key={city}
            style={styles.cityChip}
            onPress={() => setFormData(prev => ({ ...prev, city }))}
>
    {city}
    </Chip>
))}
    </View>
    </View>

    <TextInput
    label="Quartier/Région"
    value={formData.region}
    onChangeText={text => setFormData(prev => ({ ...prev, region: text }))}
    style={styles.input}
    />

    <TextInput
    label="Description *"
    value={formData.description}
    onChangeText={text => {
        setFormData(prev => ({ ...prev, description: text }));
        setErrors(prev => ({ ...prev, description: undefined }));
    }}
    style={styles.input}
    multiline
    numberOfLines={4}
    error={!!errors.description}
    />
    {errors.description && (
        <HelperText type="error">{errors.description}</HelperText>
    )}
    </Card.Content>
    </Card>

    {/* Photos */}
    <Card style={styles.card}>
    <Card.Content>
        <Title style={styles.sectionTitle}>Photos du riad</Title>

    {errors.images && (
        <HelperText type="error">{errors.images}</HelperText>
    )}

    <Button
        mode="outlined"
    icon="camera"
    onPress={pickImages}
    style={styles.photoButton}
        >
        Ajouter des photos ({formData.images.length}/10)
    </Button>

    {formData.images.length > 0 && (
        <ScrollView horizontal style={styles.imagePreview} showsHorizontalScrollIndicator={false}>
        {formData.images.map((uri, index) => (
                <View key={index} style={styles.imageContainer}>
            <Image source={{ uri }} style={styles.previewImage} />
    <TouchableOpacity
        style={styles.removeImageButton}
        onPress={() => removeImage(index)}
    >
        <Text style={styles.removeImageText}>×</Text>
    </TouchableOpacity>
    </View>
    ))}
        </ScrollView>
    )}
    </Card.Content>
    </Card>

    {/* Équipements */}
    <Card style={styles.card}>
    <Card.Content>
        <Title style={styles.sectionTitle}>Équipements du riad</Title>

    <View style={styles.amenitiesContainer}>
        {availableAmenities.map((amenity) => (
                <Chip
                    key={amenity}
            style={styles.amenityChip}
            selected={formData.amenities.includes(amenity)}
            onPress={() => toggleAmenity(amenity)}
>
    {amenity}
    </Chip>
))}
    </View>
    </Card.Content>
    </Card>

    {/* Chambres */}
    <Card style={styles.card}>
    <Card.Content>
        <View style={styles.roomsHeader}>
    <Title style={styles.sectionTitle}>
        Chambres ({rooms.length})
        </Title>
        <Button
    mode="outlined"
    icon="plus"
    onPress={addRoom}
    compact
    >
    Ajouter
    </Button>
    </View>

    {errors.rooms && (
        <HelperText type="error">{errors.rooms}</HelperText>
    )}

    {rooms.map((room, index) => (
        <Card key={index} style={styles.roomCard}>
    <Card.Content>
        <View style={styles.roomHeader}>
    <Text style={styles.roomTitle}>Chambre {index + 1}</Text>
        {rooms.length > 1 && (
            <Button
                mode="text"
            icon="delete"
            onPress={() => removeRoom(index)}
            compact
            textColor={theme.colors.error}
                >
                Supprimer
                </Button>
        )}
        </View>

        <TextInput
        label="Nom de la chambre *"
        value={room.name}
        onChangeText={text => updateRoom(index, 'name', text)}
        style={styles.input}
        />

        <View style={styles.rowInputs}>
    <View style={styles.halfInput}>
    <TextInput
        label="Prix par nuit (DH) *"
        value={room.price.toString()}
        onChangeText={text => updateRoom(index, 'price', parseFloat(text) || 0)}
        style={styles.input}
        keyboardType="numeric"
            />
            </View>

            <View style={styles.halfInput}>
    <TextInput
        label="Capacité (personnes)"
        value={room.capacity.toString()}
        onChangeText={text => updateRoom(index, 'capacity', parseInt(text) || 2)}
        style={styles.input}
        keyboardType="numeric"
            />
            </View>
            </View>

            <List.Accordion
        title="Équipements de la chambre"
        left={props => <List.Icon {...props} icon="bed" />}
    >
        <View style={styles.roomAmenitiesContainer}>
            {roomAmenities.map((amenity) => (
                    <Chip
                        key={amenity}
                style={styles.roomAmenityChip}
                selected={room.amenities.includes(amenity)}
                onPress={() => toggleRoomAmenity(index, amenity)}
        compact
        >
        {amenity}
        </Chip>
    ))}
        </View>
        </List.Accordion>

        <View style={styles.availabilityContainer}>
        <Text>Chambre disponible</Text>
    <Switch
        value={room.available}
        onValueChange={value => updateRoom(index, 'available', value)}
        />
        </View>
        </Card.Content>
        </Card>
    ))}
    </Card.Content>
    </Card>

    {/* CORRECTION - Boutons d'action bien visibles */}
    <View style={styles.actionButtons}>
    <Button
        mode="contained"
    onPress={handleSubmit}
    loading={isLoading}
    disabled={isLoading}
    style={styles.submitButton}
    icon="check"
        >
        {isLoading ? 'Ajout en cours...' : 'Ajouter le riad'}
        </Button>

        <Button
    mode="outlined"
    onPress={() => navigation.goBack()}
    disabled={isLoading}
    style={styles.cancelButton}
    icon="close"
        >
        Annuler
        </Button>
        </View>

    {/* Espacement pour éviter que les boutons soient cachés */}
    <View style={styles.bottomSpacing} />
    </ScrollView>
    </KeyboardAvoidingView>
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
    card: {
        margin: 16,
        marginVertical: 8,
        borderRadius: 8,
        elevation: 2,
    },
    sectionTitle: {
        fontSize: 18,
        marginBottom: 16,
        fontWeight: 'bold',
    },
    input: {
        marginBottom: 16,
        backgroundColor: 'white',
    },
    citySuggestions: {
        marginBottom: 16,
    },
    suggestionLabel: {
        fontSize: 14,
        marginBottom: 8,
        color: '#666',
    },
    chipContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    cityChip: {
        marginRight: 8,
        marginBottom: 8,
    },
    photoButton: {
        marginBottom: 16,
    },
    imagePreview: {
        marginTop: 8,
    },
    imageContainer: {
        position: 'relative',
        marginRight: 12,
    },
    previewImage: {
        width: 100,
        height: 80,
        borderRadius: 8,
    },
    removeImageButton: {
        position: 'absolute',
        top: -8,
        right: -8,
        backgroundColor: theme.colors.error || '#F44336',
        borderRadius: 12,
        width: 24,
        height: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    removeImageText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
    amenitiesContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    amenityChip: {
        marginRight: 8,
        marginBottom: 8,
    },
    roomsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    roomCard: {
        marginBottom: 16,
        backgroundColor: '#f8f9fa',
        elevation: 1,
    },
    roomHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    roomTitle: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    rowInputs: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    halfInput: {
        width: '48%',
    },
    roomAmenitiesContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
        padding: 16,
    },
    roomAmenityChip: {
        marginRight: 6,
        marginBottom: 6,
    },
    availabilityContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 12,
    },
    actionButtons: {
        margin: 16,
        marginTop: 24,
    },
    submitButton: {
        marginBottom: 12,
        paddingVertical: 12,
        elevation: 4,
    },
    cancelButton: {
        paddingVertical: 12,
        borderColor: theme.colors.error || '#F44336',
    },
    bottomSpacing: {
        height: 50, // Espacement pour éviter que les boutons soient cachés
    },
});

export default AddRiadScreen;