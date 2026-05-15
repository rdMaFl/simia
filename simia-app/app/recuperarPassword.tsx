import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Alert, Animated, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';

function FloatingInput({ label, value, onChangeText, keyboardType, autoCapitalize }: any) {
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
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
        />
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

export default function RecuperarPasswordScreen() {

  const [email, setEmail] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleEnviar = async () => {
    if (!email) {
      Alert.alert('Error', 'Introduce tu email');
      return;
    }

    try {
      setCargando(true);
      const response = await fetch('http://172.16.0.108:3000/api/auth/recuperar-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const data = await response.json();

      if (response.ok) {
        router.push({ pathname: '/verificarCodigo', params: { email } } as any);
      } else {
        Alert.alert('Error', data.error);
      }
    } catch (err) {
      Alert.alert('Error', 'No se pudo conectar con el servidor');
    } finally {
      setCargando(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1, backgroundColor: '#fff' }}>
        <View style={styles.contenedor}>

          <TouchableOpacity style={styles.botonAtras} onPress={() => router.back()}>
            <MaterialIcons name="arrow-back-ios" size={24} color="#1a1a2e" />
          </TouchableOpacity>

          <View style={styles.cabecera}>
            <Text style={styles.titulo}>Recupera tu perfil</Text>
            <Text style={styles.subtitulo}>
              Introduce el email y recibirás un código de verificación
            </Text>
          </View>

          <View style={styles.formulario}>
            <FloatingInput
              label="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <TouchableOpacity
              style={styles.boton}
              onPress={handleEnviar}
              disabled={cargando}
            >
              <Text style={styles.botonTexto}>
                {cargando ? 'Enviando...' : 'Enviar código'}
              </Text>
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
    padding: 24,
    backgroundColor: '#fff',
  },
  botonAtras: {
    marginTop: 55,
    marginBottom: 20,
  },
  cabecera: {
    alignItems: 'center',
    gap: 16,
    marginBottom: 40,
  },
  titulo: {
    fontSize: 24,
    fontWeight: '500',
    color: '#1a1a2e',
    textAlign: 'center',
  },
  subtitulo: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
  },
  formulario: {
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
});