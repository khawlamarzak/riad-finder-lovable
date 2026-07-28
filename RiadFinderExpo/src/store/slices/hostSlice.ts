// src/store/slices/hostSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Riad, RoomType } from '../../utils/mockData';

interface HostState {
    isHost: boolean;
    riads: Riad[];
    bookingsReceived: Array<{
        id: string;
        riadId: string;
        roomId: string;
        userName: string;
        userEmail: string;
        checkInDate: string;
        checkOutDate: string;
        guests: number;
        totalPrice: number;
        status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
        createdAt: string;
    }>;
    earnings: {
        total: number;
        thisMonth: number;
        lastMonth: number;
    };
    isLoading: boolean;
    error: string | null;
}

const initialState: HostState = {
    isHost: false,
    riads: [],
    bookingsReceived: [],
    earnings: {
        total: 0,
        thisMonth: 0,
        lastMonth: 0,
    },
    isLoading: false,
    error: null,
};

const hostSlice = createSlice({
    name: 'host',
    initialState,
    reducers: {
        // Toggle host mode
        setHostMode: (state, action: PayloadAction<boolean>) => {
            state.isHost = action.payload;
        },

        // Load host riads
        loadRiadsStart: (state) => {
            state.isLoading = true;
            state.error = null;
        },
        loadRiadsSuccess: (state, action: PayloadAction<Riad[]>) => {
            state.isLoading = false;
            state.riads = action.payload;
            state.error = null;
        },
        loadRiadsFailure: (state, action: PayloadAction<string>) => {
            state.isLoading = false;
            state.error = action.payload;
        },

        // Add a new riad
        addRiadStart: (state) => {
            state.isLoading = true;
            state.error = null;
        },
        addRiadSuccess: (state, action: PayloadAction<Riad>) => {
            state.isLoading = false;
            state.riads.push(action.payload);
            state.error = null;
        },
        addRiadFailure: (state, action: PayloadAction<string>) => {
            state.isLoading = false;
            state.error = action.payload;
        },

        // Update riad
        updateRiadStart: (state) => {
            state.isLoading = true;
            state.error = null;
        },
        updateRiadSuccess: (state, action: PayloadAction<Riad>) => {
            state.isLoading = false;
            const index = state.riads.findIndex(r => r.id === action.payload.id);
            if (index !== -1) {
                state.riads[index] = action.payload;
            }
            state.error = null;
        },
        updateRiadFailure: (state, action: PayloadAction<string>) => {
            state.isLoading = false;
            state.error = action.payload;
        },

        // Add room to riad
        addRoomStart: (state) => {
            state.isLoading = true;
            state.error = null;
        },
        addRoomSuccess: (state, action: PayloadAction<{riadId: string, room: RoomType}>) => {
            state.isLoading = false;
            const riad = state.riads.find(r => r.id === action.payload.riadId);
            if (riad) {
                riad.rooms.push(action.payload.room);
            }
            state.error = null;
        },
        addRoomFailure: (state, action: PayloadAction<string>) => {
            state.isLoading = false;
            state.error = action.payload;
        },

        // Load bookings
        loadBookingsStart: (state) => {
            state.isLoading = true;
            state.error = null;
        },
        loadBookingsSuccess: (state, action: PayloadAction<HostState['bookingsReceived']>) => {
            state.isLoading = false;
            state.bookingsReceived = action.payload;

            // Calculate earnings
            const total = action.payload.reduce((sum, booking) => {
                return booking.status !== 'cancelled' ? sum + booking.totalPrice : sum;
            }, 0);

            const now = new Date();
            const thisMonth = now.getMonth();
            const thisYear = now.getFullYear();

            const thisMonthEarnings = action.payload.reduce((sum, booking) => {
                const bookingDate = new Date(booking.createdAt);
                return (
                    booking.status !== 'cancelled' &&
                    bookingDate.getMonth() === thisMonth &&
                    bookingDate.getFullYear() === thisYear
                ) ? sum + booking.totalPrice : sum;
            }, 0);

            const lastMonth = thisMonth === 0 ? 11 : thisMonth - 1;
            const lastMonthYear = thisMonth === 0 ? thisYear - 1 : thisYear;

            const lastMonthEarnings = action.payload.reduce((sum, booking) => {
                const bookingDate = new Date(booking.createdAt);
                return (
                    booking.status !== 'cancelled' &&
                    bookingDate.getMonth() === lastMonth &&
                    bookingDate.getFullYear() === lastMonthYear
                ) ? sum + booking.totalPrice : sum;
            }, 0);

            state.earnings = {
                total,
                thisMonth: thisMonthEarnings,
                lastMonth: lastMonthEarnings,
            };

            state.error = null;
        },
        loadBookingsFailure: (state, action: PayloadAction<string>) => {
            state.isLoading = false;
            state.error = action.payload;
        },

        // Update booking status
        updateBookingStatusStart: (state) => {
            state.isLoading = true;
            state.error = null;
        },
        updateBookingStatusSuccess: (state, action: PayloadAction<{id: string, status: HostState['bookingsReceived'][0]['status']}>) => {
            state.isLoading = false;
            const booking = state.bookingsReceived.find(b => b.id === action.payload.id);
            if (booking) {
                booking.status = action.payload.status;
            }
            state.error = null;
        },
        updateBookingStatusFailure: (state, action: PayloadAction<string>) => {
            state.isLoading = false;
            state.error = action.payload;
        },
    },
});

export const {
    setHostMode,
    loadRiadsStart,
    loadRiadsSuccess,
    loadRiadsFailure,
    addRiadStart,
    addRiadSuccess,
    addRiadFailure,
    updateRiadStart,
    updateRiadSuccess,
    updateRiadFailure,
    addRoomStart,
    addRoomSuccess,
    addRoomFailure,
    loadBookingsStart,
    loadBookingsSuccess,
    loadBookingsFailure,
    updateBookingStatusStart,
    updateBookingStatusSuccess,
    updateBookingStatusFailure,
} = hostSlice.actions;

export default hostSlice.reducer;