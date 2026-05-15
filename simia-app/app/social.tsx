import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { fetchAuth } from '@/utils/fetchAuth';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, Keyboard } from 'react-native';
import ProtectedScreen from '@/components/ProtectedScreen';
import Header from '@/components/Header';
import { LinearGradient } from 'expo-linear-gradient';

const REDES = [
  {
    id: 1,
    nombre: 'Instagram',
    icono: 'logo-instagram',
    color: '#E1306C',
    gradiente: ['#f9ce34', '#ee2a7b', '#6228d7'] as string[],
    url: 'https://www.instagram.com/simialicante/'
  },
  {
    id: 2,
    nombre: 'LinkedIn',
    icono: 'logo-linkedin',
    color: '#0077B5',
    gradiente: null,
    url: 'https://www.linkedin.com/company/simialicante/'
  },
];

export default function SocialScreen() {

  const { token, logout, usuario } = useAuth();
  const [anuncios, setAnuncios] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [nuevoTitulo, setNuevoTitulo] = useState('');
  const [nuevoContenido, setNuevoContenido] = useState('');
  const [nuevoTipo, setNuevoTipo] = useState<'noticia' | 'evento'>('noticia');
  const [anuncioEditando, setAnuncioEditando] = useState<any>(null);

  useEffect(() => {
    if (token) cargarAnuncios();
  }, [token]);

  const guardarAnuncio = async () => {
    if (!nuevoTitulo || !nuevoContenido) return;
    try {
      if (anuncioEditando) {
        await fetchAuth(
          `http://172.16.0.108:3000/api/social/anuncios/${anuncioEditando.id}`,
          {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ titulo: nuevoTitulo, contenido: nuevoContenido, tipo: nuevoTipo })
          },
          token,
          logout
        );
      } else {
        await fetchAuth(
          'http://172.16.0.108:3000/api/social/anuncios',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ titulo: nuevoTitulo, contenido: nuevoContenido, tipo: nuevoTipo })
          },
          token,
          logout
        );
      }
      setModalVisible(false);
      setNuevoTitulo('');
      setNuevoContenido('');
      setAnuncioEditando(null);
      cargarAnuncios();
    } catch (err) {
      console.error('Error guardando anuncio', err);
    }
  };

  const eliminarAnuncio = async (id: number) => {
    try {
      const response = await fetchAuth(
        `http://172.16.0.108:3000/api/social/anuncios/${id}`,
        { method: 'DELETE' },
        token,
        logout
      );
      if (!response) return;
      setAnuncios(prev => prev.filter((a: any) => a.id !== id));
    } catch (err) {
      console.error('Error eliminando anuncio', err);
    }
  };

  const abrirEditar = (anuncio: any) => {
    setAnuncioEditando(anuncio);
    setNuevoTitulo(anuncio.titulo);
    setNuevoContenido(anuncio.contenido);
    setNuevoTipo(anuncio.tipo);
    setModalVisible(true);
  };

  const cerrarModal = () => {
    setModalVisible(false);
    setNuevoTitulo('');
    setNuevoContenido('');
    setAnuncioEditando(null);
    setNuevoTipo('noticia');
  };

  const cargarAnuncios = async () => {
    try {
      const response = await fetchAuth(
        'http://172.16.0.108:3000/api/social/anuncios',
        {},
        token,
        logout
      );
      if (!response) return;
      const data = await response.json();
      setAnuncios(data);
    } catch (err) {
      console.error('Error cargando anuncios', err);
    } finally {
      setCargando(false);
    }
  };

  const formatearFecha = (fecha: string) => {
    if (!fecha) return '';
    return new Date(fecha).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  return (
    <ProtectedScreen modulo='social'>
      <View style={styles.contenedor}>

        <Header />

        <ScrollView contentContainerStyle={styles.lista}>

          {/* Redes sociales */}
          <Text style={styles.seccionTitulo}>Síguenos en</Text>
          <View style={styles.redesContenedor}>
            {REDES.map((red) => (
              <TouchableOpacity
                key={red.id}
                style={{ flex: 1 }}
                onPress={() => Linking.openURL(red.url)}
              >
                {red.gradiente ? (
                  <LinearGradient
                    colors={red.gradiente as [string, string, ...string[]]}
                    start={{ x: 0, y: 1 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.redBoton}
                  >
                    <Ionicons name={red.icono as any} size={24} color="#fff" />
                    <Text style={styles.redTexto}>{red.nombre}</Text>
                  </LinearGradient>
                ) : (
                  <View style={[styles.redBoton, { backgroundColor: red.color }]}>
                    <Ionicons name={red.icono as any} size={24} color="#fff" />
                    <Text style={styles.redTexto}>{red.nombre}</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* Noticias */}
          <View style={styles.seccionHeader}>
            <Text style={styles.seccionTitulo}>Últimas noticias</Text>
            {usuario?.rol === 'administrador' && (
              <TouchableOpacity
                style={styles.botonCrear}
                onPress={() => setModalVisible(true)}
              >
                <Ionicons name="add-outline" size={20} color="#fff" />
              </TouchableOpacity>
            )}
          </View>

          {cargando ? (
            <ActivityIndicator size="large" color="#1a1a2e" style={{ marginTop: 20 }} />
          ) : anuncios.length === 0 ? (
            <Text style={styles.vacio}>No hay noticias todavía</Text>
          ) : (
            anuncios.map((anuncio: any) => (
              <View key={anuncio.id} style={styles.tarjeta}>
                <View style={styles.tarjetaHeader}>
                  <View style={[styles.badge, anuncio.tipo === 'evento' ? styles.badgeEvento : styles.badgeNoticia]}>
                    <Text style={styles.badgeTexto}>{anuncio.tipo}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <Text style={styles.tarjetaFecha}>{formatearFecha(anuncio.created_at)}</Text>
                    {usuario?.rol === 'administrador' && (
                      <>
                        <TouchableOpacity onPress={() => abrirEditar(anuncio)}>
                          <Ionicons name="pencil-outline" size={18} color="#0077B5" />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => eliminarAnuncio(anuncio.id)}>
                          <Ionicons name="trash-outline" size={18} color="#f44336" />
                        </TouchableOpacity>
                      </>
                    )}
                  </View>
                </View>
                <Text style={styles.tarjetaTitulo}>{anuncio.titulo}</Text>
                <Text style={styles.tarjetaContenido}>{anuncio.contenido}</Text>
              </View>
            ))
          )}

        </ScrollView>
      </View>

      {/* Modal noticia */}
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
              <Text style={styles.modalTitulo}>
                {anuncioEditando ? 'Editar noticia' : 'Nueva noticia'}
              </Text>

              <View style={styles.tipoContenedor}>
                <TouchableOpacity
                  style={[styles.tipoBoton, nuevoTipo === 'noticia' && styles.tipoBotonActivo]}
                  onPress={() => setNuevoTipo('noticia')}
                >
                  <Text style={[styles.tipoTexto, nuevoTipo === 'noticia' && styles.tipoTextoActivo]}>Noticia</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.tipoBoton, nuevoTipo === 'evento' && styles.tipoBotonActivo]}
                  onPress={() => setNuevoTipo('evento')}
                >
                  <Text style={[styles.tipoTexto, nuevoTipo === 'evento' && styles.tipoTextoActivo]}>Evento</Text>
                </TouchableOpacity>
              </View>

              <TextInput
                style={styles.modalInput}
                placeholder="Título"
                placeholderTextColor="#999"
                value={nuevoTitulo}
                onChangeText={setNuevoTitulo}
              />
              <TextInput
                style={[styles.modalInput, styles.modalInputMultiline]}
                placeholder="Contenido"
                placeholderTextColor="#999"
                value={nuevoContenido}
                onChangeText={setNuevoContenido}
                multiline
                numberOfLines={4}
              />

              <View style={styles.modalBotones}>
                <TouchableOpacity
                  style={styles.modalBotonCancelar}
                  onPress={cerrarModal}
                >
                  <Text style={styles.modalBotonCancelarTexto}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.modalBotonGuardar}
                  onPress={guardarAnuncio}
                >
                  <Text style={styles.modalBotonGuardarTexto}>
                    {anuncioEditando ? 'Guardar' : 'Publicar'}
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
  lista: {
    padding: 20,
    gap: 12,
  },
  seccionTitulo: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  redesContenedor: {
    flexDirection: 'row',
    gap: 12,
  },
  redBoton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 14,
    borderRadius: 12,
  },
  redTexto: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  seccionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  tarjeta: {
    backgroundColor: '#fff',
    borderColor: '#efefef',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  tarjetaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeEvento: {
    backgroundColor: '#e8f0fe',
  },
  badgeNoticia: {
    backgroundColor: '#f0fff4',
  },
  badgeTexto: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1a1a2e',
    textTransform: 'capitalize',
  },
  tarjetaTitulo: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  tarjetaContenido: {
    fontSize: 13,
    color: '#444',
    lineHeight: 18,
    textAlign: 'justify',
  },
  tarjetaFecha: {
    fontSize: 12,
    color: '#999',
  },
  vacio: {
    textAlign: 'center',
    color: '#999',
    marginTop: 20,
    fontSize: 16,
  },
  botonCrear: {
    backgroundColor: '#1A73E8',
    borderRadius: 100,
    padding: 10,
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
    fontWeight: '600',
    color: '#1a1a2e',
  },
  tipoContenedor: {
    flexDirection: 'row',
    gap: 8,
  },
  tipoBoton: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  tipoBotonActivo: {
    backgroundColor: '#1A73E8',
    borderColor: '#1A73E8',
  },
  tipoTexto: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  tipoTextoActivo: {
    color: '#fff',
  },
  modalInput: {
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#333',
  },
  modalInputMultiline: {
    height: 100,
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
    fontWeight: '500',
  },
  modalBotonGuardar: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    backgroundColor: '#1A73E8',
    alignItems: 'center',
  },
  modalBotonGuardarTexto: {
    color: '#fff',
    fontWeight: '500',
  },
});