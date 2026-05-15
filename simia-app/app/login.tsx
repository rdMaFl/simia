import { useAuth } from '@/context/AuthContext';
import { router } from 'expo-router';
import { useRef, useState, useEffect } from 'react';
import { Alert, Animated, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import Svg, { Path } from 'react-native-svg';
import * as AuthSession from 'expo-auth-session';


WebBrowser.maybeCompleteAuthSession();

function FloatingInput({ label, value, onChangeText, secureTextEntry, rightIcon }: any) {
  const [focused, setFocused] = useState(false);
  const anim = useRef(new Animated.Value(value ? 1 : 0)).current;

  const handleFocus = () => {
    setFocused(true);
    Animated.timing(anim, { toValue: 1, duration: 150, useNativeDriver: false }).start();
  };

  const handleBlur = () => {
    setFocused(false);
    if (!value) {
      Animated.timing(anim, { toValue: 0, duration: 150, useNativeDriver: false }).start();
    }
  };

  const labelTop = anim.interpolate({ inputRange: [0, 1], outputRange: [14, -10] });
  const labelSize = anim.interpolate({ inputRange: [0, 1], outputRange: [16, 12] });
  const labelColor = anim.interpolate({ inputRange: [0, 1], outputRange: ['#999', '#1A73E8'] });

  return (
    <View style={[floatStyles.contenedor, focused && floatStyles.contenedorFocused]}>
      <Animated.Text style={[floatStyles.label, { top: labelTop, fontSize: labelSize, color: labelColor }]}>
        {label}
      </Animated.Text>
      <View style={floatStyles.fila}>
        <TextInput
          style={floatStyles.input}
          value={value}
          onChangeText={onChangeText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          secureTextEntry={secureTextEntry}
        />
        {rightIcon}
      </View>
    </View>
  );
}

const floatStyles = StyleSheet.create({
  contenedor: {
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 14,
    position: 'relative',
  },
  contenedorFocused: {
    borderColor: '#1A73E8',
  },
  label: {
    position: 'absolute',
    left: 14,
    backgroundColor: '#fff',
    paddingHorizontal: 4,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    padding: 0,
  },
});

export default function HomeScreen() {

  const [nombre, setNombre] = useState('');
  const [password, setPassword] = useState('');
  const [verPassword, setVerPassword] = useState(false);
  const { login } = useAuth();

  const [request, response, promptAsync] = Google.useAuthRequest({
    iosClientId: '1074363011381-3bboatdgr1cligk4lgl64pr71amq8nnc.apps.googleusercontent.com',
    scopes: ['openid', 'profile', 'email'],
  });

  useEffect(() => {
    if (response?.type === 'success') {
      const { authentication } = response;
      handleGoogleLogin(authentication?.accessToken);
    }
  }, [response]);

  const handleGoogleLogin = async (accessToken: string | undefined) => {
    if (!accessToken) return;
    try {
      const res = await fetch('http://172.16.0.108:3000/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken })
      });
      const data = await res.json();
      if (res.ok) {
        await login(data.token, data.usuario);
        if (data.usuario.rol === 'externo') {
          router.replace('/externo' as any);
        } else {
          router.replace('/(tabs)/dashboard' as any);
        }
      } else {
        Alert.alert('Error', data.error);
      }
    } catch (err) {
      Alert.alert('Error de conexión', 'No se pudo conectar con el servidor');
    }
  };

  const handleLogin = async () => {
    if (!nombre || !password) {
      Alert.alert('Credenciales incompletas', 'Rellena todos los campos');
      return;
    }
    try {
      const response = await fetch('http://172.16.0.108:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, password })
      });

      const data = await response.json();

      if (response.ok) {
        await login(data.token, data.usuario);
        switch (data.usuario.rol) {
          case 'externo':
            router.replace('/externo' as any);
            break;
          default:
            router.replace('/(tabs)/dashboard' as any);
        }
      } else {
        Alert.alert('Credenciales incorrectas', data.error);
      }
    } catch (err) {
      Alert.alert('Error de conexión', 'No se pudo conectar con el servidor');
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1, backgroundColor: '#fff' }}>
        <View style={styles.contenedor}>

          <View style={styles.cabecera}>
            <Text style={styles.titulo}>SimIA Suit</Text>
            <Text style={styles.subtitulo}>Innovación, simulación clínica y tecnología al servicio de la salud</Text>
          </View>

          <View style={styles.formulario}>

            <FloatingInput
              label="Usuario"
              value={nombre}
              onChangeText={setNombre}
            />

            <FloatingInput
              label="Contraseña"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!verPassword}
              rightIcon={
                <TouchableOpacity
                  style={{ alignSelf: 'center', alignItems: 'center' }}
                  onPress={() => setVerPassword(!verPassword)}
                >
                  <Ionicons name={verPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color="#999" />
                </TouchableOpacity>
              }
            />

            <TouchableOpacity style={styles.boton} onPress={handleLogin}>
              <Text style={styles.botonTexto}>Iniciar sesión</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.push('/recuperarPassword' as any)}>
              <Text style={styles.enlaceSecundario}>¿Contraseña olvidada?</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.botonGoogle}
              onPress={() => promptAsync()}
              disabled={!request}
            >
              <Svg width="20" height="20" viewBox="0 0 48 48">
                <Path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                <Path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                <Path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                <Path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
              </Svg>
              <Text style={styles.botonGoogleTexto}>Continuar con Google</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.push('/registro' as any)}>
              <Text style={styles.enlaceSecundarioRegistro}>
                ¿No tienes cuenta?{' '}
                <Text style={{ color: '#1A73E8' }}>Crear cuenta</Text>
              </Text>
            </TouchableOpacity>

          </View>
        </View>
        <Text style={styles.credits}>designed by RMF</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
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
    fontSize: 15,
    lineHeight: 20,
  },
  formulario: {
    width: '100%',
    gap: 12,
  },
  boton: {
    backgroundColor: '#1A73E8',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  botonTexto: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  enlaceSecundario: {
    textAlign: 'center',
    color: '#999',
    fontSize: 15,
    marginTop: 5,
  },
  enlaceSecundarioRegistro: {
    textAlign: 'center',
    color: '#999',
    fontSize: 15,
    marginTop: 0,
  },
  credits: {
    textAlign: 'center',
    color: '#ddd',
    fontSize: 12,
    marginTop: 'auto',
    paddingBottom: 20,
  },
  botonGoogle: {
    borderColor: '#1A73E8',
    borderWidth: 1,
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 10,
    marginBottom: 10,
  },
  botonGoogleTexto: {
    color: '#1A73E8',
    fontSize: 16,
    fontWeight: '500',
  },
});