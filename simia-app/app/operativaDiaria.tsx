import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { fetchAuth } from '@/utils/fetchAuth';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View, TextInput } from 'react-native';
import ProtectedScreen from '@/components/ProtectedScreen';
import Header from '@/components/Header';

export default function OperativaScreen() {

  const { token, logout, usuario } = useAuth();
  const [simulaciones, setSimulaciones] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    if (token) cargarSimulaciones();
  }, [token]);

  const cargarSimulaciones = async () => {
    try {
      const response = await fetchAuth(
        'http://172.16.0.108:3000/api/operativa/simulaciones',
        {},
        token,
        logout
      );
      if (!response) return;
      const data = await response.json();
      setSimulaciones(data);
    } catch (err) {
      console.error('Error cargando simulaciones', err);
    } finally {
      setCargando(false);
    }
  };

  const toggleSimulacion = async (idSimulacion: number, activoActual: number) => {
    try {
      await fetchAuth(
        `http://172.16.0.108:3000/api/operativa/simulaciones/${idSimulacion}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ activo: activoActual ? 0 : 1 })
        },
        token,
        logout
      );

      setSimulaciones((prev: any) =>
        prev.map((s: any) =>
          s.id === idSimulacion ? { ...s, activo: activoActual ? 0 : 1 } : s
        )
      );
    } catch (err) {
      console.error('Error toggling simulacion', err);
    }
  };

  return (
    <ProtectedScreen modulo='operativa'>
    <View style={styles.contenedor}>

      {/* Header */}
      <Header/>

      {/* Bienvenida */}
      <View style={styles.bienvenida}>
        <Text style={styles.bienvenidaTitulo}>Planificación Técnica</Text>
        <Text style={styles.bienvenidaSubtitulo}>Gestione las guías para el montaje de las formaciones y manejo de las simulaciones</Text>
      </View>

      {/* Buscador */}
      <View style={styles.buscadorContenedor}>
        <Ionicons name="search-outline" size={18} color="#999" />
        <TextInput
          style={styles.buscadorInput}
          placeholder="Buscar planificación..."
          placeholderTextColor="#999" 
          value={busqueda}
          onChangeText={setBusqueda}
        />
        {busqueda.length > 0 && (
          <TouchableOpacity onPress={() => setBusqueda('')}>
            <Ionicons name="close-outline" size={18} color="#999" />
          </TouchableOpacity>
        )}
      </View>

      {/* Lista de simulaciones */}
      {cargando ? (
        <ActivityIndicator size="large" color="#1a1a2e" style={{ marginTop: 40 }} />
      ) : (
        <ScrollView contentContainerStyle={styles.lista}>
          {simulaciones.length === 0 ? (
            <Text style={styles.vacio}>No hay simulaciones creadas todavía</Text>
          ) : (
            simulaciones
            .filter((s: any) => s.titulo.toLowerCase().includes(busqueda.toLowerCase()))
            .map((simulacion: any) => (
            <View
              key={simulacion.id}
              style={[
                styles.tarjeta,
                // Solo opacidad si NO es admin y está bloqueado
                usuario?.rol !== 'administrador' && !simulacion.activo && styles.tarjetaBloqueada
              ]}
            >
              <TouchableOpacity
                style={styles.tarjetaInfo}
                onPress={() => {
                  if (usuario?.rol === 'administrador' || simulacion.activo) {
                    router.push(`/simulacion/${simulacion.id}` as any);
                  }
                }}
              >
                <Text style={styles.tarjetaTitulo}>{simulacion.titulo}</Text>
              </TouchableOpacity>

              {usuario?.rol === 'administrador' ? (
                <TouchableOpacity onPress={() => toggleSimulacion(simulacion.id, simulacion.activo)}>
                  <Ionicons
                    name={simulacion.activo ? 'lock-open-outline' : 'lock-closed-outline'}
                    size={20}
                    color={simulacion.activo ? '#34A853' : '#f44336'}
                  />
                </TouchableOpacity>
              ) : (
                simulacion.activo
                  ? <Ionicons name="chevron-forward-outline" size={20} color="#999" />
                  : <Ionicons name="lock-closed-outline" size={20} color="#ccc" />
              )}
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
  bienvenidaTitulo: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  bienvenidaSubtitulo: {
    fontSize: 15,
    color: '#666',
    marginTop: 4,
    textAlign: 'justify'
  },
  headerTitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a2e',
  },
  bienvenida: {
    padding: 20,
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
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  tarjetaInfo: {
    flex: 1,
  },
  tarjetaTitulo: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  tarjetaTipo: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  vacio: {
    textAlign: 'center',
    color: '#999',
    marginTop: 40,
    fontSize: 16,
  },
  tarjetaBloqueada: {
  opacity: 0.6,
  },
  botonEstado: {
    borderRadius: 8,
    padding: 6,
    marginRight: 8,
  },
  buscadorContenedor: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginHorizontal: 20,
    marginBottom: 8,
    gap: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  buscadorInput: {
    flex: 1,
    fontSize: 15,
    color: '#333',
    padding: 0,
    letterSpacing: 0
  },
});