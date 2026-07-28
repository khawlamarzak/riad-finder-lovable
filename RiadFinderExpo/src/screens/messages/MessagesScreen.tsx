// src/screens/messages/MessagesScreen.tsx
import React, { useEffect } from 'react';
import {
    View,
    StyleSheet,
    FlatList,
    TouchableOpacity,
} from 'react-native';
import {
    Text,
    Title,
    Card,
    Avatar,
    Badge,
    ActivityIndicator,
    FAB,
    Searchbar,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import {
    loadConversationsStart,
    loadConversationsSuccess,
    setActiveConversation,
    Conversation,
} from '../../store/slices/messageSlice';
import { theme } from '../../styles/theme';

const MessagesScreen: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigation = useNavigation();

    const { conversations, isLoading } = useSelector((state: RootState) => state.messages);
    const { user } = useSelector((state: RootState) => state.auth);
    const { isHost } = useSelector((state: RootState) => state.host);

    const [searchQuery, setSearchQuery] = React.useState<string>('');

    // Charger les conversations
    useEffect(() => {
        dispatch(loadConversationsStart());

        // Simuler le chargement des données avec setTimeout corrigé
        const timer: any = setTimeout(() => {
            const fakeConversations: Conversation[] = [
                {
                    id: 'conv1',
                    hostId: 'host1',
                    hostName: 'Ahmed Ben Ali',
                    guestId: 'guest1',
                    guestName: 'Sophie Martin',
                    riadId: 'riad1',
                    riadName: 'Riad Yasmine Palace',
                    bookingId: 'booking1',
                    lastMessage: {
                        id: 'msg1',
                        conversationId: 'conv1',
                        senderId: 'guest1',
                        senderName: 'Sophie Martin',
                        senderType: 'guest',
                        recipientId: 'host1',
                        recipientName: 'Ahmed Ben Ali',
                        content: 'Bonjour ! Le petit déjeuner est-il inclus dans le prix ? Merci 😊',
                        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
                        read: false,
                        type: 'text',
                    },
                    unreadCount: 2,
                    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
                    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
                },
                {
                    id: 'conv2',
                    hostId: 'host1',
                    hostName: 'Fatima Zahra',
                    guestId: 'guest2',
                    guestName: 'Thomas Dupont',
                    riadId: 'riad3',
                    riadName: 'Riad Océan Bleu',
                    lastMessage: {
                        id: 'msg2',
                        conversationId: 'conv2',
                        senderId: 'host1',
                        senderName: 'Fatima Zahra',
                        senderType: 'host',
                        recipientId: 'guest2',
                        recipientName: 'Thomas Dupont',
                        content: 'Parfait ! Je vous enverrai les détails d\'accès et les recommandations pour les restaurants du coin. À bientôt ! 🏖️',
                        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
                        read: true,
                        type: 'text',
                    },
                    unreadCount: 0,
                    createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
                    updatedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
                },
                {
                    id: 'conv3',
                    hostId: 'host3',
                    hostName: 'Youssef Alami',
                    guestId: 'guest3',
                    guestName: 'Emma Laurent',
                    riadId: 'riad5',
                    riadName: 'Riad Chefchaouen Bleu',
                    lastMessage: {
                        id: 'msg3',
                        conversationId: 'conv3',
                        senderId: 'guest3',
                        senderName: 'Emma Laurent',
                        senderType: 'guest',
                        recipientId: 'host3',
                        recipientName: 'Youssef Alami',
                        content: 'Super ! Pouvez-vous aussi me recommander les meilleurs spots photo dans la ville bleue ? 📸',
                        timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
                        read: false,
                        type: 'text',
                    },
                    unreadCount: 1,
                    createdAt: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
                    updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
                },
                {
                    id: 'conv4',
                    hostId: 'host4',
                    hostName: 'Rachid Bennani',
                    guestId: 'guest4',
                    guestName: 'Lucas Moreau',
                    riadId: 'riad4',
                    riadName: 'Riad Sahara Doré',
                    lastMessage: {
                        id: 'msg4',
                        conversationId: 'conv4',
                        senderId: 'host4',
                        senderName: 'Rachid Bennani',
                        senderType: 'host',
                        recipientId: 'guest4',
                        recipientName: 'Lucas Moreau',
                        content: 'Oui bien sûr ! J\'organise une excursion dans le désert demain soir avec bivouac et dîner traditionnel. Ça vous intéresse ? 🐪',
                        timestamp: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
                        read: true,
                        type: 'text',
                    },
                    unreadCount: 0,
                    createdAt: new Date(Date.now() - 96 * 60 * 60 * 1000).toISOString(),
                    updatedAt: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
                },
                {
                    id: 'conv5',
                    hostId: 'host5',
                    hostName: 'Aicha Mansouri',
                    guestId: 'guest5',
                    guestName: 'Marie Dubois',
                    riadId: 'riad2',
                    riadName: 'Riad Atlas Authentique',
                    lastMessage: {
                        id: 'msg5',
                        conversationId: 'conv5',
                        senderId: 'guest5',
                        senderName: 'Marie Dubois',
                        senderType: 'guest',
                        recipientId: 'host5',
                        recipientName: 'Aicha Mansouri',
                        content: 'Bonjour ! Je souhaiterais réserver le hammam pour demain matin. Est-ce possible ?',
                        timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
                        read: false,
                        type: 'text',
                    },
                    unreadCount: 1,
                    createdAt: new Date(Date.now() - 120 * 60 * 60 * 1000).toISOString(),
                    updatedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
                },
                {
                    id: 'conv6',
                    hostId: 'host6',
                    hostName: 'Omar Tazi',
                    guestId: 'guest6',
                    guestName: 'Andrea Silva',
                    riadId: 'riad6',
                    riadName: 'Riad Casablanca Moderne',
                    lastMessage: {
                        id: 'msg6',
                        conversationId: 'conv6',
                        senderId: 'host6',
                        senderName: 'Omar Tazi',
                        senderType: 'host',
                        recipientId: 'guest6',
                        recipientName: 'Andrea Silva',
                        content: 'Merci pour votre séjour ! J\'espère que vous avez apprécié notre riad. N\'hésitez pas à laisser un avis 🌟',
                        timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
                        read: true,
                        type: 'text',
                    },
                    unreadCount: 0,
                    createdAt: new Date(Date.now() - 168 * 60 * 60 * 1000).toISOString(),
                    updatedAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
                },
            ];

            dispatch(loadConversationsSuccess(fakeConversations));
        }, 1000);

        // Cleanup function
        return () => {
            if (timer) {
                clearTimeout(timer);
            }
        };
    }, [dispatch]);

    // Filtrer les conversations selon la recherche
    const filteredConversations = conversations.filter((conversation: Conversation) => {
        const searchTerm = searchQuery.toLowerCase();
        const otherUserName = isHost ? conversation.guestName : conversation.hostName;
        const riadName = conversation.riadName || '';

        return otherUserName.toLowerCase().includes(searchTerm) ||
            riadName.toLowerCase().includes(searchTerm) ||
            (conversation.lastMessage?.content.toLowerCase().includes(searchTerm));
    });

    // Formater l'heure du dernier message
    const formatTime = (timestamp: string): string => {
        const now = new Date();
        const messageTime = new Date(timestamp);
        const diffInHours = Math.abs(now.getTime() - messageTime.getTime()) / (1000 * 60 * 60);

        if (diffInHours < 1) {
            const diffInMinutes = Math.floor(diffInHours * 60);
            return `${diffInMinutes}min`;
        } else if (diffInHours < 24) {
            return `${Math.floor(diffInHours)}h`;
        } else {
            const diffInDays = Math.floor(diffInHours / 24);
            return `${diffInDays}j`;
        }
    };

    // Naviguer vers une conversation
    const openConversation = (conversation: Conversation): void => {
        dispatch(setActiveConversation(conversation.id));
        navigation.navigate('ChatScreen' as never, {
            conversationId: conversation.id,
            otherUserName: isHost ? conversation.guestName : conversation.hostName,
            riadName: conversation.riadName,
        } as never);
    };

    // Ouvrir une nouvelle conversation
    const openNewConversation = (): void => {
        // Pour l'instant, on peut simplement afficher une alerte
        // Plus tard, on pourra créer un écran de sélection d'utilisateur
        navigation.navigate('NewConversationScreen' as never);
    };

    // Rendu d'une conversation
    const renderConversation = ({ item }: { item: Conversation }) => {
        const otherUserName = isHost ? item.guestName : item.hostName;
        const hasUnread = item.unreadCount > 0;

        return (
            <TouchableOpacity
                onPress={() => openConversation(item)}
                activeOpacity={0.7}
            >
                <Card style={[styles.conversationCard, hasUnread && styles.unreadCard]}>
                    <Card.Content>
                        <View style={styles.conversationHeader}>
                            <View style={styles.userInfo}>
                                <Avatar.Text
                                    size={50}
                                    label={otherUserName.split(' ').map(n => n[0]).join('')}
                                    style={[
                                        styles.avatar,
                                        { backgroundColor: hasUnread ? theme.colors.primary : '#666' }
                                    ]}
                                />
                                <View style={styles.conversationDetails}>
                                    <View style={styles.nameRow}>
                                        <Text style={[styles.userName, hasUnread && styles.unreadText]}>
                                            {otherUserName}
                                        </Text>
                                        {item.lastMessage && (
                                            <Text style={styles.timestamp}>
                                                {formatTime(item.lastMessage.timestamp)}
                                            </Text>
                                        )}
                                    </View>

                                    {item.riadName && (
                                        <Text style={styles.riadName}>📍 {item.riadName}</Text>
                                    )}

                                    {item.lastMessage && (
                                        <Text
                                            style={[styles.lastMessage, hasUnread && styles.unreadText]}
                                            numberOfLines={2}
                                        >
                                            {item.lastMessage.senderType === (isHost ? 'host' : 'guest') ? 'Vous: ' : ''}
                                            {item.lastMessage.content}
                                        </Text>
                                    )}
                                </View>
                            </View>

                            {hasUnread && (
                                <Badge style={styles.unreadBadge} size={20}>
                                    {item.unreadCount > 9 ? '9+' : item.unreadCount}
                                </Badge>
                            )}
                        </View>
                    </Card.Content>
                </Card>
            </TouchableOpacity>
        );
    };

    if (isLoading) {
        return (
            <View style={[styles.container, styles.centered]}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={styles.loadingText}>Chargement des conversations...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* En-tête avec titre */}
            <View style={styles.header}>
                <Title style={styles.headerTitle}>Messages</Title>
                <Text style={styles.headerSubtitle}>
                    {conversations.length} conversation{conversations.length > 1 ? 's' : ''}
                </Text>
            </View>

            {/* Barre de recherche */}
            <View style={styles.searchContainer}>
                <Searchbar
                    placeholder="Rechercher une conversation..."
                    onChangeText={setSearchQuery}
                    value={searchQuery}
                    style={styles.searchbar}
                    iconColor={theme.colors.primary}
                />
            </View>

            {/* Liste des conversations */}
            {filteredConversations.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>
                        {searchQuery
                            ? 'Aucune conversation ne correspond à votre recherche'
                            : 'Vous n\'avez pas encore de conversations'}
                    </Text>
                    {!searchQuery && (
                        <Text style={styles.emptySubText}>
                            Les messages avec vos {isHost ? 'clients' : 'hôtes'} apparaîtront ici
                        </Text>
                    )}
                </View>
            ) : (
                <FlatList
                    data={filteredConversations}
                    renderItem={renderConversation}
                    keyExtractor={(item: Conversation) => item.id}
                    contentContainerStyle={styles.listContainer}
                    showsVerticalScrollIndicator={false}
                    initialNumToRender={10}
                    maxToRenderPerBatch={10}
                    windowSize={10}
                />
            )}

            {/* Bouton pour créer une nouvelle conversation */}
            <FAB
                style={styles.fab}
                icon="plus"
                label="Nouveau"
                onPress={openNewConversation}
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
        padding: 16,
        paddingBottom: 8,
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
    searchContainer: {
        padding: 16,
        paddingBottom: 8,
        backgroundColor: 'white',
    },
    searchbar: {
        elevation: 1,
        borderRadius: 25,
    },
    listContainer: {
        paddingBottom: 100,
        paddingTop: 8,
    },
    conversationCard: {
        marginHorizontal: 16,
        marginVertical: 4,
        borderRadius: 12,
        elevation: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    unreadCard: {
        borderLeftWidth: 4,
        borderLeftColor: theme.colors.primary,
        elevation: 2,
    },
    conversationHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    avatar: {
        marginRight: 12,
    },
    conversationDetails: {
        flex: 1,
    },
    nameRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    userName: {
        fontSize: 16,
        fontWeight: '500',
        color: '#333',
        flex: 1,
    },
    unreadText: {
        fontWeight: 'bold',
        color: theme.colors.primary,
    },
    timestamp: {
        fontSize: 12,
        color: '#999',
        marginLeft: 8,
    },
    riadName: {
        fontSize: 12,
        color: theme.colors.secondary || '#FF9800',
        marginBottom: 4,
        fontWeight: '500',
    },
    lastMessage: {
        fontSize: 14,
        color: '#666',
        lineHeight: 18,
    },
    unreadBadge: {
        backgroundColor: theme.colors.primary,
        marginLeft: 8,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 32,
    },
    emptyText: {
        fontSize: 18,
        textAlign: 'center',
        color: '#666',
        marginBottom: 8,
    },
    emptySubText: {
        fontSize: 14,
        textAlign: 'center',
        color: '#999',
    },
    fab: {
        position: 'absolute',
        margin: 16,
        right: 0,
        bottom: 0,
        backgroundColor: theme.colors.primary,
    },
});

export default MessagesScreen;