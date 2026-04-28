import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';

const modulos = [
  { id: 1, titulo: 'Formaciones y Checklists', icono: 'clipboard-outline',    ruta: '/formaciones' },
  { id: 2, titulo: 'Portal del Estudiante',    icono: 'school-outline',       ruta: '/estudiante' },
  { id: 3, titulo: 'Operativa Diaria',         icono: 'calendar-outline',     ruta: '/operativa' },
  { id: 4, titulo: 'Mantenimiento',            icono: 'construct-outline',    ruta: '/mantenimiento'},
  { id: 5, titulo: 'Solicitudes',            icono: 'notifications-outline',    ruta: '/solicitudes'},
];

export default function AdminScreen() {

    const { usuario, logout } = useAuth();
    console.log(usuario);

    const handleLogout = async () => {
        await logout();
        router.replace('/login');
    };

    return (
        <View style={styles.contenedor}>

        {/* Header */}
        <View style={styles.header}>
            <TouchableOpacity onPress={handleLogout}>
            <MaterialIcons name="arrow-back-ios" size={25} color="#1a1a2e" />
            </TouchableOpacity>
            <Text style={styles.headerTitulo}>SimIA Lab</Text>
        </View>

        {/* Bienvenida */}
        <View style={styles.bienvenida}>
            <Text style={styles.bienvenidaTitulo}>Panel de {usuario?.rol}</Text>
            <Text style={styles.bienvenidaSubtitulo}>¿Qué quieres gestionar hoy?</Text>
        </View>

        {/* Módulos */}
        <ScrollView contentContainerStyle={styles.modulos}>
            {modulos.map((modulo) => (
            <TouchableOpacity
                key={modulo.id}
                style={styles.tarjeta}
                onPress={() => router.push(modulo.ruta as any)}
            >
                <Ionicons name={modulo.icono as any} size={32} color="#1a1a2e" />
                <Text style={styles.tarjetaTitulo}>{modulo.titulo}</Text>
                <Ionicons name="chevron-forward-outline" size={20} color="#999" />
            </TouchableOpacity>
            ))}
        </ScrollView>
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
  headerTitulo: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a1a2e',
  },
  bienvenida: {
    padding: 20,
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
  modulos: {
    padding: 20,
    gap: 12,
  },
  tarjeta: {
    backgroundColor: '#fff',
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
    fontWeight: '600',
    color: '#1a1a2e',
  },
});