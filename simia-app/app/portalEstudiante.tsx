import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { fetchAuth } from '@/utils/fetchAuth';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ProtectedScreen from '@/components/ProtectedScreen';
import Header from '@/components/Header';

export default function PortalEstudianteScreen() {

  const { token, logout, usuario } = useAuth();
  const [estudiantes, setEstudiantes] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);

  const esAdmin = usuario?.rol === 'administrador' || usuario?.rol === 'ingenieria';

  useEffect(() => {
    if (token) {
      if (esAdmin) {
        cargarEstudiantes();
      } else {
        router.replace('/portalEstudianteDetalle' as any);
      }
    }
  }, [token]);

  const cargarEstudiantes = async () => {
  try {
    const response = await fetchAuth(
      'http://172.16.0.108:3000/api/estudiante/estudiantes',
      {},
      token,
      logout
    );
    if (!response) return;
    const data = await response.json();
    setEstudiantes(Array.isArray(data) ? data : []);
  } catch (err) {
    console.error('Error cargando estudiantes', err);
  } finally {
    setCargando(false);
  }
};

  return (
    <ProtectedScreen modulo='estudiante'>
    <View style={styles.contenedor}>

      <Header />

      <View style={styles.bienvenida}>
        <Text style={styles.bienvenidaTitulo}>Portal del Estudiante</Text>
        <Text style={styles.bienvenidaSubtitulo}>Seguimiento de proyectos de ingeniería</Text>
      </View>

      {cargando ? (
        <ActivityIndicator size="large" color="#1a1a2e" style={{ marginTop: 40 }} />
      ) : (
        <ScrollView contentContainerStyle={styles.lista}>
          {estudiantes.length === 0 ? (
            <Text style={styles.vacio}>No hay estudiantes registrados</Text>
          ) : (
            estudiantes.map((estudiante: any) => (
              <TouchableOpacity
                key={estudiante.id}
                style={styles.tarjeta}
                onPress={() => router.push({ pathname: '/portalEstudianteDetalle', params: { id: estudiante.id } } as any)}
              >
                {/* Avatar */}
                <View style={styles.avatar}>
                  <Text style={styles.avatarTexto}>
                    {estudiante.nombre?.charAt(0).toUpperCase()}
                  </Text>
                </View>

                {/* Info */}
                <View style={styles.tarjetaInfo}>
                  <Text style={styles.tarjetaNombre}>{estudiante.nombre} {estudiante.apellidos}</Text>
                  <Text style={styles.tarjetaProyecto}>
                    {estudiante.num_proyectos === 0 
                      ? 'Sin proyectos asignados' 
                      : `${estudiante.num_proyectos} proyecto${estudiante.num_proyectos > 1 ? 's' : ''} asignado${estudiante.num_proyectos > 1 ? 's' : ''}`
                    }
                  </Text>
                </View>

                <Ionicons name="chevron-forward-outline" size={20} color="#999" />
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      )}

    </View>
    </ProtectedScreen>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#fff',
  },
  bienvenida: {
    padding: 20,
  },
  bienvenidaTitulo: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  bienvenidaSubtitulo: {
    fontSize: 15,
    color: '#666',
    marginTop: 4,
  },
  lista: {
    padding: 20,
    gap: 12,
  },
  tarjeta: {
    backgroundColor: '#fff',
    borderColor: '#efefef',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1a1a2e',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarTexto: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  tarjetaInfo: {
    flex: 1,
    gap: 2,
  },
  tarjetaNombre: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  tarjetaProyecto: {
    fontSize: 13,
    color: '#666',
  },
  tarjetaSinProyecto: {
    fontSize: 13,
    color: '#ccc',
    fontStyle: 'normal',
  },
  tarjetaTutor: {
    fontSize: 12,
    color: '#999',
  },
  vacio: {
    textAlign: 'center',
    color: '#999',
    marginTop: 40,
    fontSize: 16,
  },
});