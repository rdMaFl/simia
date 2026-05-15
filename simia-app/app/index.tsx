import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '@/context/AuthContext';

export default function Index() {
  const { usuario, token, cargando } = useAuth();

  if (cargando) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#1a1a2e" />
      </View>
    );
  }

  if (!token || !usuario) {
    return <Redirect href="/login" />;
  }

  // Redirigir según el rol
  if (usuario.rol === 'externo') {
    return <Redirect href="/externo" />;
  }

  return <Redirect href="/(tabs)/dashboard" />;
}