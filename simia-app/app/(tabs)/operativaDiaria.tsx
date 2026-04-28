import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function FormacionesScreen() {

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
        <Text style={styles.bienvenidaTitulo}>Operativa Diaria</Text>
        <Text style={styles.bienvenidaSubtitulo}>Simulaciones y escenarios</Text>
      </View>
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