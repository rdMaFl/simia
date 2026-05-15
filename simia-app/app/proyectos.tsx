import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { fetchAuth } from '@/utils/fetchAuth';
import ProtectedScreen from '@/components/ProtectedScreen';
import { Linking } from 'react-native';
import Header from '@/components/Header';

export default function ProyectosScreen() {

    const [proyectos, setProyectos] = useState([]);
    const [cargando, setCargando]       = useState(true);

    const {token, logout} = useAuth();

    useEffect(() => {
    if (token) {
      cargarProyectos();
    }
  }, [token]);

  const formatearFecha = (fecha: string) => {
    if (!fecha) return '';
    const date = new Date(fecha);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

    const cargarProyectos = async() => {
        try {
            const response = await fetchAuth('http://172.16.0.108:3000/api/proyectos',
                {},
                token,
                logout
            );

            if (!response) return;
            const data = await response.json();
            setProyectos(data);

        } catch (err) {
            console.log('Error:', err);
        } finally {
            setCargando(false);
        }
    };

    return (
        <ProtectedScreen modulo='proyectos'>
        <View style={styles.contenedor}>

          {/* Header */}
          <Header/>

          {/* Bienvenida */}
          <View style={styles.bienvenida}>
              <Text style={styles.bienvenidaTitulo}>Proyectos</Text>
              <Text style={styles.bienvenidaSubtitulo}>Repositorio de soluciones técnicas</Text>
          </View>
                

          {/* Lista de proyectos */}
          {cargando ? (
            <ActivityIndicator size="large" color="#1a1a2e" style={{ marginTop: 40 }} />
          ) : (
            <ScrollView contentContainerStyle={styles.lista}>
              {proyectos.length === 0 ? (
                <Text style={styles.vacio}>No hay proyectos todavía</Text>
              ) : (
                proyectos.map((proyecto: any) => (
                  <TouchableOpacity 
                    key={proyecto.id} 
                    style={styles.tarjeta}
                    onPress={() => proyecto.enlace && Linking.openURL(proyecto.enlace)}
                  >
                    {/* Título */}
                    <Text style={styles.tarjetaTitulo}>{proyecto.titulo}</Text>

                    {/* Autores */}
                    <View style={styles.tarjetaFila}>
                      {/* <Ionicons name="person-outline" size={14} color="#666" /> */}
                      <Text style={styles.tarjetaAutores}>{proyecto.autores}</Text>
                    </View>

                    {/* Descripción */}
                    <Text style={styles.tarjetaDescripcion}>{proyecto.descripcion}</Text>

                    {/* Footer: fecha + enlace */}
                    <View style={styles.tarjetaFooter}>
                      <View style={[styles.tarjetaFila, {marginBottom: 0}]}>
                        <Ionicons name="calendar-outline" size={14} color="#999" />
                        <Text style={styles.tarjetaFecha}>{formatearFecha(proyecto.fecha)}</Text>
                      </View>
                      {proyecto.enlace && (
                        <View style={styles.tarjetaEnlace}>
                          <Ionicons name="link-outline" size={14} color="#4285F4" />
                          <Text style={styles.tarjetaEnlaceTexto}>Ver proyecto</Text>
                        </View>
                      )}
                    </View>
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
    flexDirection: 'column',
    alignItems: 'stretch',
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
    textAlign: 'justify'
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
tarjetaFila: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 4,
  marginBottom: 6,
},
tarjetaAutores: {
  marginTop: 5,
  marginBottom: 5,
  fontSize: 13,
  color: '#666',
  justifyContent: 'center',
  textAlign: 'justify'
},
tarjetaDescripcion: {
  fontSize: 13,
  color: '#444',
  lineHeight: 18,
  marginBottom: 10,
  textAlign: 'justify'
},
tarjetaFooter: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginTop: 4,
},
tarjetaFecha: {
  fontSize: 12,
  color: '#999',
},
tarjetaEnlace: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 4,
},
tarjetaEnlaceTexto: {
  fontSize: 13,
  color: '#4285F4',
  fontWeight: '600',
},
});