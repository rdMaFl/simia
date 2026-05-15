import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { fetchAuth } from '@/utils/fetchAuth';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ProtectedScreen from '@/components/ProtectedScreen';
import Header from '@/components/Header';

export default function SolicitudesScreen() {

  const { token, logout } = useAuth();
  const [solicitudes, setSolicitudes] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    if (token) cargarSolicitudes();
  }, [token]);

  const cargarSolicitudes = async () => {
    try {
      const response = await fetchAuth(
        'http://172.16.0.108:3000/api/admin/solicitudes',
        {},
        token,
        logout
      );
      if (!response) return;
      const data = await response.json();
      setSolicitudes(data);
    } catch (err) {
      console.error('Error cargando solicitudes', err);
    } finally {
      setCargando(false);
    }
  };

  const gestionarSolicitud = async (id: number, estado: 'aprobada' | 'rechazada') => {
    try {
      await fetchAuth(
        `http://172.16.0.108:3000/api/admin/solicitudes/${id}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ estado })
        },
        token,
        logout
      );

      // Quitar la solicitud de la lista
      setSolicitudes(prev => prev.filter(s => s.id !== id));

      Alert.alert(
        estado === 'aprobada' ? 'Aprobada' : 'Rechazada',
        `Solicitud ${estado} correctamente`
      );
    } catch (err) {
      console.error('Error gestionando solicitud', err);
    }
  };

  return (
    <ProtectedScreen modulo='solicitudes'>
      <View style={styles.contenedor}>

        {/* Header */}
        <Header/>

        {/* Bienvenida */}
        <View style={styles.bienvenida}>
          <Text style={styles.bienvenidaTitulo}>Solicitudes</Text>
          <Text style={styles.bienvenidaSubtitulo}>Solicitudes de cambio de perfil</Text>
        </View>

        {/* Lista de solicitudes */}
        {cargando ? (
          <ActivityIndicator size="large" color="#1a1a2e" style={{ marginTop: 40 }} />
        ) : (
          <ScrollView contentContainerStyle={styles.lista}>
            {solicitudes.length === 0 ? (
              <Text style={styles.vacio}>No hay solicitudes pendientes</Text>
            ) : (
              solicitudes.map((solicitud: any) => (
                <View key={solicitud.id} style={styles.tarjeta}>

                  {/* Info usuario */}
                  <View style={styles.tarjetaFila}>
                    <Ionicons name="person-outline" size={16} color="#666" />
                    <Text style={styles.tarjetaNombre}>{solicitud.usuario}</Text>
                  </View>

                  <View style={styles.tarjetaFila}>
                    <Ionicons name="mail-outline" size={16} color="#666" />
                    <Text style={styles.tarjetaEmail}>{solicitud.email}</Text>
                  </View>

                  {/* Perfil solicitado */}
                  <View style={styles.tarjetaFila}>
                    <Ionicons name="shield-outline" size={16} color="#1a1a2e" />
                    <Text style={styles.tarjetaPerfil}>Solicita: {solicitud.perfil_solicitado}</Text>
                  </View>

                  {/* Motivo */}
                  {solicitud.motivo && (
                    <Text style={styles.tarjetaMotivo}>"{solicitud.motivo}"</Text>
                  )}

                  {/* Botones */}
                  <View style={styles.botones}>
                    <TouchableOpacity
                      style={styles.botonRechazar}
                      onPress={() => gestionarSolicitud(solicitud.id, 'rechazada')}
                    >
                      <Ionicons name="close-outline" size={18} color="#fff" />
                      <Text style={styles.botonTexto}>Rechazar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.botonAprobar}
                      onPress={() => gestionarSolicitud(solicitud.id, 'aprobada')}
                    >
                      <Ionicons name="checkmark-outline" size={18} color="#fff" />
                      <Text style={styles.botonTexto}>Aprobar</Text>
                    </TouchableOpacity>
                  </View>

                </View>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 15,
    backgroundColor: '#fff',
  },
  headerTitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a2e',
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
    padding: 20,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  tarjetaFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tarjetaNombre: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  tarjetaEmail: {
    fontSize: 13,
    color: '#666',
  },
  tarjetaPerfil: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  tarjetaMotivo: {
    fontSize: 13,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 4,
  },
  botones: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  botonAprobar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    padding: 10,
  },
  botonRechazar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: '#f44336',
    borderRadius: 8,
    padding: 10,
  },
  botonTexto: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  vacio: {
    textAlign: 'center',
    color: '#999',
    marginTop: 40,
    fontSize: 16,
  },
});