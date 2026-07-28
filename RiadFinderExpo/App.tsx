// App.tsx
import React from 'react';
import { Provider as PaperProvider } from 'react-native-paper';
import { Provider as StoreProvider } from 'react-redux';
import { store } from './src/store';
import { AppNavigator } from './src/navigation';
import { theme } from './src/styles/theme';
import { SafeAreaProvider } from 'react-native-safe-area-context';

const App: React.FC = () => {
    return (
        <StoreProvider store={store}>
            <PaperProvider theme={theme}>
                <SafeAreaProvider>
                    <AppNavigator />
                </SafeAreaProvider>
            </PaperProvider>
        </StoreProvider>
    );
};

export default App;