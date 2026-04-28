import { useAuth } from '@/context/AuthContext';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';


export default function HomeScreen() {

  const [nombre, setNombre]     = useState('');
  const [password, setPassword] = useState('');

  const {login} = useAuth();

  const handleLogin = async () => {
    if (!nombre || !password) {
      Alert.alert('Error', 'Rellena todos los campos');
      return;
    }
    try {
      const response = await fetch('http://172.16.0.108:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, password })
      });

      const data = await response.json();
      console.log('Respuesta:', data);

      if (response.ok) {
        await login(data.token, data.usuario);
        console.log(data.usuario.rol);

        switch (data.usuario.rol) {
            case 'administrador':
                // as any le dice a TypeScript que no valide esta ruta
                router.replace('/(tabs)/admin' as any); 
            break;
        }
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
                <Text style={styles.titulo}>SimIA Lab</Text>
                <Text style={styles.subtitulo}>Innovación, simulación clínica y tecnología al servicio de la salud</Text>
            </View>
            <View style={styles.formulario}>
                <TextInput
                    style={styles.input}
                    placeholder="Usuario"
                    placeholderTextColor="#999"
                    value={nombre}
                    onChangeText={setNombre}
                />
                <TextInput
                    style={styles.input}
                    placeholder="Contraseña"
                    placeholderTextColor="#999"
                    secureTextEntry={true}
                    value={password}
                    onChangeText={setPassword}
                />
                <TouchableOpacity style={styles.boton} onPress={handleLogin}>
                    <Text style={styles.botonTexto}>Iniciar sesión</Text>
                </TouchableOpacity>

                {/* Enlace para ir al registro */}
                <TouchableOpacity onPress={() => router.push('/registro')}>
                    <Text style={styles.enlace}>¿No tienes cuenta? Regístrate</Text>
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
    letterSpacing: 1,
  },
  subtitulo: {
    textAlign: 'center',
    marginTop: 8,
    color: '#666',
    fontSize: 13,
    lineHeight: 20,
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