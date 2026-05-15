import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { fetchAuth } from '@/utils/fetchAuth';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Header from '@/components/Header';

export default function PerfilScreen() {

  const { usuario, logout, token, actualizarUsuario } = useAuth();

  const [nombre, setNombre] = useState(usuario?.nombre ?? '');
  const [apellidos, setApellidos] = useState(usuario?.apellidos ?? '');
  const [email, setEmail] = useState(usuario?.email ?? '');

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  const guardarPerfil = async () => {
    try {
      const response = await fetchAuth(
        'http://172.16.0.108:3000/api/usuarios/perfil',
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nombre, apellidos, email })
        },
        token,
        logout
      );
      if (!response) return;
      await actualizarUsuario({
        ...usuario!,
        nombre,
        apellidos,
        email
        })
      Alert.alert('✅ Perfil actualizado correctamente');
    } catch (err) {
      console.error('Error guardando perfil', err);
    }
  };

  return (
    <View style={styles.contenedor}>
      <Header />

      <ScrollView contentContainerStyle={styles.contenido}>

        {/* Avatar y nombre */}
        <View style={styles.avatarSeccion}>
          <View style={styles.avatarContenedor}>
            <Text style={styles.avatarTexto}>
              {usuario?.nombre?.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.nombre}>{usuario?.nombre} {usuario?.apellidos}</Text>
        </View>

        {/* Campos editables */}
        <View style={styles.seccion}>

          <Text style={styles.seccionLabel}>Nombre</Text>
          <TextInput
            style={styles.campo}
            value={nombre}
            onChangeText={setNombre}
            placeholder="Nombre"
            placeholderTextColor="#999"
          />

          <Text style={styles.seccionLabel}>Apellidos</Text>
          <TextInput
            style={styles.campo}
            value={apellidos}
            onChangeText={setApellidos}
            placeholder="Apellidos"
            placeholderTextColor="#999"
          />

          <Text style={styles.seccionLabel}>Email</Text>
          <TextInput
            style={styles.campo}
            value={email}
            onChangeText={setEmail}
            placeholder="Email"
            placeholderTextColor="#999"
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.seccionLabel}>Perfil</Text>
          <View style={styles.campoDeshabilitado}>
            <Text style={styles.campoValor}>{usuario?.rol}</Text>
          </View>

        </View>

        {/* Cerrar sesión */}
        <TouchableOpacity style={styles.botonLogout} onPress={handleLogout}>
          <Text style={styles.botonLogoutTexto}>Cerrar sesión</Text>
        </TouchableOpacity>

        {/* Guardar */}
        <TouchableOpacity style={styles.botonGuardar} onPress={guardarPerfil}>
          <Text style={styles.botonGuardarTexto}>Guardar cambios</Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#fff',
  },
  contenido: {
    padding: 20,
    gap: 8,
  },
  avatarSeccion: {
    alignItems: 'center',
    paddingVertical: 10,
    gap: 8,
  },
  avatarContenedor: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarTexto: {
    color: '#1a1a2e',
    fontSize: 36,
    fontWeight: 'bold',
  },
  nombre: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a2e',
  },
  seccion: {
    gap: 4,
    marginBottom: 16,
  },
  seccionLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a2e',
    marginTop: 16,
    marginBottom: 4,
  },
  campo: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    padding: 14,
    backgroundColor: '#fafafa',
    fontSize: 15,
    color: '#444',
  },
  campoDeshabilitado: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    padding: 14,
    backgroundColor: '#f0f0f0',
  },
  campoValor: {
    fontSize: 15,
    color: '#999',
  },
  botonLogout: {
    marginTop: 0,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderColor: '#f44336',
    borderWidth: 1
  },
  botonLogoutTexto: {
    color: '#f44336',
    fontSize: 16,
    fontWeight: '500',
  },
  botonGuardar: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#4285F4',
    alignItems: 'center',
    marginBottom: 20,
  },
  botonGuardarTexto: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
});