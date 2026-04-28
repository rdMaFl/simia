import AsyncStorage from '@react-native-async-storage/async-storage';
import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

export default function Index() {
  const [cargando, setCargando] = useState(true);
  const [tieneToken, setTieneToken] = useState(false);

  useEffect(() => {
    const comprobarToken = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        setTieneToken(!!token); // true si hay token, false si no
      } catch {
        setTieneToken(false);
      } finally {
        setCargando(false);
      }
    };
    comprobarToken();
  }, []);

  // Mientras comprueba el token muestra un spinner
  if (cargando) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#1a1a2e" />
      </View>
    );
  }

  // Si tiene token va a la pantalla principal, si no al login
  return tieneToken
    ? <Redirect href="/(tabs)" />
    : <Redirect href="/login" />;
}