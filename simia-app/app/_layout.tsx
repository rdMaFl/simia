import { AuthProvider } from '@/context/AuthContext';
import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="registro" />
        <Stack.Screen name="recuperarPassword" />
        <Stack.Screen name="verificarCodigo" />
        <Stack.Screen name="externo" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="formaciones/[id]" />
        <Stack.Screen name="simulacion/[id]" />
        <Stack.Screen name="portalEstudiante" />
        <Stack.Screen name="portalEstudianteDetalle" />
        <Stack.Screen name="operativaDiaria" />
        <Stack.Screen name="mantenimiento" />
        <Stack.Screen name="simuladorDetalle" />
        <Stack.Screen name="solicitudes" />
        <Stack.Screen name="proyectos" />
        <Stack.Screen name="social" />
        <Stack.Screen name="networking" />
        <Stack.Screen name="conocimiento" />
        <Stack.Screen name="crearParte" />
        <Stack.Screen name="checklistMantenimiento" />
      </Stack>
    </AuthProvider>
  );
}