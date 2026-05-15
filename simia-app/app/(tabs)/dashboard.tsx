import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, TextInput} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { MODULOS, PERMISOS_MODULOS } from '@/constants/modulos';
import { fetchAuth } from '@/utils/fetchAuth';
import Header from '@/components/Header';

export default function DashboardScreen() {

  const { usuario, logout, token } = useAuth();
  const [solicitudesPendientes, setSolicitudesPendientes] = useState(0);
  const [modulosEstado, setModulosEstado] = useState<{[key: string]: boolean}>({});
  const [busqueda, setBusqueda] = useState('');

  useFocusEffect(
    useCallback(() => {
      if (token) {
        cargarModulosEstado();
        if (usuario?.rol === 'administrador') {
          cargarSolicitudesPendientes();
        }
      }
    }, [token])
  );

  const cargarSolicitudesPendientes = async () => {
    try {
      const response = await fetchAuth(
        'http://172.16.0.108:3000/api/admin/solicitudes',
        {},
        token,
        logout
      );
      if (!response) return;
      const data = await response.json();
      setSolicitudesPendientes(data.length);
    } catch (err) {
      console.error('Error cargando solicitudes', err);
    }
  };

  const cargarModulosEstado = async () => {
    try {
      const response = await fetchAuth(
        'http://172.16.0.108:3000/api/admin/modulos',
        {},
        token,
        logout
      );
      if (!response) return;
      const data = await response.json();
      const estado: {[key: string]: boolean} = {};
      data.forEach((m: any) => { estado[m.key_modulo] = m.activo === 1; });
      setModulosEstado(estado);
    } catch (err) {
      console.error('Error cargando módulos', err);
    }
  };

  const toggleModulo = async (key: string, activoActual: boolean) => {
    try {
      await fetchAuth(
        `http://172.16.0.108:3000/api/admin/modulos/${key}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ activo: activoActual ? 0 : 1 })
        },
        token,
        logout
      );
      setModulosEstado(prev => ({ ...prev, [key]: !activoActual }));
    } catch (err) {
      console.error('Error toggling módulo', err);
    }
  };

  if (!usuario) return null;

  const modulosVisibles = MODULOS.filter((modulo) =>
    PERMISOS_MODULOS[usuario.rol]?.includes(modulo.key) ?? false
  ).filter((modulo) =>
    usuario?.rol === 'administrador' || modulosEstado[modulo.key] !== false
  ).filter((modulo) =>
    modulo.titulo.toLowerCase().includes(busqueda.toLowerCase())  // 👈 filtro búsqueda
  );

  return (
    <View style={styles.contenedor}>

      <Header isRoot={true}/>

      <View style={styles.bienvenida}>
        <Text style={styles.bienvenidaTitulo}>Panel de {usuario.rol}</Text>
        <Text style={styles.bienvenidaSubtitulo}>¿Qué quieres gestionar hoy?</Text>
      </View>

      {/* Buscador */}
      <View style={styles.buscadorContenedor}>
        <Ionicons name="search-outline" size={18} color="#999" />
        <TextInput
          style={styles.buscadorInput}
          placeholder="Buscar módulo..."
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

      <ScrollView contentContainerStyle={styles.modulos}>
        {modulosVisibles
          .filter(modulo => usuario?.rol === 'administrador' || modulosEstado[modulo.key] !== false)
          .map((modulo) => (
            <View
              key={modulo.id}
              style={[
                styles.tarjeta, 
                // Solo opacidad si NO es admin y está bloqueado
                usuario?.rol !== 'administrador' && modulosEstado[modulo.key] === false && styles.tarjetaBloqueada
              ]}
            >
              <TouchableOpacity
                style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 16 }}
                onPress={() => {
                  // Admin siempre puede entrar, resto solo si está activo
                  if (usuario?.rol === 'administrador' || modulosEstado[modulo.key] !== false) {
                    router.push(modulo.ruta as any);
                  }
                }}
              >

                {/* Icono con bolita roja si hay solicitudes */}
                <View style={{ position: 'relative' }}>
                  <Ionicons name={modulo.icono as any} size={30} color="#1a1a2e" />
                  {modulo.key === 'solicitudes' && solicitudesPendientes > 0 && (
                    <View style={styles.bolita}>
                      <Text style={styles.bolitaTexto}>{solicitudesPendientes}</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.tarjetaTitulo}>{modulo.titulo}</Text>
              </TouchableOpacity>

              {usuario?.rol === 'administrador' ? (
                <TouchableOpacity onPress={() => toggleModulo(modulo.key, modulosEstado[modulo.key] ?? true)}>
                  <Ionicons
                    name={modulosEstado[modulo.key] === false ? 'lock-closed-outline' : 'lock-open-outline'}
                    size={20}
                    color={modulosEstado[modulo.key] === false ? '#f44336' : '#34A853'}
                  />
                </TouchableOpacity>
              ) : (
                <Ionicons name="chevron-forward-outline" size={20} color="#999" />
              )}

            </View>
          ))}
      </ScrollView>
    </View>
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
  modulos: {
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
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  tarjetaTitulo: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#1a1a2e',
  },
  campanaCont: {
    position: 'relative',
  },
  bolita: {
    position: 'absolute',
    top: -2,
    right: -1,
    backgroundColor: '#f44336',
    borderRadius: 10,
    minWidth: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
  },
  bolitaTexto: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  tarjetaBloqueada: {
    opacity: 0.6,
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