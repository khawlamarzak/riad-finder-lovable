// src/api/api.ts - Service API final RiadFinder - VERSION CORRIGÉE REACT NATIVE
// Pour tester sur téléphone physique avec Expo Go : utilisez votre IP locale
// const API_BASE_URL = 'http://192.168.1.68:5000/api';

// Pour tester sur web (même ordinateur) : utilisez localhost
const API_BASE_URL = 'http://localhost:5000/api';

// Interface pour la gestion des erreurs
interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    user?: any;
    token?: string;
    message?: string;
    error?: string;
    total?: number;
    page?: number;
    totalPages?: number;
}

// Interface pour les filtres de recherche
interface SearchFilters {
    city?: string;
    minPrice?: number;
    maxPrice?: number;
    page?: number;
    limit?: number;
    amenities?: string[];
}

// Interface pour les données de booking
interface BookingData {
    riadId: string;
    roomId: string;
    checkInDate: string;
    checkOutDate: string;
    guests: number;
    specialRequests?: string;
}

// Interface pour les données de riad
interface RiadData {
    name: string;
    city: string;
    region?: string;
    description: string;
    price: number;
    image?: string;
    images?: string[];
    amenities?: string[];
    rooms?: Array<{
        name: string;
        price: number;
        capacity: number;
        amenities: string[];
        available: boolean;
    }>;
    address?: string;
    phone?: string;
    email?: string;
    coordinates?: {
        latitude: number;
        longitude: number;
    };
}

// Interface pour les messages
interface MessageData {
    conversationId: string;
    content: string;
    type?: 'text' | 'image' | 'file';
    recipientId: string;
}

// Interface pour les données utilisateur
interface UserData {
    name?: string;
    email?: string;
    phone?: string;
    avatar?: string;
    bio?: string;
    language?: string;
    notifications?: {
        email: boolean;
        push: boolean;
        sms: boolean;
    };
    preferences?: {
        currency: string;
        theme: 'light' | 'dark';
    };
}

class ApiService {
    private token: string | null = null;

    // Définir le token d'authentification
    setToken(token: string) {
        this.token = token;
    }

    // Supprimer le token
    clearToken() {
        this.token = null;
    }

    // Méthode utilitaire pour créer les paramètres d'URL (compatible React Native)
    private buildQueryString(params: Record<string, string | number | string[]>): string {
        const queryParams: string[] = [];

        for (const [key, value] of Object.entries(params)) {
            if (value !== undefined && value !== null) {
                if (Array.isArray(value)) {
                    value.forEach(item => {
                        queryParams.push(`${encodeURIComponent(key)}=${encodeURIComponent(item)}`);
                    });
                } else {
                    queryParams.push(`${encodeURIComponent(key)}=${encodeURIComponent(value.toString())}`);
                }
            }
        }

        return queryParams.length > 0 ? `?${queryParams.join('&')}` : '';
    }

