// src/store/slices/searchSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Riad } from '../../utils/mockData';

interface SearchFilters {
    city: string;
    checkInDate: string;
    checkOutDate: string;
    guests: number;
    minPrice: number;
    maxPrice: number;
    amenities: string[];
}

interface SearchState {
    filters: SearchFilters;
    results: Riad[];
    isLoading: boolean;
    error: string | null;
    hasSearched: boolean;
}

const initialState: SearchState = {
    filters: {
        city: '',
        checkInDate: '',
        checkOutDate: '',
        guests: 1,
        minPrice: 0,
        maxPrice: 1000,
        amenities: [],
    },
    results: [],
    isLoading: false,
    error: null,
    hasSearched: false,
};

const searchSlice = createSlice({
    name: 'search',
    initialState,
    reducers: {
        updateFilters: (state, action: PayloadAction<Partial<SearchFilters>>) => {
            state.filters = { ...state.filters, ...action.payload };
        },
        searchStart: (state) => {
            state.isLoading = true;
            state.error = null;
        },
        searchSuccess: (state, action: PayloadAction<Riad[]>) => {
            state.isLoading = false;
            state.results = action.payload;
            state.hasSearched = true;
            state.error = null;
        },
        searchFailure: (state, action: PayloadAction<string>) => {
            state.isLoading = false;
            state.error = action.payload;
        },
        clearSearch: (state) => {
            state.results = [];
            state.hasSearched = false;
            state.error = null;
        },
    },
});

export const {
    updateFilters,
    searchStart,
    searchSuccess,
    searchFailure,
    clearSearch,
} = searchSlice.actions;

export default searchSlice.reducer;