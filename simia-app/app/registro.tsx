import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function RegistroScreen() {

  const [nombre, setNombre]       = useState('');
  const [apellidos, setApellidos] = useState('');
  const [email, setEmail]         = useState('');
  const [password, setPassword]   = useState('');

  const handleRegistro = async () => {
    if (!nombre || !email || !password) {
      Alert.alert('Error', 'Nombre, email y contraseña son obligatorios');
      return;
    }

    try {
      const response = await fetch('http://172.16.0.108:3000/api/auth/registro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, apellidos, email, password })
      });

      const data = await response.json();

      if (response.ok) {
        // Hacer login automático después del registro
        const loginResponse = await fetch('http://172.16.0.108:3000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombre, password })
        });

        const loginData = await loginResponse.json();

        await AsyncStorage.setItem('token', loginData.token);
        await AsyncStorage.setItem('usuario', JSON.stringify(loginData.usuario));
        router.replace('/(tabs)');
        } else {
            Alert.alert('Error', data.error);
        }
    } catch (err) {
      Alert.alert('Error', 'No se pudo conectar con el servidor');
    }
  };

  return (
    <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
            <View style={styles.contenedor}>
            <View style={styles.cabecera}>
                <Text style={styles.titulo}>Crear cuenta</Text>
                <Text style={styles.subtitulo}>Regístrate como usuario externo</Text>
            </View>

            <View style={styles.formulario}>
                <TextInput
                style={styles.input}
                placeholder="Nombre *"
                placeholderTextColor="#999"
                value={nombre}
                onChangeText={setNombre}
                />
                <TextInput
                style={styles.input}
                placeholder="Apellidos"
                placeholderTextColor="#999"
                value={apellidos}
                onChangeText={setApellidos}
                />
                <TextInput
                style={styles.input}
                placeholder="Email *"
                placeholderTextColor="#999"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                />
                <TextInput
                style={styles.input}
                placeholder="Contraseña *"
                placeholderTextColor="#999"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={true}
                />
                <TouchableOpacity style={styles.boton} onPress={handleRegistro}>
                <Text style={styles.botonTexto}>Crear cuenta</Text>
                </TouchableOpacity>

                {/* Enlace para volver al login */}
                <TouchableOpacity onPress={() => router.back()}>
                <Text style={styles.enlace}>¿Ya tienes cuenta? Inicia sesión</Text>
                </TouchableOpacity>
            </View>
            </View>
        </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    padding: 24,
  },
  cabecera: {
    alignItems: 'center',
    marginBottom: 40,
  },
  titulo: {
    fontSize: 36,
    color: 'black',
    fontWeight: 'bold',
  },
  subtitulo: {
    textAlign: 'center',
    marginTop: 8,
    color: '#666',
    fontSize: 13,
  },
  formulario: {
    width: '100%',
    gap: 12,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    color: '#333',
  },
  boton: {
    backgroundColor: '#1a1a2e',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  botonTexto: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  enlace: {
    textAlign: 'center',
    color: '#1a1a2e',
    marginTop: 8,
    fontSize: 14,
  },
});