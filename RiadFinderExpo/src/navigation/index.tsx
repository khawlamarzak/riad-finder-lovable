// src/navigation/index.tsx
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSelector } from 'react-redux';
import { IconButton } from 'react-native-paper';
import { RootState } from '../store';

// Import des écrans
import HomeScreen from '../screens/HomeScreen';
import LoginScreen from '../screens/loginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import SearchScreen from '../screens/SearchScreen';
import ProfileScreen from '../screens/ProfileScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import BookingsScreen from '../screens/BookingsScreen';
import MessagesScreen from '../screens/messages/MessagesScreen';
import ChatScreen from '../screens/messages/ChatScreen';
import RiadDetailScreen from '../screens/RiadDetailScreen';
import BookingScreen from '../screens/BookingsScreen';
import BookingConfirmationScreen from '../screens/BookingConfirmationScreen';

// Écrans hôte
import HostDashboardScreen from '../screens/host/HostDashboardScreen';
import AddRiadScreen from '../screens/host/AddRiadScreen';
import HostBookingsScreen from '../screens/host/HostBookingsScreen';
import HostAnalyticsScreen from '../screens/host/HostAnalyticsScreen';

// src/navigation/index.tsx - Icons pour onglets
tabBarIcon: ({ color }) => <IconButton icon="home-search" iconColor={color} size={24} />  // Recherche
tabBarIcon: ({ color }) => <IconButton icon="heart" iconColor={color} size={24} />        // Favoris
tabBarIcon: ({ color }) => <IconButton icon="calendar-check" iconColor={color} size={24} /> // Réservations
tabBarIcon: ({ color }) => <IconButton icon="chat" iconColor={color} size={24} />         // Messages
tabBarIcon: ({ color }) => <IconButton icon="account-circle" iconColor={color} size={24} /> // Profil

// Types pour la navigation
type AuthStackParamList = {
    Home: undefined;
    Login: undefined;
    Register: undefined;
};

type MainTabParamList = {
    Search: undefined;
    Favorites: undefined;
    Bookings: undefined;
    Messages: undefined;
    Profile: undefined;
};

type RootStackParamList = {
    Home: undefined;
    Login: undefined;
    Register: undefined;
    Main: undefined;
    RiadDetail: { riadId: string };
    Booking: { riadId: string };
    BookingConfirmation: { bookingId: string };
    ChatScreen: { conversationId: string; otherUserName: string; riadName?: string };
    HostDashboard: undefined;
    AddRiad: undefined;
    HostBookings: undefined;
    HostAnalytics: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

// Navigation principale après connexion
const MainTabNavigator: React.FC = () => {
    return (
        <Tab.Navigator
            screenOptions={{
                tabBarActiveTintColor: '#E83A14',
                tabBarInactiveTintColor: 'gray',
                headerShown: true,
            }}
        >
            <Tab.Screen
                name="Search"
                component={SearchScreen}
                options={{
                    title: 'Recherche',
                    tabBarIcon: ({ color }) => <IconButton icon="magnify" iconColor={color} size={24} />
                }}
            />
            <Tab.Screen
                name="Favorites"
                component={FavoritesScreen}
                options={{
                    title: 'Favoris',
                    tabBarIcon: ({ color }) => <IconButton icon="heart" iconColor={color} size={24} />
                }}
            />
            <Tab.Screen
                name="Bookings"
                component={BookingsScreen}
                options={{
                    title: 'Réservations',
                    tabBarIcon: ({ color }) => <IconButton icon="calendar" iconColor={color} size={24} />
                }}
            />
            <Tab.Screen
                name="Messages"
                component={MessagesScreen}
                options={{
                    title: 'Messages',
                    tabBarIcon: ({ color }) => <IconButton icon="message" iconColor={color} size={24} />
                }}
            />
            <Tab.Screen
                name="Profile"
                component={ProfileScreen}
                options={{
                    title: 'Profil',
                    tabBarIcon: ({ color }) => <IconButton icon="account" iconColor={color} size={24} />
                }}
            />
        </Tab.Navigator>
    );
};

// Navigation principale
export const AppNavigator: React.FC = () => {
    // Vérifier si l'utilisateur est connecté
    const { token } = useSelector((state: RootState) => state.auth);

    return (
        <NavigationContainer>
            <Stack.Navigator>
                {!token ? (
                    // ✅ Routes AVANT connexion (quand PAS de token)
                    <>
                        <Stack.Screen
                            name="Home"
                            component={HomeScreen}
                            options={{ headerShown: false }}
                        />
                        <Stack.Screen
                            name="Login"
                            component={LoginScreen}
                            options={{ title: 'Connexion' }}
                        />
                        <Stack.Screen
                            name="Register"
                            component={RegisterScreen}
                            options={{ title: 'Inscription' }}
                        />
                    </>
                ) : (
                    // ✅ Routes APRÈS connexion (quand il Y A un token)
                    <>
                        <Stack.Screen
                            name="Main"
                            component={MainTabNavigator}
                            options={{ headerShown: false }}
                        />

                        {/* Écrans supplémentaires accessibles après connexion */}
                        <Stack.Screen
                            name="RiadDetail"
                            component={RiadDetailScreen}
                            options={{ headerShown: false }}
                        />
                        <Stack.Screen
                            name="Booking"
                            component={BookingScreen}
                            options={{ headerShown: false }}
                        />
                        <Stack.Screen
                            name="BookingConfirmation"
                            component={BookingConfirmationScreen}
                            options={{ headerShown: false }}
                        />
                        <Stack.Screen
                            name="ChatScreen"
                            component={ChatScreen}
                            options={{ headerShown: false }}
                        />

                        {/* Écrans hôte */}
                        <Stack.Screen
                            name="HostDashboard"
                            component={HostDashboardScreen}
                            options={{ title: 'Tableau de bord hôte' }}
                        />
                        <Stack.Screen
                            name="AddRiadScreen"
                            component={AddRiadScreen}
                            options={{ headerShown: false }}
                        />
                        <Stack.Screen
                            name="HostBookings"
                            component={HostBookingsScreen}
                            options={{ title: 'Réservations reçues' }}
                        />
                        <Stack.Screen
                            name="HostAnalytics"
                            component={HostAnalyticsScreen}
                            options={{ title: 'Statistiques' }}
                        />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
};