import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { fetchAuth } from '@/utils/fetchAuth';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View, Linking } from 'react-native';
import ProtectedScreen from '@/components/ProtectedScreen';
import Header from '@/components/Header';

export default function MantenimientoScreen() {

  const { token, logout } = useAuth();
  const [simuladores, setSimuladores] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);

  useFocusEffect(
    useCallback(() => {
      if (token) cargarSimuladores();
    }, [token])
  );

  const cargarSimuladores = async () => {
    try {
      const response = await fetchAuth(
        'http://172.16.0.108:3000/api/mantenimiento/simuladores',
        {},
        token,
        logout
      );
      if (!response) return;
      const data = await response.json();
      setSimuladores(data);
    } catch (err) {
      console.error('Error cargando simuladores', err);
    } finally {
      setCargando(false);
    }
  };

  const getColor = (dias: number) => {
    if (dias <= 7) return '#4CAF50';
    if (dias <= 20) return '#FF9800';
    return '#f44336';
  };

  return (
    <ProtectedScreen modulo='mantenimiento'>
    <View style={styles.contenedor}>

      <Header />

      <View style={styles.bienvenida}>
        <Text style={styles.bienvenidaTitulo}>Mantenimiento</Text>
        <Text style={styles.bienvenidaSubtitulo}>Estado de los simuladores del laboratorio, partes e inventario sincronizado</Text>
      </View>

      {cargando ? (
        <ActivityIndicator size="large" color="#1a1a2e" style={{ marginTop: 40 }} />
      ) : (
        <ScrollView contentContainerStyle={styles.lista}>

          <Text style={styles.tituloStock}>Control de stock</Text>

          {/* Inventario sincronizado */}
          <TouchableOpacity
            style={[styles.moduloInventario, { backgroundColor: '#0A956F' }]}
            onPress={() => Linking.openURL('http://172.16.0.141:3000/')}
          >
            <View style={[styles.moduloIcono, { backgroundColor: 'rgba(255,255,255,0.1)' }]}>
              <Ionicons name="sync-outline" size={28} color="#fff" />
            </View>
            <View style={styles.moduloInfo}>
              <Text style={[styles.moduloTitulo, { color: '#fff' }]}>Inventario sincronizado</Text>
              <Text style={[styles.moduloSubtitulo, { color: 'rgba(255,255,255,0.6)' }]}>Plano 2D y escaneo inteligente</Text>
            </View>
            <Ionicons name="chevron-forward-outline" size={20} color="rgba(255,255,255,0.4)" />
          </TouchableOpacity>

          <Text style={styles.tituloFirst}>Simuladores</Text>
          <View style={styles.grid}>
            {simuladores.map((simulador: any) => (
              <TouchableOpacity
                key={simulador.id}
                style={styles.tarjeta}
                onPress={() => router.push({ pathname: '/simuladorDetalle', params: { id: simulador.id } } as any)}
              >
                {/* Círculo de estado */}
                <View style={styles.circuloContenedor}>
                  <View style={[styles.circulo, { borderColor: getColor(simulador.dias_sin_mantenimiento) }]}>
                    <Text style={styles.circuloDias}>{simulador.dias_sin_mantenimiento}</Text>
                    <Text style={styles.circuloLabel}>días</Text>
                  </View>
                </View>

                <Text style={styles.tarjetaTitulo}>{simulador.nombre}</Text>
              </TouchableOpacity>
            ))}
          </View>
          {/* Partes de avería */}
          <TouchableOpacity
            style={styles.modulo}
            onPress={() => router.push('/crearParte' as any)}
          >
            <View style={styles.moduloIcono}>
              <Ionicons name="receipt-outline" size={28} color="#fff" />
            </View>
            <View style={styles.moduloInfo}>
              <Text style={styles.moduloTitulo}>Partes de avería</Text>
              <Text style={styles.moduloSubtitulo}>Crear nuevo parte de avería</Text>
            </View>
            <Ionicons name="chevron-forward-outline" size={20} color="#fff" />
          </TouchableOpacity>

          {/* Manuales de fabricante
          <TouchableOpacity
            style={styles.modulo}
            onPress={() => router.push('/manuales' as any)}
          >
            <View style={styles.moduloIcono}>
              <Ionicons name="document-text-outline" size={28} color="#1a1a2e" />
            </View>
            <View style={styles.moduloInfo}>
              <Text style={styles.moduloTitulo}>Manuales de fabricante</Text>
              <Text style={styles.moduloSubtitulo}>Acceso a los manuales de los simuladores</Text>
            </View>
            <Ionicons name="chevron-forward-outline" size={20} color="#999" />
          </TouchableOpacity> */}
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
    textAlign: 'justify'
  },
  tituloFirst: {
    marginTop: 20,
    marginBottom: 15,
    fontSize: 20,
    fontWeight: '500',
    color: '#1a1a2e'
  },
  titulo: {
    marginTop: -20,
    marginBottom: 0,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a1a2e'
  },
  tituloStock: {
    marginTop: -20,
    marginBottom: 0,
    fontSize: 20,
    fontWeight: '500',
    color: '#1a1a2e'
  },
  lista: {
    padding: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  tarjeta: {
    backgroundColor: '#fff',
    borderColor: '#efefef',
    borderWidth: 1,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    width: '47%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    gap: 12,
  },
  tarjetaTitulo: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a2e',
    textAlign: 'center',
  },
  circuloContenedor: {
    alignItems: 'center',
  },
  circulo: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  circuloDias: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1a1a2e',
  },
  circuloLabel: {
    fontSize: 11,
    color: '#666',
  },
  modulo: {
    backgroundColor: '#1A73E8',
    borderColor: '#1A73E8',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  moduloInventario: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  moduloIcono: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  moduloInfo: {
    flex: 1,
  },
  moduloTitulo: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  moduloSubtitulo: {
    fontSize: 12,
    color: '#fff',
    marginTop: 2,
  },
});