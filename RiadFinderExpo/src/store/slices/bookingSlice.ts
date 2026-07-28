// src/store/slices/bookingSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface BookingInfo {
    id: string;
    riadId: string;
    riadName: string;
    roomId: string;
    roomName: string;
    checkInDate: string;
    checkOutDate: string;
    guests: number;
    price: number;
    totalPrice: number;
    status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
    createdAt: string;
}

interface BookingState {
    currentBooking: {
        riadId: string;
        roomId: string;
        checkInDate: string;
        checkOutDate: string;
        guests: number;
        name: string;
        email: string;
        phone: string;
        specialRequests: string;
    } | null;
    bookings: BookingInfo[];
    isLoading: boolean;
    error: string | null;
}

const initialState: BookingState = {
    currentBooking: null,
    bookings: [],
    isLoading: false,
    error: null,
};

const bookingSlice = createSlice({
    name: 'booking',
    initialState,
    reducers: {
        // Démarrer le processus de réservation
        startBooking: (state, action: PayloadAction<{
            riadId: string;
            roomId: string;
            checkInDate: string;
            checkOutDate: string;
            guests: number;
        }>) => {
            state.currentBooking = {
                ...action.payload,
                name: '',
                email: '',
                phone: '',
                specialRequests: '',
            };
            state.error = null;
        },

        // Mettre à jour les informations de réservation
        updateBookingInfo: (state, action: PayloadAction<Partial<BookingState['currentBooking']>>) => {
            if (state.currentBooking) {
                state.currentBooking = {
                    ...state.currentBooking,
                    ...action.payload,
                };
            }
        },

        // Annuler la réservation en cours
        cancelBookingProcess: (state) => {
            state.currentBooking = null;
            state.error = null;
        },

        // Commencer le processus de confirmation
        confirmBookingStart: (state) => {
            state.isLoading = true;
            state.error = null;
        },

        // Confirmation réussie
        confirmBookingSuccess: (state, action: PayloadAction<BookingInfo>) => {
            state.isLoading = false;
            state.bookings = [action.payload, ...state.bookings];
            state.currentBooking = null;
            state.error = null;
        },

        // Erreur lors de la confirmation
        confirmBookingFailure: (state, action: PayloadAction<string>) => {
            state.isLoading = false;
            state.error = action.payload;
        },

        // Charger les réservations
        loadBookingsStart: (state) => {
            state.isLoading = true;
            state.error = null;
        },

        // Chargement réussi
        loadBookingsSuccess: (state, action: PayloadAction<BookingInfo[]>) => {
            state.isLoading = false;
            state.bookings = action.payload;
            state.error = null;
        },

        // Erreur lors du chargement
        loadBookingsFailure: (state, action: PayloadAction<string>) => {
            state.isLoading = false;
            state.error = action.payload;
        },

        // Annuler une réservation
        cancelBookingStart: (state) => {
            state.isLoading = true;
            state.error = null;
        },

        // Annulation réussie
        cancelBookingSuccess: (state, action: PayloadAction<string>) => {
            state.isLoading = false;
            const bookingId = action.payload;
            state.bookings = state.bookings.map(booking =>
                booking.id === bookingId
                    ? { ...booking, status: 'cancelled' }
                    : booking
            );
            state.error = null;
        },

        // Erreur lors de l'annulation
        cancelBookingFailure: (state, action: PayloadAction<string>) => {
            state.isLoading = false;
            state.error = action.payload;
        },
    },
});

export const {
    startBooking,
    updateBookingInfo,
    cancelBookingProcess,
    confirmBookingStart,
    confirmBookingSuccess,
    confirmBookingFailure,
    loadBookingsStart,
    loadBookingsSuccess,
    loadBookingsFailure,
    cancelBookingStart,
    cancelBookingSuccess,
    cancelBookingFailure,
} = bookingSlice.actions;

export default bookingSlice.reducer;