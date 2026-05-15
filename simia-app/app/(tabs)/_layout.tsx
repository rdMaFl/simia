// Toda la app tiene acceso a useAuth()
import { Stack } from 'expo-router';
import { AuthProvider } from '../../context/AuthContext';

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="verificarCodigo" options={{ headerShown: false }} />
        <Stack.Screen name="recuperarPassword" options={{ headerShown: false }} />
      </Stack>
    </AuthProvider>
  );
}

