import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { fetchAuth } from '@/utils/fetchAuth';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MODULOS, PERMISOS_MODULOS } from '@/constants/modulos';

const PERFILES = [
  { id: 2, nombre: 'Facilitador / Clínico' },
  { id: 3, nombre: 'Ingeniería' },
  { id: 4, nombre: 'Estudiante' },
];

export default function ExternoScreen() {

  const { token, logout, usuario } = useAuth();
  const [modalVisible, setModalVisible] = useState(false);
  const [perfilSeleccionado, setPerfilSeleccionado] = useState<number | null>(null);
  const [modulosEstado, setModulosEstado] = useState<{[key: string]: boolean}>({});

  useEffect(() => {
    if (token) cargarModulosEstado();
  }, [token]);

  const cargarModulosEstado = async () => {
    try {
      const response = await fetchAuth(
        'http://172.16.0.108:3000/api/admin/modulos',
        {},
        token,
        logout
      );
      if (!response) return;
      const data = await response.json();
      const estado: {[key: string]: boolean} = {};
      data.forEach((m: any) => { estado[m.key_modulo] = m.activo === 1; });
      setModulosEstado(estado);
    } catch (err) {
      console.error('Error cargando módulos', err);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  const solicitarPerfil = async () => {
    if (!perfilSeleccionado) {
      Alert.alert('Error', 'Selecciona un perfil');
      return;
    }
    try {
      const response = await fetchAuth(
        'http://172.16.0.108:3000/api/auth/solicitar-perfil',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ perfil_solicitado: perfilSeleccionado })
        },
        token,
        logout
      );
      if (!response) return;
      Alert.alert(
        'Solicitud enviada',
        'Tu solicitud ha sido enviada al administrador.',
        [{ text: 'OK', onPress: () => setModalVisible(false) }]
      );
      setPerfilSeleccionado(null);
    } catch (err) {
      console.error('Error enviando solicitud', err);
    }
  };

  return (
    <View style={styles.contenedor}>

      <View style={styles.header}>
        <TouchableOpacity onPress={handleLogout}>
          <MaterialIcons name="arrow-back-ios" size={25} color="#1a1a2e" />
        </TouchableOpacity>
        <Text style={styles.headerTitulo}>SimIA Lab</Text>
      </View>

      <ScrollView contentContainerStyle={styles.contenido}>

        <View style={styles.bienvenida}>
          <Ionicons name="person-circle-outline" size={80} color="#1a1a2e" />
          <Text style={styles.bienvenidaTitulo}>Hola, {usuario?.nombre}</Text>
          <Text style={styles.bienvenidaSubtitulo}>Tienes acceso como usuario externo</Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTexto}>
            Como usuario externo puedes consultar los servicios y proyectos públicos del laboratorio.
            Si necesitas más acceso, solicita un cambio de perfil.
          </Text>
        </View>

        <TouchableOpacity style={styles.botonSolicitar} onPress={() => setModalVisible(true)}>
          <Ionicons name="shield-checkmark-outline" size={20} color="#fff" />
          <Text style={styles.botonSolicitarTexto}>Solicitar cambio de perfil</Text>
        </TouchableOpacity>

        {/* Módulos disponibles — filtra bloqueados */}
        <View style={styles.modulosContenedor}>
          {MODULOS
            .filter(m => 
              PERMISOS_MODULOS['externo'].includes(m.key) && 
              modulosEstado[m.key] !== false
            )
            .map((modulo) => (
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
        </View>

      </ScrollView>

      <Modal visible={modalVisible} transparent={true} animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContenido}>
            <Text style={styles.modalTitulo}>Solicitar perfil</Text>
            <Text style={styles.modalSubtitulo}>Selecciona el perfil que necesitas</Text>
            {PERFILES.map((perfil) => (
              <TouchableOpacity
                key={perfil.id}
                style={[styles.perfilOpcion, perfilSeleccionado === perfil.id && styles.perfilOpcionSeleccionada]}
                onPress={() => setPerfilSeleccionado(perfil.id)}
              >
                <Ionicons
                  name={perfilSeleccionado === perfil.id ? 'radio-button-on' : 'radio-button-off'}
                  size={20}
                  color={perfilSeleccionado === perfil.id ? '#1A73E8' : '#999'}
                />
                <Text style={[styles.perfilOpcionTexto, perfilSeleccionado === perfil.id && styles.perfilOpcionTextoSeleccionado]}>
                  {perfil.nombre}
                </Text>
              </TouchableOpacity>
            ))}
            <View style={styles.modalBotones}>
              <TouchableOpacity style={styles.modalBotonCancelar} onPress={() => { setModalVisible(false); setPerfilSeleccionado(null); }}>
                <Text style={styles.modalBotonCancelarTexto}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalBotonEnviar} onPress={solicitarPerfil}>
                <Text style={styles.modalBotonEnviarTexto}>Enviar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#fff',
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
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a2e',
  },
  contenido: {
    padding: 20,
    gap: 16,
    alignItems: 'center',
  },
  bienvenida: {
    alignItems: 'center',
    gap: 8,
    marginTop: 20,
  },
  bienvenidaTitulo: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  bienvenidaSubtitulo: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
  },
  infoCard: {
    backgroundColor: '#fff',
    borderColor: '#efefef',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  infoTexto: {
    flex: 1,
    fontSize: 14,
    color: '#444',
    lineHeight: 20,
    textAlign: 'justify'
  
  },
  botonSolicitar: {
    backgroundColor: '#1A73E8',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
  },
  botonSolicitarTexto: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContenido: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    gap: 12,
  },
  modalTitulo: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  modalSubtitulo: {
    fontSize: 15,
    color: '#666',
  },
  perfilOpcion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  perfilOpcionSeleccionada: {
    borderColor: '#1A73E8',
    backgroundColor: '#f0f4ff',
  },
  perfilOpcionTexto: {
    fontSize: 15,
    color: '#666',
  },
  perfilOpcionTextoSeleccionado: {
    color: '#1a1a2e',
    fontWeight: '600',
  },
  modalInput: {
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#333',
    textAlignVertical: 'top',
  },
  modalBotones: {
    flexDirection: 'row',
    gap: 12,
  },
  modalBotonCancelar: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  modalBotonCancelarTexto: {
    color: '#666',
    fontWeight: '600',
  },
  modalBotonEnviar: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    backgroundColor: '#1A73E8',
    alignItems: 'center',
  },
  modalBotonEnviarTexto: {
    color: '#fff',
    fontWeight: '500',
  },
  modulosContenedor: {
  width: '100%',
  gap: 12,
},
modulosTitulo: {
  fontSize: 18,
  fontWeight: 'bold',
  color: '#1a1a2e',
  marginBottom: 4,
},
tarjeta: {
  backgroundColor: '#fff',
    borderColor: '#efefef',
    borderWidth: 1,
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
  width: '100%',
},
tarjetaTitulo: {
  flex: 1,
  fontSize: 16,
  fontWeight: '600',
  color: '#1a1a2e',
},
});