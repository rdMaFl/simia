import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';

export default function VerificarCodigoScreen() {

  const { email } = useLocalSearchParams();
  const [codigo, setCodigo] = useState('');
  const [nuevaPassword, setNuevaPassword] = useState('');
  const [verPassword, setVerPassword] = useState(false);
  const [codigoVerificado, setCodigoVerificado] = useState(false);
  const [cargando, setCargando] = useState(false);

  const verificarCodigo = async () => {
    if (!codigo) {
      Alert.alert('Error', 'Introduce el código');
      return;
    }
    try {
      setCargando(true);
      const response = await fetch('http://172.16.0.108:3000/api/auth/verificar-codigo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, codigo })
      });
      const data = await response.json();
      if (response.ok) {
        setCodigoVerificado(true);
      } else {
        Alert.alert('Error', data.error);
      }
    } catch (err) {
      Alert.alert('Error', 'No se pudo conectar con el servidor');
    } finally {
      setCargando(false);
    }
  };

  const cambiarPassword = async () => {
    if (!nuevaPassword || nuevaPassword.length < 6) {
      Alert.alert('Número de caracteres incorrecto', 'La contraseña debe tener al menos 6 caracteres');
      return;
    }
    try {
      setCargando(true);
      const response = await fetch('http://172.16.0.108:3000/api/auth/cambiar-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, codigo, nuevaPassword })
      });
      const data = await response.json();
      if (response.ok) {
        Alert.alert('Contraseña actualizada', 'Ya puedes iniciar sesión con tu nueva contraseña', [
          { text: 'OK', onPress: () => router.dismissAll()}
        ]);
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
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={styles.contenedor}>

          <TouchableOpacity style={styles.botonAtras} onPress={() => router.back()}>
            <MaterialIcons name="arrow-back-ios" size={24} color="#1a1a2e" />
          </TouchableOpacity>

          {!codigoVerificado ? (
            <>
              <View style={styles.cabecera}>
                {/* <Ionicons name="mail-open-outline" size={60} color="#1a1a2e" /> */}
                <Text style={styles.titulo}>Introduce el código</Text>
                <Text style={styles.subtitulo}>
                  Hemos enviado un código de 6 dígitos a {email}
                </Text>
              </View>

              <View style={styles.formulario}>
                <TextInput
                  style={[styles.input, styles.inputCodigo]}
                  placeholder="000000"
                  placeholderTextColor="#999"
                  value={codigo}
                  onChangeText={setCodigo}
                  keyboardType="number-pad"
                  maxLength={6}
                />
                <TouchableOpacity
                  style={styles.boton}
                  onPress={verificarCodigo}
                  disabled={cargando}
                >
                  <Text style={styles.botonTexto}>
                    {cargando ? 'Verificando...' : 'Verificar código'}
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              <View style={styles.cabecera}>
                {/* <Ionicons name="lock-open-outline" size={60} color="#1a1a2e" /> */}
                <Text style={styles.titulo}>Nueva contraseña</Text>
                <Text style={styles.subtitulo}>
                  Introduce tu nueva contraseña
                </Text>
              </View>

              <View style={styles.formulario}>
                <View style={styles.inputContenedor}>
                  <TextInput
                    style={styles.inputPassword}
                    placeholder="Nueva contraseña"
                    placeholderTextColor="#999"
                    secureTextEntry={!verPassword}
                    value={nuevaPassword}
                    onChangeText={setNuevaPassword}
                  />
                  <TouchableOpacity onPress={() => setVerPassword(!verPassword)}>
                    <Ionicons
                      name={verPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={20}
                      color="#999"
                    />
                  </TouchableOpacity>
                </View>
                <TouchableOpacity
                  style={styles.boton}
                  onPress={cambiarPassword}
                  disabled={cargando}
                >
                  <Text style={styles.botonTexto}>
                    {cargando ? 'Guardando...' : 'Cambiar contraseña'}
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          )}

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    padding: 24,
    backgroundColor: '#f0f0f0',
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
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    color: '#333',
  },
  inputCodigo: {
    fontSize: 28,
    textAlign: 'center',
    fontWeight: '500',
    letterSpacing: 0
  },
  inputContenedor: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    paddingRight: 14,
  },
  inputPassword: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    color: '#333',
    letterSpacing: 0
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