    // Méthode utilitaire pour gérer les réponses
    private async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
        try {
            const contentType = response.headers.get('content-type');
            let data: any;

            if (contentType && contentType.includes('application/json')) {
                data = await response.json();
            } else {
                const text = await response.text();
                data = { message: text };
            }

            if (!response.ok) {
                throw new Error(data.message || `HTTP ${response.status}: ${response.statusText}`);
            }

            return {
                success: true,
                ...data
            };
        } catch (error) {
            console.error('Erreur API:', error);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Erreur inconnue',
                message: error instanceof Error ? error.message : 'Erreur inconnue'
            };
        }
    }

    // Méthodes utilitaires pour les headers avec authentification
    private getAuthHeaders(includeAuth: boolean = false): Record<string, string> {
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        };

        if (includeAuth && this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        return headers;
    }

    // Test de connexion
    async test(): Promise<ApiResponse> {
        try {
            const response = await fetch(`${API_BASE_URL}/test`, {
                method: 'GET',
                headers: this.getAuthHeaders(),
            });
            return this.handleResponse(response);
        } catch (error) {
            console.error('Erreur test API:', error);
            return {
                success: false,
                error: 'Impossible de se connecter au serveur'
            };
        }
    }

    // ================== AUTHENTIFICATION ==================

    // Authentification - Inscription
    async register(name: string, email: string, password: string): Promise<ApiResponse> {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
                body: JSON.stringify({ name, email, password }),
            });

            const result = await this.handleResponse(response);

            // Sauvegarder le token automatiquement
            if (result.success && result.token) {
                this.setToken(result.token);
            }

            return result;
        } catch (error) {
            console.error('Erreur inscription:', error);
            return {
                success: false,
                error: 'Erreur lors de l\'inscription'
            };
        }
    }

    // Authentification - Connexion
    async login(email: string, password: string): Promise<ApiResponse> {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
                body: JSON.stringify({ email, password }),
            });

            const result = await this.handleResponse(response);

            // Sauvegarder le token automatiquement
            if (result.success && result.token) {
                this.setToken(result.token);
            }

            return result;
        } catch (error) {
            console.error('Erreur connexion:', error);
            return {
                success: false,
                error: 'Erreur lors de la connexion'
            };
        }
    }

    // Déconnexion
    async logout(): Promise<ApiResponse> {
        try {
            // Optionnel: appeler l'API de déconnexion côté serveur
            if (this.token) {
                try {
                    await fetch(`${API_BASE_URL}/auth/logout`, {
                        method: 'POST',
                        headers: this.getAuthHeaders(true),
                    });
                } catch (error) {
                    console.warn('Erreur lors de la déconnexion côté serveur:', error);
                }
            }

            this.clearToken();
            return {
                success: true,
                message: 'Déconnexion réussie'
            };
        } catch (error) {
            console.error('Erreur déconnexion:', error);
            return {
                success: false,
                error: 'Erreur lors de la déconnexion'
            };
        }
    }

    // ================== UTILISATEURS ==================

    // Récupérer les statistiques utilisateur
    async getUserStats(userId: string): Promise<ApiResponse> {
        try {
            const response = await fetch(`${API_BASE_URL}/users/${userId}/stats`, {
                method: 'GET',
                headers: this.getAuthHeaders(true),
            });
            return this.handleResponse(response);
        } catch (error) {
            console.error('Erreur récupération statistiques utilisateur:', error);
            return {
                success: false,
                error: 'Erreur lors de la récupération des statistiques'
            };
        }
    }

    // Mettre à jour le profil utilisateur
    async updateProfile(userData: Partial<UserData>): Promise<ApiResponse> {
        try {
            const response = await fetch(`${API_BASE_URL}/users/profile`, {
                method: 'PUT',
                headers: this.getAuthHeaders(true),
                body: JSON.stringify(userData),
            });
            return this.handleResponse(response);
        } catch (error) {
            console.error('Erreur mise à jour profil:', error);
            return {
                success: false,
                error: 'Erreur lors de la mise à jour du profil'
            };
        }
    }

    // Récupérer le profil utilisateur
    async getProfile(): Promise<ApiResponse> {
        try {
            const response = await fetch(`${API_BASE_URL}/users/profile`, {
                method: 'GET',
                headers: this.getAuthHeaders(true),
            });
            return this.handleResponse(response);
        } catch (error) {
            console.error('Erreur récupération profil:', error);
            return {
                success: false,
                error: 'Erreur lors de la récupération du profil'
            };
        }
    }

    // ================== RIADS ==================

    // Riads - Récupérer tous les riads avec filtres
    async getRiads(filters?: SearchFilters): Promise<ApiResponse> {
        try {
            const queryParams: Record<string, string | number | string[]> = {};

            if (filters?.city) queryParams.city = filters.city;
            if (filters?.minPrice !== undefined) queryParams.minPrice = filters.minPrice;
            if (filters?.maxPrice !== undefined) queryParams.maxPrice = filters.maxPrice;
            if (filters?.page !== undefined) queryParams.page = filters.page;
            if (filters?.limit !== undefined) queryParams.limit = filters.limit;
            if (filters?.amenities && filters.amenities.length > 0) {
                queryParams.amenities = filters.amenities;
            }

            const queryString = this.buildQueryString(queryParams);
            const url = `${API_BASE_URL}/riads${queryString}`;

            const response = await fetch(url, {
                method: 'GET',
                headers: this.getAuthHeaders(),
            });
            return this.handleResponse(response);
        } catch (error) {
            console.error('Erreur récupération riads:', error);
            return {
                success: false,
                error: 'Erreur lors de la récupération des riads'
            };
        }
    }

    // Riads - Récupérer un riad spécifique
    async getRiad(id: string): Promise<ApiResponse> {
        try {
            const response = await fetch(`${API_BASE_URL}/riads/${id}`, {
                method: 'GET',
                headers: this.getAuthHeaders(),
            });
            return this.handleResponse(response);
        } catch (error) {
            console.error('Erreur récupération riad:', error);
            return {
                success: false,
                error: 'Erreur lors de la récupération du riad'
            };
        }
    }

    // Riads - Ajouter un nouveau riad
    async createRiad(riadData: RiadData): Promise<ApiResponse> {
        try {
            const response = await fetch(`${API_BASE_URL}/riads`, {
                method: 'POST',
                headers: this.getAuthHeaders(true),
                body: JSON.stringify(riadData),
            });
            return this.handleResponse(response);
        } catch (error) {
            console.error('Erreur création riad:', error);
            return {
                success: false,
                error: 'Erreur lors de la création du riad'
            };
        }
    }

    // Riads - Mettre à jour un riad
    async updateRiad(id: string, riadData: Partial<RiadData>): Promise<ApiResponse> {
        try {
            const response = await fetch(`${API_BASE_URL}/riads/${id}`, {
                method: 'PUT',
                headers: this.getAuthHeaders(true),
                body: JSON.stringify(riadData),
            });
            return this.handleResponse(response);
        } catch (error) {
            console.error('Erreur mise à jour riad:', error);
            return {
                success: false,
                error: 'Erreur lors de la mise à jour du riad'
            };
        }
    }

    // Riads - Supprimer un riad
    async deleteRiad(id: string): Promise<ApiResponse> {
        try {
            const response = await fetch(`${API_BASE_URL}/riads/${id}`, {
                method: 'DELETE',
                headers: this.getAuthHeaders(true),
            });
            return this.handleResponse(response);
        } catch (error) {
            console.error('Erreur suppression riad:', error);
            return {
                success: false,
                error: 'Erreur lors de la suppression du riad'
            };
        }
    }

    // ================== RÉSERVATIONS ==================

    // Réservations - Créer une réservation
    async createBooking(bookingData: BookingData): Promise<ApiResponse> {
        try {
            const response = await fetch(`${API_BASE_URL}/bookings`, {
                method: 'POST',
                headers: this.getAuthHeaders(true),
                body: JSON.stringify(bookingData),
            });
            return this.handleResponse(response);
        } catch (error) {
            console.error('Erreur création réservation:', error);
            return {
                success: false,
                error: 'Erreur lors de la création de la réservation'
            };
        }
    }

    // Réservations - Récupérer les réservations de l'utilisateur connecté
    async getBookings(): Promise<ApiResponse> {
        try {
            const response = await fetch(`${API_BASE_URL}/bookings`, {
                method: 'GET',
                headers: this.getAuthHeaders(true),
            });
            return this.handleResponse(response);
        } catch (error) {
            console.error('Erreur récupération réservations:', error);
            return {
                success: false,
                error: 'Erreur lors de la récupération des réservations'
            };
        }
    }

    // Réservations - Mettre à jour le statut d'une réservation
    async updateBookingStatus(bookingId: string, status: string): Promise<ApiResponse> {
        try {
            const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}/status`, {
                method: 'PUT',
                headers: this.getAuthHeaders(true),
                body: JSON.stringify({ status }),
            });
            return this.handleResponse(response);
        } catch (error) {
            console.error('Erreur mise à jour statut réservation:', error);
            return {
                success: false,
                error: 'Erreur lors de la mise à jour du statut'
            };
        }
    }

    // ================== VILLES ==================

    // Villes - Récupérer la liste des villes
    async getCities(): Promise<ApiResponse> {
        try {
            const response = await fetch(`${API_BASE_URL}/cities`, {
                method: 'GET',
                headers: this.getAuthHeaders(),
            });
            return this.handleResponse(response);
        } catch (error) {
            console.error('Erreur récupération villes:', error);
            return {
                success: false,
                error: 'Erreur lors de la récupération des villes'
            };
        }
    }

    // ================== FAVORIS ==================

    // Favoris - Récupérer les favoris
    async getFavorites(userId: string): Promise<ApiResponse> {
        try {
            const response = await fetch(`${API_BASE_URL}/favorites/${userId}`, {
                method: 'GET',
                headers: this.getAuthHeaders(true),
            });
            return this.handleResponse(response);
        } catch (error) {
            console.error('Erreur récupération favoris:', error);
            return {
                success: false,
                error: 'Erreur lors de la récupération des favoris'
            };
        }
    }

    // Favoris - Ajouter aux favoris
    async addToFavorites(riadId: string): Promise<ApiResponse> {
        try {
            const response = await fetch(`${API_BASE_URL}/favorites`, {
                method: 'POST',
                headers: this.getAuthHeaders(true),
                body: JSON.stringify({ riadId }),
            });
            return this.handleResponse(response);
        } catch (error) {
            console.error('Erreur ajout favori:', error);
            return {
                success: false,
                error: 'Erreur lors de l\'ajout aux favoris'
            };
        }
    }

    // Favoris - Retirer des favoris
    async removeFromFavorites(riadId: string): Promise<ApiResponse> {
        try {
            const response = await fetch(`${API_BASE_URL}/favorites/${riadId}`, {
                method: 'DELETE',
                headers: this.getAuthHeaders(true),
            });
            return this.handleResponse(response);
        } catch (error) {
            console.error('Erreur suppression favori:', error);
            return {
                success: false,
                error: 'Erreur lors de la suppression des favoris'
            };
        }
    }

    // ================== MESSAGES ==================

    // Messages - Récupérer les conversations
    async getConversations(userId: string): Promise<ApiResponse> {
        try {
            const response = await fetch(`${API_BASE_URL}/conversations/${userId}`, {
                method: 'GET',
                headers: this.getAuthHeaders(true),
            });
            return this.handleResponse(response);
        } catch (error) {
            console.error('Erreur récupération conversations:', error);
            return {
                success: false,
                error: 'Erreur lors de la récupération des conversations'
            };
        }
    }

    // Messages - Récupérer les messages d'une conversation
    async getMessages(conversationId: string): Promise<ApiResponse> {
        try {
            const response = await fetch(`${API_BASE_URL}/conversations/${conversationId}/messages`, {
                method: 'GET',
                headers: this.getAuthHeaders(true),
            });
            return this.handleResponse(response);
        } catch (error) {
            console.error('Erreur récupération messages:', error);
            return {
                success: false,
                error: 'Erreur lors de la récupération des messages'
            };
        }
    }

    // Messages - Envoyer un message
    async sendMessage(messageData: MessageData): Promise<ApiResponse> {
        try {
            const response = await fetch(`${API_BASE_URL}/messages`, {
                method: 'POST',
                headers: this.getAuthHeaders(true),
                body: JSON.stringify(messageData),
            });
            return this.handleResponse(response);
        } catch (error) {
            console.error('Erreur envoi message:', error);
            return {
                success: false,
                error: 'Erreur lors de l\'envoi du message'
            };
        }
    }

    // Messages - Marquer comme lu
    async markConversationAsRead(conversationId: string): Promise<ApiResponse> {
        try {
            const response = await fetch(`${API_BASE_URL}/conversations/${conversationId}/read`, {
                method: 'PATCH',
                headers: this.getAuthHeaders(true),
            });
            return this.handleResponse(response);
        } catch (error) {
            console.error('Erreur marquage lu:', error);
            return {
                success: false,
                error: 'Erreur lors du marquage comme lu'
            };
        }
    }

    // Messages - Supprimer une conversation
    async deleteConversation(conversationId: string): Promise<ApiResponse> {
        try {
            const response = await fetch(`${API_BASE_URL}/conversations/${conversationId}`, {
                method: 'DELETE',
                headers: this.getAuthHeaders(true),
            });
            return this.handleResponse(response);
        } catch (error) {
            console.error('Erreur suppression conversation:', error);
            return {
                success: false,
                error: 'Erreur lors de la suppression de la conversation'
            };
        }
    }

    // ================== MODE HÔTE ==================

    // Mode hôte - Dashboard
    async getHostDashboard(): Promise<ApiResponse> {
        try {
            const response = await fetch(`${API_BASE_URL}/host/dashboard`, {
                method: 'GET',
                headers: this.getAuthHeaders(true),
            });
            return this.handleResponse(response);
        } catch (error) {
            console.error('Erreur dashboard hôte:', error);
            return {
                success: false,
                error: 'Erreur lors du chargement du dashboard'
            };
        }
    }

    // Mode hôte - Récupérer les riads de l'hôte
    async getHostRiads(): Promise<ApiResponse> {
        try {
            const response = await fetch(`${API_BASE_URL}/host/riads`, {
                method: 'GET',
                headers: this.getAuthHeaders(true),
            });
            return this.handleResponse(response);
        } catch (error) {
            console.error('Erreur riads hôte:', error);
            return {
                success: false,
                error: 'Erreur lors de la récupération des riads'
            };
        }
    }

    // Mode hôte - Récupérer les réservations reçues
    async getHostBookings(): Promise<ApiResponse> {
        try {
            const response = await fetch(`${API_BASE_URL}/host/bookings`, {
                method: 'GET',
                headers: this.getAuthHeaders(true),
            });
            return this.handleResponse(response);
        } catch (error) {
            console.error('Erreur réservations hôte:', error);
            return {
                success: false,
                error: 'Erreur lors de la récupération des réservations'
            };
        }
    }

    // ================== UTILITAIRES ==================

    // Synchronisation des données
    async syncData(): Promise<ApiResponse> {
        try {
            const response = await fetch(`${API_BASE_URL}/sync`, {
                method: 'GET',
                headers: this.getAuthHeaders(true),
            });
            return this.handleResponse(response);
        } catch (error) {
            console.error('Erreur synchronisation:', error);
            return {
                success: false,
                error: 'Erreur lors de la synchronisation'
            };
        }
    }

    // Méthode pour vérifier la connectivité
    async checkConnection(): Promise<boolean> {
        try {
            const result = await this.test();
            return result.success;
        } catch {
            return false;
        }
    }

    // Méthode pour retry automatique en cas d'échec
    async retryRequest<T>(
        requestFn: () => Promise<ApiResponse<T>>,
        maxRetries: number = 3
    ): Promise<ApiResponse<T>> {
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                const result = await requestFn();
                if (result.success) {
                    return result;
                }

                if (attempt === maxRetries) {
                    return result;
                }

                // Attendre avant de retry (backoff exponentiel)
                await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
            } catch (error) {
                if (attempt === maxRetries) {
                    return {
                        success: false,
                        error: 'Échec après plusieurs tentatives'
                    };
                }
            }
        }

        return {
            success: false,
            error: 'Erreur inattendue'
        };
    }
}

// Instance singleton de l'API
export const api = new ApiService();

// Export des types pour utilisation dans l'app
export type {
    ApiResponse,
    SearchFilters,
    BookingData,
    RiadData,
    MessageData,
    UserData
};