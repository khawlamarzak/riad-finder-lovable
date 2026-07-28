// src/store/slices/messageSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Message {
    id: string;
    conversationId: string;
    senderId: string;
    senderName: string;
    senderType: 'host' | 'guest';
    recipientId: string;
    recipientName: string;
    content: string;
    timestamp: string;
    read: boolean;
    type: 'text' | 'image' | 'booking_info';
    attachments?: string[];
}

export interface Conversation {
    id: string;
    hostId: string;
    hostName: string;
    guestId: string;
    guestName: string;
    riadId?: string;
    riadName?: string;
    bookingId?: string;
    lastMessage?: Message;
    unreadCount: number;
    createdAt: string;
    updatedAt: string;
}

interface MessageState {
    conversations: Conversation[];
    messages: { [conversationId: string]: Message[] };
    activeConversation: string | null;
    isLoading: boolean;
    error: string | null;
    typingUsers: { [conversationId: string]: string[] };
}

const initialState: MessageState = {
    conversations: [],
    messages: {},
    activeConversation: null,
    isLoading: false,
    error: null,
    typingUsers: {},
};

const messageSlice = createSlice({
    name: 'messages',
    initialState,
    reducers: {
        // Charger les conversations
        loadConversationsStart: (state) => {
            state.isLoading = true;
            state.error = null;
        },
        loadConversationsSuccess: (state, action: PayloadAction<Conversation[]>) => {
            state.isLoading = false;
            state.conversations = action.payload;
            state.error = null;
        },
        loadConversationsFailure: (state, action: PayloadAction<string>) => {
            state.isLoading = false;
            state.error = action.payload;
        },

        // Charger les messages d'une conversation
        loadMessagesStart: (state) => {
            state.isLoading = true;
            state.error = null;
        },
        loadMessagesSuccess: (state, action: PayloadAction<{ conversationId: string; messages: Message[] }>) => {
            state.isLoading = false;
            state.messages[action.payload.conversationId] = action.payload.messages;
            state.error = null;
        },
        loadMessagesFailure: (state, action: PayloadAction<string>) => {
            state.isLoading = false;
            state.error = action.payload;
        },

        // Envoyer un message
        sendMessageStart: (state) => {
            state.isLoading = true;
            state.error = null;
        },
        sendMessageSuccess: (state, action: PayloadAction<Message>) => {
            state.isLoading = false;
            const message = action.payload;

            // Ajouter le message à la conversation
            if (!state.messages[message.conversationId]) {
                state.messages[message.conversationId] = [];
            }
            state.messages[message.conversationId].push(message);

            // Mettre à jour la conversation
            const conversationIndex = state.conversations.findIndex(
                c => c.id === message.conversationId
            );
            if (conversationIndex !== -1) {
                state.conversations[conversationIndex].lastMessage = message;
                state.conversations[conversationIndex].updatedAt = message.timestamp;
            }

            state.error = null;
        },
        sendMessageFailure: (state, action: PayloadAction<string>) => {
            state.isLoading = false;
            state.error = action.payload;
        },

        // Recevoir un nouveau message
        receiveMessage: (state, action: PayloadAction<Message>) => {
            const message = action.payload;

            // Ajouter le message à la conversation
            if (!state.messages[message.conversationId]) {
                state.messages[message.conversationId] = [];
            }
            state.messages[message.conversationId].push(message);

            // Mettre à jour la conversation
            const conversationIndex = state.conversations.findIndex(
                c => c.id === message.conversationId
            );
            if (conversationIndex !== -1) {
                state.conversations[conversationIndex].lastMessage = message;
                state.conversations[conversationIndex].updatedAt = message.timestamp;
                state.conversations[conversationIndex].unreadCount += 1;
            }
        },

        // Marquer les messages comme lus
        markMessagesAsRead: (state, action: PayloadAction<string>) => {
            const conversationId = action.payload;

            // Marquer tous les messages comme lus
            if (state.messages[conversationId]) {
                state.messages[conversationId] = state.messages[conversationId].map(
                    message => ({ ...message, read: true })
                );
            }

            // Réinitialiser le compteur de messages non lus
            const conversationIndex = state.conversations.findIndex(
                c => c.id === conversationId
            );
            if (conversationIndex !== -1) {
                state.conversations[conversationIndex].unreadCount = 0;
            }
        },

        // Créer une nouvelle conversation
        createConversationStart: (state) => {
            state.isLoading = true;
            state.error = null;
        },
        createConversationSuccess: (state, action: PayloadAction<Conversation>) => {
            state.isLoading = false;
            state.conversations.unshift(action.payload);
            state.messages[action.payload.id] = [];
            state.error = null;
        },
        createConversationFailure: (state, action: PayloadAction<string>) => {
            state.isLoading = false;
            state.error = action.payload;
        },

        // Définir la conversation active
        setActiveConversation: (state, action: PayloadAction<string | null>) => {
            state.activeConversation = action.payload;
        },

        // Gestion de la frappe
        setUserTyping: (state, action: PayloadAction<{ conversationId: string; userId: string; userName: string }>) => {
            const { conversationId, userId, userName } = action.payload;
            if (!state.typingUsers[conversationId]) {
                state.typingUsers[conversationId] = [];
            }
            if (!state.typingUsers[conversationId].includes(userName)) {
                state.typingUsers[conversationId].push(userName);
            }
        },

        setUserStoppedTyping: (state, action: PayloadAction<{ conversationId: string; userId: string; userName: string }>) => {
            const { conversationId, userName } = action.payload;
            if (state.typingUsers[conversationId]) {
                state.typingUsers[conversationId] = state.typingUsers[conversationId].filter(
                    name => name !== userName
                );
            }
        },

        // Nettoyer les erreurs
        clearError: (state) => {
            state.error = null;
        },
    },
});

export const {
    loadConversationsStart,
    loadConversationsSuccess,
    loadConversationsFailure,
    loadMessagesStart,
    loadMessagesSuccess,
    loadMessagesFailure,
    sendMessageStart,
    sendMessageSuccess,
    sendMessageFailure,
    receiveMessage,
    markMessagesAsRead,
    createConversationStart,
    createConversationSuccess,
    createConversationFailure,
    setActiveConversation,
    setUserTyping,
    setUserStoppedTyping,
    clearError,
} = messageSlice.actions;

export default messageSlice.reducer;

export class updateConversation {
}