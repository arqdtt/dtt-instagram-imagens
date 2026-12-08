import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import 'react-native-reanimated';

import { FinanceProvider, useFinance } from '@/lib/store';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = { anchor: '(tabs)' };

// Mantém a tela de abertura até os dados salvos serem lidos.
SplashScreen.preventAutoHideAsync();

function EsconderAbertura() {
  const { carregado } = useFinance();
  useEffect(() => {
    if (carregado) SplashScreen.hideAsync();
  }, [carregado]);
  return null;
}

export default function RootLayout() {
  const escuro = useColorScheme() === 'dark';
  return (
    <FinanceProvider>
      <EsconderAbertura />
      <ThemeProvider value={escuro ? DarkTheme : DefaultTheme}>
        <StatusBar style="auto" />
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        </Stack>
      </ThemeProvider>
    </FinanceProvider>
  );
}
