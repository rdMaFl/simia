import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Keyboard, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { fetchAuth } from '@/utils/fetchAuth';
import ProtectedScreen from '@/components/ProtectedScreen';
import Header from '@/components/Header';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

export default function FormacionesScreen() {

  const [formaciones, setFormaciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const { token, logout, usuario } = useAuth();
  const [busqueda, setBusqueda] = useState('');

  const [modalVisible, setModalVisible] = useState(false);
  const [nuevoTitulo, setNuevoTitulo] = useState('');
  const [nuevoTipo, setNuevoTipo] = useState('');
  const [nuevaFecha, setNuevaFecha] = useState(new Date());
  const [mostrarFecha, setMostrarFecha] = useState(false);
  const [guardando, setGuardando] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (token) cargarFormaciones();
    }, [token])
  );

  const toggleFormacion = async (idFormacion: number, activoActual: number) => {
    try {
      await fetchAuth(
        `http://172.16.0.108:3000/api/formaciones/${idFormacion}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ activo: activoActual ? 0 : 1 })
        },
        token,
        logout
      );
      setFormaciones((prev: any) =>
        prev.map((f: any) =>
          f.id === idFormacion ? { ...f, activo: activoActual ? 0 : 1 } : f
        )
      );
    } catch (err) {
      console.error('Error toggling formacion', err);
    }
  };

  const eliminarFormacion = async (idFormacion: number) => {
    try {
      await fetchAuth(
        `http://172.16.0.108:3000/api/formaciones/${idFormacion}`,
        { method: 'DELETE' },
        token,
        logout
      );
      setFormaciones((prev: any) => prev.filter((f: any) => f.id !== idFormacion));
    } catch (err) {
      console.error('Error eliminando formacion', err);
    }
  };

  const cargarFormaciones = async () => {
    try {
      const response = await fetchAuth('http://172.16.0.108:3000/api/formaciones',
        {}, token, logout
      );
      if (!response) return;
      const data = await response.json();
      setFormaciones(data);
    } catch (err) {
      console.log('Error:', err);
    } finally {
      setCargando(false);
    }
  };

  const crearFormacion = async () => {
    if (!nuevoTitulo) {
      Alert.alert('Error', 'El título es obligatorio');
      return;
    }
    setGuardando(true);
    try {
      await fetchAuth(
        'http://172.16.0.108:3000/api/formaciones',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            titulo: nuevoTitulo,
            tipo: nuevoTipo || null,
            fecha: nuevaFecha.toISOString().slice(0, 10)
          })
        },
        token,
        logout
      );
      setModalVisible(false);
      setNuevoTitulo('');
      setNuevoTipo('');
      setNuevaFecha(new Date());
      cargarFormaciones();
    } catch (err) {
      Alert.alert('Error', 'No se pudo crear la formación');
    } finally {
      setGuardando(false);
    }
  };

  const cerrarModal = () => {
    setModalVisible(false);
    setNuevoTitulo('');
    setNuevoTipo('');
    setNuevaFecha(new Date());
  };

  return (
    <ProtectedScreen modulo='formaciones'>
    <View style={styles.contenedor}>

      <Header/>

      <View style={styles.bienvenida}>
        <Text style={styles.bienvenidaTitulo}>Planificación Médica</Text>
        <Text style={styles.bienvenidaSubtitulo}>Seleccione una formación y acceda a su checklist</Text>
      </View>

      <View style={styles.buscadorContenedor}>
        <Ionicons name="search-outline" size={18} color="#999" />
        <TextInput
          style={styles.buscadorInput}
          placeholder="Buscar formación..."
          placeholderTextColor="#999"
          value={busqueda}
          onChangeText={setBusqueda}
        />
        {busqueda.length > 0 && (
          <TouchableOpacity onPress={() => setBusqueda('')}>
            <Ionicons name="close-outline" size={18} color="#999" />
          </TouchableOpacity>
        )}
      </View>
      {usuario?.rol === 'administrador' && (
          <TouchableOpacity
            style={styles.botonCrear}
            onPress={() => setModalVisible(true)}
          >
            <Ionicons name="add-outline" size={20} color="#fff" />
            <Text style={styles.botonCrearTexto}>Nueva formación</Text>
          </TouchableOpacity>
        )}

      {cargando ? (
        <ActivityIndicator size="large" color="#1a1a2e" style={{ marginTop: 40 }} />
      ) : (
        <ScrollView contentContainerStyle={styles.lista}>
          {formaciones.length === 0 ? (
            <Text style={styles.vacio}>No hay formaciones creadas todavía</Text>
          ) : (
            formaciones
              .filter((f: any) => f.titulo.toLowerCase().includes(busqueda.toLowerCase()))
              .map((formacion: any) => (
                <View
                  key={formacion.id}
                  style={[
                    styles.tarjeta,
                    usuario?.rol !== 'administrador' && !formacion.activo && styles.tarjetaBloqueada
                  ]}
                >
                <TouchableOpacity
                  style={styles.tarjetaInfo}
                  onPress={() => {
                    if (usuario?.rol === 'administrador' || formacion.activo) {
                      router.push(`formaciones/${formacion.id}` as any);
                    }
                  }}
                >
                  <Text style={styles.tarjetaTitulo}>{formacion.titulo}</Text>
                  {formacion.tipo && (
                    <Text style={styles.tarjetaTipo}>{formacion.tipo}</Text>
                  )}
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 }}>
                    {formacion.fecha && (
                      <Text style={styles.tarjetaFecha}>
                        {new Date(formacion.fecha).toLocaleDateString('es-ES')}
                      </Text>
                    )}
                    {formacion.finalizada === 1 && (
                      <Text style={styles.badgeFinalizadaTexto}>· Finalizada</Text>
                    )}
                  </View>
                </TouchableOpacity>

                  {usuario?.rol === 'administrador' ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                      <TouchableOpacity onPress={() => toggleFormacion(formacion.id, formacion.activo)}>
                        <Ionicons
                          name={formacion.activo ? 'lock-open-outline' : 'lock-closed-outline'}
                          size={20}
                          color={formacion.activo ? '#34A853' : '#f44336'}
                        />
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => eliminarFormacion(formacion.id)}>
                        <Ionicons name="trash-outline" size={20} color="#ccc" />
                      </TouchableOpacity>
                    </View>
                  ) : (
                    formacion.activo
                      ? <Ionicons name="chevron-forward-outline" size={20} color="#999" />
                      : <Ionicons name="lock-closed-outline" size={20} color="#ccc" />
                  )}
                </View>
              ))
          )}
        </ScrollView>
      )}
    </View>

    {/* Modal crear formación */}
    <Modal
      visible={modalVisible}
      transparent={true}
      animationType="fade"
      onRequestClose={cerrarModal}
    >
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={() => Keyboard.dismiss()}
      >
        <TouchableOpacity activeOpacity={1} onPress={() => {}}>
          <View style={styles.modalContenido}>
            <Text style={styles.modalTitulo}>Nueva formación</Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Título *"
              placeholderTextColor="#999"
              value={nuevoTitulo}
              onChangeText={setNuevoTitulo}
            />

            <TextInput
              style={styles.modalInput}
              placeholder="Tipo (opcional)"
              placeholderTextColor="#999"
              value={nuevoTipo}
              onChangeText={setNuevoTipo}
            />

            <TouchableOpacity
              style={styles.modalInput}
              onPress={() => setMostrarFecha(true)}
            >
              <Text style={{ color: '#999', fontSize: 15 }}>
                {nuevaFecha.toLocaleDateString('es-ES')}
              </Text>
            </TouchableOpacity>

            {mostrarFecha && (
              <DateTimePicker
                value={nuevaFecha}
                mode="date"
                display="spinner"
                onChange={(event, selectedDate) => {
                  setMostrarFecha(false);
                  if (selectedDate) setNuevaFecha(selectedDate);
                }}
              />
            )}

            <View style={styles.modalBotones}>
              <TouchableOpacity style={styles.modalBotonCancelar} onPress={cerrarModal}>
                <Text style={styles.modalBotonCancelarTexto}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalBotonGuardar}
                onPress={crearFormacion}
                disabled={guardando}
              >
                <Text style={styles.modalBotonGuardarTexto}>
                  {guardando ? 'Guardando...' : 'Crear'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>

    </ProtectedScreen>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#fff',
  },
  bienvenidaTitulo: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  bienvenidaSubtitulo: {
    fontSize: 15,
    color: '#666',
    marginTop: 5,
    textAlign: 'justify',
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
    borderColor: '#efefef',
    borderWidth: 1,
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
  tarjetaFecha: {
    fontSize: 12,
    color: '#999',
  },
  tarjetaTipo: {
    fontSize: 13,
    color: '#1A73E8',
    fontWeight: '500',
    marginTop: 5,
    // marginBottom: 5
  },
  vacio: {
    textAlign: 'center',
    color: '#999',
    marginTop: 40,
    fontSize: 16,
  },
  tarjetaBloqueada: {
    opacity: 0.6,
  },
  buscadorContenedor: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginHorizontal: 20,
    marginBottom: 8,
    gap: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  buscadorInput: {
    flex: 1,
    fontSize: 15,
    color: '#333',
    padding: 0,
    letterSpacing: 0,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modalContenido: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    gap: 12,
  },
  modalTitulo: {
    fontSize: 20,
    fontWeight: '500',
    color: '#1a1a2e',
  },
  modalInput: {
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    color: '#333',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  modalBotones: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  modalBotonCancelar: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  modalBotonCancelarTexto: {
    color: '#666',
    fontWeight: '500',
  },
  modalBotonGuardar: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    backgroundColor: '#1A73E8',
    alignItems: 'center',
  },
  modalBotonGuardarTexto: {
    color: '#fff',
    fontWeight: '500',
  },
  botonCrear: {
    backgroundColor: '#1A73E8',
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: 20,
    marginBottom: 8,
  },
  botonCrearTexto: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '500',
  },
  badgeFinalizada: {
    // backgroundColor: '#f0fff4',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    // borderWidth: 1,
    // borderColor: '#4CAF50',
  },
  badgeFinalizadaTexto: {
    fontSize: 11,
    color: '#4CAF50',
    fontWeight: '600',
  },
});