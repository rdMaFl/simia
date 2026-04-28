import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function FormacionesScreen() {

  const [formaciones, setFormaciones] = useState([]);
  const [cargando, setCargando]       = useState(true);

  useEffect(() => {
    cargarFormaciones();
  }, []);

  const cargarFormaciones = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch('http://172.16.0.108:3000/api/formaciones', {
        headers: { authorization: token ?? '' }
      });
      const data = await response.json();
      setFormaciones(data);
    } catch (err) {
      console.log('Error:', err);
    } finally {
      setCargando(false);
    }
  };

  return (
    <View style={styles.contenedor}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <MaterialIcons name="arrow-back-ios" size={25} color="#1a1a2e" />
        </TouchableOpacity>
        <Text style={styles.headerTitulo}>SimIA Lab</Text>
      </View>

      {/* Bienvenida */}
      <View style={styles.bienvenida}>
        <Text style={styles.bienvenidaTitulo}>Formaciones y Checklists</Text>
        <Text style={styles.bienvenidaSubtitulo}>Seleccione una formación. Los candados indican formaciones no asignadas a tu perfil de instructor.</Text>
      </View>

      {/* Lista de formaciones */}
      {cargando ? (
        <ActivityIndicator size="large" color="#1a1a2e" style={{ marginTop: 40 }} />
      ) : (
        <ScrollView contentContainerStyle={styles.lista}>
          {formaciones.length === 0 ? (
            <Text style={styles.vacio}>No hay formaciones creadas todavía</Text>
          ) : (
            formaciones.map((formacion: any) => (
              <TouchableOpacity key={formacion.id} style={styles.tarjeta}>
                <View style={styles.tarjetaInfo}>
                  <Text style={styles.tarjetaTitulo}>{formacion.titulo}</Text>
                  <Text style={styles.tarjetaTipo}>{formacion.tipo}</Text>
                </View>
                <Ionicons name="chevron-forward-outline" size={20} color="#999" />
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#f0f0f0',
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
    fontWeight: 'bold',
    color: '#1a1a2e',
  },
  bienvenidaSubtitulo: {
    fontSize: 14,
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
});