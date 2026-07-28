// src/screens/messages/ChatScreen.tsx
import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    StyleSheet,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    Alert,
} from 'react-native';
import {
    Text,
    TextInput,
    IconButton,
    Card,
    Avatar,
    Appbar,
    ActivityIndicator,
} from 'react-native-paper';
import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import {
    loadMessagesStart,
    loadMessagesSuccess,
    sendMessageStart,
    sendMessageSuccess,
    markMessagesAsRead,
    Message,
} from '../../store/slices/messageSlice';
import { theme } from '../../styles/theme';

// Types pour la navigation
type RootStackParamList = {
    ChatScreen: {
        conversationId: string;
        otherUserName: string;
        riadName?: string;
    };
};

type ChatScreenRouteProp = RouteProp<RootStackParamList, 'ChatScreen'>;
type ChatScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ChatScreen'>;

interface Props {
    route: ChatScreenRouteProp;
    navigation: ChatScreenNavigationProp;
}

const ChatScreen: React.FC<Props> = ({ route, navigation }) => {
    const { conversationId, otherUserName, riadName } = route.params;

    const dispatch = useDispatch<AppDispatch>();
    const flatListRef = useRef<FlatList<Message> | null>(null);

    const { messages, isLoading } = useSelector((state: RootState) => state.messages);
    const { user } = useSelector((state: RootState) => state.auth);
    const { isHost } = useSelector((state: RootState) => state.host);

    const [newMessage, setNewMessage] = useState<string>('');
    const [isSending, setIsSending] = useState<boolean>(false);

    const conversationMessages = messages[conversationId] || [];

    // Charger les messages de la conversation
    useEffect(() => {
        dispatch(loadMessagesStart());

        // Simuler le chargement des messages avec setTimeout corrigé
        const timer: any = setTimeout(() => {
            const fakeMessages: Message[] = [
                {
                    id: 'msg1',
                    conversationId,
                    senderId: isHost ? 'guest1' : 'host1',
                    senderName: otherUserName,
                    senderType: isHost ? 'guest' : 'host',
                    recipientId: user?.email || 'current_user',
                    recipientName: user?.name || 'Moi',
                    content: 'Bonjour ! J\'ai une question concernant ma réservation.',
                    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
                    read: true,
                    type: 'text',
                },
                {
                    id: 'msg2',
                    conversationId,
                    senderId: user?.email || 'current_user',
                    senderName: user?.name || 'Moi',
                    senderType: isHost ? 'host' : 'guest',
                    recipientId: isHost ? 'guest1' : 'host1',
                    recipientName: otherUserName,
                    content: 'Bonjour ! Je suis là pour vous aider. Quelle est votre question ?',
                    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
                    read: true,
                    type: 'text',
                },
                {
                    id: 'msg3',
                    conversationId,
                    senderId: isHost ? 'guest1' : 'host1',
                    senderName: otherUserName,
                    senderType: isHost ? 'guest' : 'host',
                    recipientId: user?.email || 'current_user',
                    recipientName: user?.name || 'Moi',
                    content: 'Le petit déjeuner est-il inclus dans le prix ? Et à quelle heure puis-je faire le check-in ?',
                    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
                    read: true,
                    type: 'text',
                },
                {
                    id: 'msg4',
                    conversationId,
                    senderId: user?.email || 'current_user',
                    senderName: user?.name || 'Moi',
                    senderType: isHost ? 'host' : 'guest',
                    recipientId: isHost ? 'guest1' : 'host1',
                    recipientName: otherUserName,
                    content: 'Oui, le petit déjeuner est inclus ! Le check-in se fait à partir de 15h. Y a-t-il autre chose que je puisse vous expliquer ?',
                    timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
                    read: true,
                    type: 'text',
                },
            ];

            dispatch(loadMessagesSuccess({conversationId, messages: fakeMessages}));
        }, 1000);

        // Cleanup function
        return () => {
            if (timer) {
                clearTimeout(timer);
            }
        };
    }, [dispatch, conversationId, isHost, otherUserName, user?.email, user?.name]);

    // Marquer les messages comme lus lors de l'ouverture
    useEffect(() => {
        if (conversationMessages.length > 0) {
            dispatch(markMessagesAsRead(conversationId));
        }
    }, [dispatch, conversationId, conversationMessages.length]);

    // Envoyer un message
    const sendMessage = (): void => {
        if (!newMessage.trim() || isSending) return;

        setIsSending(true);
        dispatch(sendMessageStart());

        const message: Message = {
            id: Math.random().toString(36).substring(2, 15),
            conversationId,
            senderId: user?.email || 'current_user',
            senderName: user?.name || 'Moi',
            senderType: isHost ? 'host' : 'guest',
            recipientId: isHost ? 'guest1' : 'host1',
            recipientName: otherUserName,
            content: newMessage.trim(),
            timestamp: new Date().toISOString(),
            read: false,
            type: 'text',
        };

        // Simuler l'envoi avec setTimeout corrigé
        const sendTimer: any = setTimeout(() => {
            dispatch(sendMessageSuccess(message));
            setNewMessage('');
            setIsSending(false);

            // Faire défiler vers le bas après un court délai
            const scrollTimer: any = setTimeout(() => {
                flatListRef.current?.scrollToEnd({animated: true});
            }, 100);
        }, 500);
    };

    // Formater l'heure
    const formatTime = (timestamp: string): string => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString('fr-FR', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Rendu d'un message
    const renderMessage = ({ item, index }: { item: Message; index: number }) => {
        const isMyMessage = item.senderId === (user?.email || 'current_user');
        const showAvatar = !isMyMessage && (
            index === conversationMessages.length - 1 ||
            conversationMessages[index + 1]?.senderId !== item.senderId
        );

        return (
            <View style={[
                styles.messageContainer,
                isMyMessage ? styles.myMessageContainer : styles.otherMessageContainer
            ]}>
                {showAvatar && (
                    <Avatar.Text
                        size={32}
                        label={item.senderName.split(' ').map(n => n[0]).join('')}
                        style={styles.messageAvatar}
                    />
                )}

                <View style={[
                    styles.messageBubble,
                    isMyMessage ? styles.myMessageBubble : styles.otherMessageBubble,
                    !showAvatar && !isMyMessage && styles.messageBubbleWithoutAvatar
                ]}>
                    <Text style={[
                        styles.messageText,
                        isMyMessage ? styles.myMessageText : styles.otherMessageText
                    ]}>
                        {item.content}
                    </Text>
                    <Text style={[
                        styles.messageTime,
                        isMyMessage ? styles.myMessageTime : styles.otherMessageTime
                    ]}>
                        {formatTime(item.timestamp)}
                    </Text>
                </View>
            </View>
        );
    };

    // Gérer l'appel téléphonique
    const handlePhoneCall = (): void => {
        Alert.alert(
            'Appel téléphonique',
            'Cette fonctionnalité sera disponible prochainement.',
            [{ text: 'OK', style: 'default' }]
        );
    };

    // Gérer les informations de contact
    const handleContactInfo = (): void => {
        Alert.alert(
            'Informations de contact',
            `Contact: ${otherUserName}${riadName ? `\nRiad: ${riadName}` : ''}`,
            [{ text: 'OK', style: 'default' }]
        );
    };

    if (isLoading && conversationMessages.length === 0) {
        return (
            <View style={styles.container}>
                <Appbar.Header>
                    <Appbar.BackAction onPress={() => navigation.goBack()} />
                    <Appbar.Content title={otherUserName} subtitle={riadName} />
                </Appbar.Header>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={theme.colors.primary} />
                    <Text style={styles.loadingText}>Chargement des messages...</Text>
                </View>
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
                <Appbar.Content
                    title={otherUserName}
                    subtitle={riadName ? `📍 ${riadName}` : undefined}
                />
                <Appbar.Action
                    icon="phone"
                    onPress={handlePhoneCall}
                />
                <Appbar.Action
                    icon="information"
                    onPress={handleContactInfo}
                />
            </Appbar.Header>

            {/* Liste des messages */}
            <FlatList
                ref={flatListRef}
                data={conversationMessages}
                renderItem={renderMessage}
                keyExtractor={(item: Message) => item.id}
                style={styles.messagesList}
                contentContainerStyle={styles.messagesContent}
                onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
                showsVerticalScrollIndicator={false}
                initialNumToRender={20}
                maxToRenderPerBatch={10}
                windowSize={10}
            />

            {/* Zone de saisie */}
            <Card style={styles.inputCard}>
                <View style={styles.inputContainer}>
                    <TextInput
                        value={newMessage}
                        onChangeText={setNewMessage}
                        placeholder="Tapez votre message..."
                        style={styles.textInput}
                        multiline
                        maxLength={500}
                        onSubmitEditing={sendMessage}
                        blurOnSubmit={false}
                        editable={!isSending}
                    />
                    {isSending ? (
                        <ActivityIndicator
                            size="small"
                            color={theme.colors.primary}
                            style={styles.sendingIndicator}
                        />
                    ) : (
                        <IconButton
                            icon="send"
                            size={24}
                            disabled={!newMessage.trim()}
                            onPress={sendMessage}
                            style={[
                                styles.sendButton,
                                !newMessage.trim() && styles.sendButtonDisabled
                            ]}
                            iconColor={
                                !newMessage.trim()
                                    ? theme.colors.outline || '#999'
                                    : theme.colors.primary
                            }
                        />
                    )}
                </View>
            </Card>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: '#666',
    },
    messagesList: {
        flex: 1,
    },
    messagesContent: {
        paddingVertical: 16,
    },
    messageContainer: {
        flexDirection: 'row',
        marginVertical: 2,
        paddingHorizontal: 16,
    },
    myMessageContainer: {
        justifyContent: 'flex-end',
    },
    otherMessageContainer: {
        justifyContent: 'flex-start',
    },
    messageAvatar: {
        marginRight: 8,
        marginTop: 4,
        backgroundColor: theme.colors.primary,
    },
    messageBubble: {
        maxWidth: '75%',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        marginVertical: 2,
    },
    messageBubbleWithoutAvatar: {
        marginLeft: 40,
    },
    myMessageBubble: {
        backgroundColor: theme.colors.primary,
        borderBottomRightRadius: 8,
    },
    otherMessageBubble: {
        backgroundColor: 'white',
        borderBottomLeftRadius: 8,
        elevation: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    messageText: {
        fontSize: 16,
        lineHeight: 20,
    },
    myMessageText: {
        color: 'white',
    },
    otherMessageText: {
        color: '#333',
    },
    messageTime: {
        fontSize: 11,
        marginTop: 4,
    },
    myMessageTime: {
        color: 'rgba(255,255,255,0.8)',
        textAlign: 'right',
    },
    otherMessageTime: {
        color: '#666',
    },
    inputCard: {
        margin: 8,
        borderRadius: 25,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        paddingHorizontal: 8,
        paddingVertical: 4,
        minHeight: 56,
    },
    textInput: {
        flex: 1,
        maxHeight: 100,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 16,
        backgroundColor: 'transparent',
        color: '#333',
    },
    sendButton: {
        margin: 0,
        alignSelf: 'flex-end',
    },
    sendButtonDisabled: {
        opacity: 0.5,
    },
    sendingIndicator: {
        margin: 12,
        alignSelf: 'flex-end',
    },
});

export default ChatScreen;