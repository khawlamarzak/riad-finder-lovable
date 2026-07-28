// src/screens/host/AddRiadScreen.tsx - VERSION CORRIGÉE AVEC DEBUG API
import React, { useState, useEffect } from 'react';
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
    ActivityIndicator,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Imports du projet
import { AppDispatch, RootState } from '../../store';
import {
    addRiadStart,
    addRiadSuccess,
    addRiadFailure,
} from '../../store/slices/hostSlice';
import { api, RiadData } from '../../api/api';
import { moroccanCities } from '../../utils/mockData';

// Thème - gestion robuste des imports
let theme: any;
try {
    const themeImport = require('../../styles/theme');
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
    // Thème par défaut si le fichier n'existe pas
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

interface RoomForm {
    name: string;
    price: number;
    capacity: number;
    amenities: string[];
    available: boolean;
}

interface FormErrors {
    name?: string;
    city?: string;
    description?: string;
    images?: string;
    rooms?: string;
    general?: string;
}

const AddRiadScreen: React.FC = () => {
    const navigation = useNavigation();
    const dispatch = useDispatch<AppDispatch>();
    const { isLoading, error } = useSelector((state: RootState) => state.host);
    const { user, token } = useSelector((state: RootState) => state.auth);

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

    // États pour le débogage et la gestion
    const [isConnected, setIsConnected] = useState<boolean>(false);
    const [isCheckingConnection, setIsCheckingConnection] = useState<boolean>(true);
    const [errors, setErrors] = useState<FormErrors>({});
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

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

    // Vérification de la connexion et de l'authentification au démarrage
    useEffect(() => {
        const initializeScreen = async () => {
            try {
                setIsCheckingConnection(true);
                console.log('🚀 Initialisation AddRiadScreen...');

                // Vérifier et récupérer le token
                let currentToken = token;
                if (!currentToken) {
                    currentToken = await AsyncStorage.getItem('userToken');
                }

                console.log('🔑 Token récupéré:', currentToken ? 'Présent' : 'Absent');

                if (!currentToken) {
                    Alert.alert(
                        'Authentification requise',
                        'Vous devez être connecté pour ajouter un riad',
                        [
                            {
                                text: 'Se connecter',
                                onPress: () => navigation.navigate('Login' as never),
                            },
                        ]
                    );
                    return;
                }

                // Définir le token dans l'API
                api.setToken(currentToken);
                console.log('🔗 Token défini dans l\'API');

                // Vérifier la connexion API
                console.log('🌐 Test connexion API...');
                const connectionResult = await api.test();
                console.log('📡 Résultat test API:', connectionResult);

                setIsConnected(connectionResult.success);

                if (!connectionResult.success) {
                    console.error('❌ Connexion API échouée:', connectionResult.error);
                    Alert.alert(
                        'Problème de connexion',
                        `Impossible de se connecter au serveur: ${connectionResult.error || 'Erreur inconnue'}`,
                        [{ text: 'OK' }]
                    );
                } else {
                    console.log('✅ Connexion API réussie');
                }

            } catch (error) {
                console.error('❌ Erreur initialisation:', error);
                setIsConnected(false);
                Alert.alert(
                    'Erreur',
                    'Une erreur s\'est produite lors de l\'initialisation',
                    [{ text: 'OK' }]
                );
            } finally {
                setIsCheckingConnection(false);
            }
        };

        initializeScreen();
    }, [token, navigation]);

    // Sélection d'images
    const pickImages = async (): Promise<void> => {
        try {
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

                // Clear image error if images are added
                if (errors.images) {
                    setErrors(prev => ({ ...prev, images: undefined }));
                }
            }
        } catch (error) {
            console.error('Erreur sélection images:', error);
            Alert.alert('Erreur', 'Impossible de sélectionner les images');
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

        // Clear room errors if data is updated
        if (errors.rooms) {
            setErrors(prev => ({ ...prev, rooms: undefined }));
        }
    };

    // Gestion des équipements d'une chambre
    const toggleRoomAmenity = (roomIndex: number, amenity: string): void => {
        const room = rooms[roomIndex];
        const newAmenities = room.amenities.includes(amenity)
            ? room.amenities.filter(a => a !== amenity)
            : [...room.amenities, amenity];

        updateRoom(roomIndex, 'amenities', newAmenities);
    };

    // Validation du formulaire améliorée
    const validateForm = (): boolean => {
        console.log('🔍 Validation du formulaire...');
        const newErrors: FormErrors = {};

        // Validation nom
        if (!formData.name.trim()) {
            newErrors.name = 'Le nom du riad est requis';
        } else if (formData.name.trim().length < 3) {
            newErrors.name = 'Le nom doit contenir au moins 3 caractères';
        }

        // Validation ville
        if (!formData.city.trim()) {
            newErrors.city = 'La ville est requise';
        }

        // Validation description
        if (!formData.description.trim()) {
            newErrors.description = 'La description est requise';
        } else if (formData.description.trim().length < 10) {
            newErrors.description = 'La description doit contenir au moins 10 caractères';
        }

        // Validation images - Rendue optionnelle pour les tests
        if (formData.images.length === 0) {
            console.log('⚠️ Aucune image ajoutée, mais on continue...');
            // newErrors.images = 'Au moins une photo est requise';
        }

        // Validation chambres
        if (rooms.length === 0) {
            newErrors.rooms = 'Au moins une chambre est requise';
        } else {
            const invalidRooms = rooms.some(room =>
                !room.name.trim() ||
                room.price <= 0 ||
                room.capacity <= 0
            );

            if (invalidRooms) {
                newErrors.rooms = 'Toutes les chambres doivent avoir un nom, un prix > 0 et une capacité > 0';
            }
        }

        setErrors(newErrors);
        console.log('🔍 Erreurs de validation:', newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Fonction handleSubmit ENTIÈREMENT CORRIGÉE avec debug complet
    const handleSubmit = async (): Promise<void> => {
        console.log('🚀 === DÉBUT AJOUT RIAD ===');
        console.log('📊 État du formulaire:', {
            name: formData.name,
            city: formData.city,
            description: formData.description,
            roomsCount: rooms.length,
            imagesCount: formData.images.length,
            isConnected,
            isSubmitting
        });

        // Vérifier si déjà en cours de soumission
        if (isSubmitting) {
            console.log('⏸️ Soumission déjà en cours, abandon...');
            return;
        }

        // Vérifier la validation
        if (!validateForm()) {
            console.log('❌ Validation échouée, abandon...');
            Alert.alert('Erreur', 'Veuillez corriger les erreurs du formulaire');
            return;
        }

        // Vérifier la connexion
        if (!isConnected) {
            console.log('❌ Pas de connexion au serveur');
            Alert.alert('Erreur', 'Aucune connexion au serveur');
            return;
        }

        console.log('✅ Validation passée, début soumission...');
        setIsSubmitting(true);
        dispatch(addRiadStart());

        try {
            console.log('🔄 Vérification connexion API...');

            // Vérifier à nouveau la connexion
            const connectionTest = await api.checkConnection();
            console.log('🌐 Test connexion résultat:', connectionTest);

            if (!connectionTest) {
                throw new Error('Impossible de se connecter au serveur');
            }

            // Calculer le prix minimum des chambres
            const minPrice = Math.min(...rooms.map(r => r.price));
            console.log('💰 Prix minimum calculé:', minPrice);

            // Préparer les données pour l'API
            const riadData: RiadData = {
                name: formData.name.trim(),
                city: formData.city.trim(),
                region: formData.region.trim() || 'Centre-ville',
                description: formData.description.trim(),
                price: minPrice,
                image: formData.images[0] || '',
                images: formData.images,
                amenities: formData.amenities,
                rooms: rooms.map((room) => ({
                    name: room.name.trim(),
                    price: room.price,
                    capacity: room.capacity,
                    amenities: room.amenities,
                    available: room.available,
                })),
            };

            console.log('📤 === DONNÉES À ENVOYER ===');
            console.log('📤 Nom:', riadData.name);
            console.log('📤 Ville:', riadData.city);
            console.log('📤 Prix:', riadData.price);
            console.log('📤 Chambres:', riadData.rooms?.length);
            console.log('📤 Images:', riadData.images?.length);
            console.log('📤 Équipements:', riadData.amenities?.length);
            console.log('📤 Données complètes:', JSON.stringify(riadData, null, 2));

            console.log('🚀 Appel API createRiad...');

            // APPEL API RÉEL avec debug complet
            const result = await api.createRiad(riadData);

            console.log('📥 === RÉPONSE API REÇUE ===');
            console.log('📥 Succès:', result.success);
            console.log('📥 Données:', result.data);
            console.log('📥 Erreur:', result.error);
            console.log('📥 Message:', result.message);
            console.log('📥 Réponse complète:', JSON.stringify(result, null, 2));

            if (result.success && result.data) {
                console.log('🎉 SUCCÈS - Riad ajouté avec succès !');

                // Succès
                dispatch(addRiadSuccess(result.data));

                Alert.alert(
                    'Succès ! 🎉',
                    'Votre riad a été ajouté avec succès !',
                    [
                        {
                            text: 'OK',
                            onPress: () => {
                                console.log('🔙 Retour à l\'écran précédent');
                                navigation.goBack();
                            },
                        },
                    ]
                );
            } else {
                console.log('❌ ÉCHEC - Erreur dans la réponse API');
                throw new Error(result.error || result.message || 'Erreur inconnue lors de l\'ajout du riad');
            }
        } catch (error: any) {
            console.log('❌ === ERREUR CAPTURÉE ===');
            console.error('❌ Type d\'erreur:', typeof error);
            console.error('❌ Message d\'erreur:', error?.message);
            console.error('❌ Stack trace:', error?.stack);
            console.error('❌ Erreur complète:', error);

            let errorMessage = 'Une erreur s\'est produite lors de l\'ajout du riad';

            if (error?.message) {
                errorMessage = error.message;
            } else if (typeof error === 'string') {
                errorMessage = error;
            }

            console.log('❌ Message d\'erreur final:', errorMessage);

            dispatch(addRiadFailure(errorMessage));

            Alert.alert(
                'Erreur ❌',
                errorMessage,
                [{ text: 'OK' }]
            );
        } finally {
            console.log('🏁 Fin de la soumission');
            setIsSubmitting(false);
        }

        console.log('🚀 === FIN AJOUT RIAD ===');
    };

    // Button de test pour debug l'API
    const testApiConnection = async () => {
        console.log('🧪 Test de connexion API...');
        try {
            const testResult = await api.test();
            console.log('🧪 Résultat test:', testResult);

            Alert.alert(
                'Test API',
                `Connexion: ${testResult.success ? 'OK' : 'ÉCHEC'}\nMessage: ${testResult.message || testResult.error}`,
                [{ text: 'OK' }]
            );
        } catch (error) {
            console.error('🧪 Erreur test API:', error);
            Alert.alert('Test API', 'Erreur lors du test de connexion', [{ text: 'OK' }]);
        }
    };

    // Affichage du chargement initial
    if (isCheckingConnection) {
        return (
            <View style={[styles.container, styles.centered]}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={styles.loadingText}>Initialisation...</Text>
            </View>
        );
    }

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <Appbar.Header>
                <Appbar.BackAction onPress={() => navigation.goBack()} />
                <Appbar.Content title="Ajouter un Riad" />
                <Appbar.Action
                    icon={isConnected ? "wifi" : "wifi-off"}
                    iconColor={isConnected ? "green" : "red"}
                    onPress={testApiConnection}
                />
            </Appbar.Header>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Message d'erreur général */}
                {error && (
                    <Card style={[styles.card, styles.errorCard]}>
                        <Card.Content>
                            <Text style={styles.errorText}>{error}</Text>
                        </Card.Content>
                    </Card>
                )}

                {/* DEBUG INFO CARD */}
                <Card style={[styles.card, { backgroundColor: '#e3f2fd' }]}>
                    <Card.Content>
                        <Title style={styles.sectionTitle}>Debug Info</Title>
                        <Text>Connexion: {isConnected ? '✅' : '❌'}</Text>
                        <Text>Token: {token ? '✅' : '❌'}</Text>
                        <Text>User: {user?.name || 'Non connecté'}</Text>
                        <Button
                            mode="outlined"
                            onPress={testApiConnection}
                            style={{ marginTop: 8 }}
                        >
                            Tester la connexion API
                        </Button>
                    </Card.Content>
                </Card>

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
                            disabled={isSubmitting}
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
                            disabled={isSubmitting}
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
                                        disabled={isSubmitting}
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
                            disabled={isSubmitting}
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
                            disabled={isSubmitting}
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
                            disabled={isSubmitting}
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
                                            disabled={isSubmitting}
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
                                    disabled={isSubmitting}
                                >
                                    {amenity}
                                </Chip>
                            ))}
                        </View>
                    </Card.Content>
                </Card>

                {/* Chambres */}
                {rooms.map((room, index) => (
                    <Card key={index} style={styles.roomCard}>
                        <Card.Content>
                            <View style={styles.roomHeader}>
                                <Text style={styles.roomTitle}>
                                    Chambre {index + 1}
                                </Text>
                                {rooms.length > 1 && (
                                    <Button
                                        mode="outlined"
                                        compact
                                        icon="delete"
                                        onPress={() => removeRoom(index)}
                                        disabled={isSubmitting}
                                        buttonColor="#ffebee"
                                        textColor={theme.colors.error}
                                    >
                                        Supprimer
                                    </Button>
                                )}
                            </View>

                            {/* Room Name */}
                            <TextInput
                                label="Nom de la chambre *"
                                value={room.name}
                                onChangeText={text => updateRoom(index, 'name', text)}
                                style={styles.input}
                                disabled={isSubmitting}
                                placeholder="Ex: Suite Royale, Chambre Standard..."
                            />

                            {/* Price and Capacity Row */}
                            <View style={styles.rowInputs}>
                                <TextInput
                                    label="Prix par nuit (MAD) *"
                                    value={room.price.toString()}
                                    onChangeText={text => {
                                        const price = parseFloat(text) || 0;
                                        updateRoom(index, 'price', price);
                                    }}
                                    style={[styles.input, styles.halfInput]}
                                    keyboardType="numeric"
                                    disabled={isSubmitting}
                                    placeholder="0"
                                />

                                <TextInput
                                    label="Capacité (personnes) *"
                                    value={room.capacity.toString()}
                                    onChangeText={text => {
                                        const capacity = parseInt(text) || 1;
                                        updateRoom(index, 'capacity', capacity);
                                    }}
                                    style={[styles.input, styles.halfInput]}
                                    keyboardType="numeric"
                                    disabled={isSubmitting}
                                    placeholder="2"
                                />
                            </View>

                            {/* Room Amenities */}
                            <Text style={styles.suggestionLabel}>
                                Équipements de la chambre :
                            </Text>
                            <View style={styles.roomAmenitiesContainer}>
                                {roomAmenities.map((amenity) => (
                                    <Chip
                                        key={`${index}-${amenity}`}
                                        style={styles.roomAmenityChip}
                                        selected={room.amenities.includes(amenity)}
                                        onPress={() => toggleRoomAmenity(index, amenity)}
                                        disabled={isSubmitting}
                                        mode="outlined"
                                    >
                                        {amenity}
                                    </Chip>
                                ))}
                            </View>

                            {/* Room Availability */}
                            <View style={styles.availabilityContainer}>
                                <Text>Chambre disponible</Text>
                                <Switch
                                    value={room.available}
                                    onValueChange={value => updateRoom(index, 'available', value)}
                                    disabled={isSubmitting}
                                />
                            </View>
                        </Card.Content>
                    </Card>
                ))}

                {/* Bouton pour ajouter une chambre */}
                <Card style={styles.card}>
                    <Card.Content>
                        <Button
                            mode="outlined"
                            icon="plus"
                            onPress={addRoom}
                            disabled={isSubmitting}
                            style={styles.prominentAddButton}
                            contentStyle={styles.prominentAddButtonContent}
                        >
                            Ajouter une chambre
                        </Button>
                    </Card.Content>
                </Card>

                {/* Boutons d'action */}
                <View style={styles.actionButtons}>
                    <Button
                        mode="contained"
                        onPress={handleSubmit}
                        loading={isSubmitting}
                        disabled={isSubmitting || !isConnected}
                        style={styles.submitButton}
                        icon="check"
                    >
                        {isSubmitting ? 'Ajout en cours...' : 'Ajouter le riad'}
                    </Button>

                    <Button
                        mode="outlined"
                        onPress={() => navigation.goBack()}
                        disabled={isSubmitting}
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
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: '#666',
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
    errorCard: {
        backgroundColor: '#ffebee',
        borderColor: theme.colors.error,
        borderWidth: 1,
    },
    errorText: {
        color: theme.colors.error,
        textAlign: 'center',
        fontWeight: '500',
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
        margin: 16,
        marginVertical: 8,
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
        marginBottom: 16,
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
        height: 50,
    },
    prominentAddButton: {
        backgroundColor: theme.colors.primary,
        marginBottom: 20,
        marginTop: 8,
        elevation: 3,
    },
    prominentAddButtonContent: {
        paddingVertical: 12,
        paddingHorizontal: 16,
    },
});

export default AddRiadScreen;