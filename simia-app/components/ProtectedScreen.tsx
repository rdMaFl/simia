import { useAuth } from '@/context/AuthContext';
import { puedeAccederModulo } from '@/utils/permisos';
import { router } from 'expo-router';
import { ReactNode } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type ProtectedScreenProps = {
  modulo: string;
  children: ReactNode;
};

export default function ProtectedScreen({ modulo, children }: ProtectedScreenProps) {
  const { usuario } = useAuth();

  if (!usuario) return null;

  const tienePermiso = puedeAccederModulo(usuario.rol, modulo);

  if (!tienePermiso) {
    return (
      <View style={styles.contenedor}>
        <Text style={styles.titulo}>Acceso denegado</Text>
        <Text style={styles.texto}>No tienes permisos para acceder a este módulo.</Text>

        <TouchableOpacity
          style={styles.boton}
          onPress={() => router.replace('/(tabs)/dashboard' as any)}
        >
          <Text style={styles.botonTexto}>Volver al dashboard</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#f0f0f0',
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a2e',
    marginBottom: 8,
  },
  texto: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  boton: {
    backgroundColor: '#1a1a2e',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  botonTexto: {
    color: '#fff',
    fontWeight: 'bold',
  },
});