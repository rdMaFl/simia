import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { router } from 'expo-router';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ProtectedScreen from '@/components/ProtectedScreen';
import Header from '@/components/Header';

const ENLACES = [
  {
    id: 1,
    titulo: 'Catálogo de Servicios',
    subtitulo: 'Consulta todos los servicios que ofrecemos',
    icono: 'document-text-outline',
    url: 'https://isabial.es/simialab/servicios-y-tarifas/',
  },
  {
    id: 2,
    titulo: 'Contacto',
    subtitulo: 'Ponte en contacto con nosotros',
    icono: 'mail-outline',
    url: 'mailto:formacion@isabial.es',
  },
  {
    id: 3,
    titulo: 'Web oficial',
    subtitulo: 'Visita nuestra página web',
    icono: 'globe-outline',
    url: 'https://isabial.es/simialab/',
  },
];

export default function NetworkingScreen() {

  return (
    <ProtectedScreen modulo='conocimiento'>
      <View style={styles.contenedor}>

        <Header />

        <ScrollView contentContainerStyle={styles.lista}>

          {/* Cabecera */}
          <View style={styles.cabecera}>
            <Text style={styles.titulo}>Servicios</Text>
            <Text style={styles.subtitulo}>Conoce todo lo que el laboratorio puede ofrecerte</Text>
          </View>

          {/* Enlaces */}
          {ENLACES.map((enlace) => (
            <TouchableOpacity
              key={enlace.id}
              style={styles.tarjeta}
              onPress={() => Linking.openURL(enlace.url)}
            >
              <View style={styles.icono}>
                <Ionicons name={enlace.icono as any} size={24} color="#1a1a2e" />
              </View>
              <View style={styles.tarjetaInfo}>
                <Text style={styles.tarjetaTitulo}>{enlace.titulo}</Text>
                <Text style={styles.tarjetaSubtitulo}>{enlace.subtitulo}</Text>
              </View>
              <Ionicons name="chevron-forward-outline" size={20} color="#999" />
            </TouchableOpacity>
          ))}

        </ScrollView>
      </View>
    </ProtectedScreen>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#fff',
  },
  lista: {
    padding: 20,
    gap: 12,
  },
  cabecera: {
    marginBottom: 8,
  },
  titulo: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  subtitulo: {
    fontSize: 15,
    color: '#666',
    marginTop: 4,
    textAlign: 'justify'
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
  icono: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tarjetaInfo: {
    flex: 1,
  },
  tarjetaTitulo: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  tarjetaSubtitulo: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
});