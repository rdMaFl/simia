import ProtectedScreen from '@/components/ProtectedScreen';
import { useAuth } from '@/context/AuthContext';
import { fetchAuth } from '@/utils/fetchAuth';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View, ScrollView, TextInput, Modal, Linking } from 'react-native';
import Header from '@/components/Header';



export default function FormacionDetalle() {

  const { id } = useLocalSearchParams();
  const { token, logout } = useAuth();

  const [formacion, setFormacion] = useState<any>(null) // Datos que vienen del backend
  const [cargando, setCargando] = useState(true); // Indica si los datos aún se están cargando

  const [checklistsConItems, setChecklistsConItems] = useState<any[]>([]);

  const [modalEnlace, setModalEnlace] = useState<{ visible: boolean, idItem: number | null }>({
    visible: false,
    idItem: null
  });
  const [enlaceTexto, setEnlaceTexto] = useState('');

  useEffect(() => {
    if (id && token) {
        cargarFormacion();
        cargarTodo();
    }
    }, [id, token]);

    const cargarTodo = async () => {
    try {
        // 1. Cargar checklists
        const response = await fetchAuth(
        `http://172.16.0.108:3000/api/formaciones/${id}/checklists`,
        {},
        token,
        logout
        );
        if (!response) return;
        const checklists = await response.json();

        // 2. Por cada checklist cargar sus items
        const checklistsCompletos = await Promise.all(
        checklists.map(async (checklist: any) => {
            const resItems = await fetchAuth(
            `http://172.16.0.108:3000/api/formaciones/${id}/checklists/${checklist.id}/items-estado`,
            {},
            token,
            logout
            );

            const data = resItems ? await resItems.json() : [];

            // Si hay ejecución devuelve { id_ejecucion, items }
            // Si no hay ejecución devuelve []
            if (Array.isArray(data) && data.length === 0) {
            // No hay ejecución → cargar items sin estado
            const resItemsBasic = await fetchAuth(
                `http://172.16.0.108:3000/api/formaciones/${id}/checklists/${checklist.id}/items`,
                {},
                token,
                logout
            );
            const items = resItemsBasic ? await resItemsBasic.json() : [];
            return { ...checklist, items };
            }

            // Hay ejecución → usar items con estado
            const items = Array.isArray(data) ? data : data.items ?? [];
            return { ...checklist, items };
        })
        );

        setChecklistsConItems(checklistsCompletos);
    } catch (err) {
        console.error('Error cargando todo', err);
    } finally {
        setCargando(false);
    }
    };

    const limpiarChecklist = async () => {
      try {
        // 1. Eliminar ejecuciones de la BD
        await Promise.all(
          checklistsConItems.map(async (checklist: any) => {
            await fetchAuth(
              `http://172.16.0.108:3000/api/formaciones/${id}/checklists/${checklist.id}/limpiar`,
              { method: 'DELETE' },
              token,
              logout
            );
          })
        );

        // 2. Resetear estado local
        setChecklistsConItems(prev =>
          prev.map(cl => ({
            ...cl,
            items: cl.items.map((i: any) => ({
              ...i,
              completado: false,
              responsable_nombre: '',
              enlace_drive: null
            }))
          }))
        );

        // 3. Quitar estado finalizada
        await fetchAuth(
          `http://172.16.0.108:3000/api/formaciones/${id}/finalizar`,
          {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ finalizada: 0 })
          },
          token,
          logout
        );

      } catch (err) {
        console.error('Error limpiando checklist', err);
      }
    };

    const finalizarChecklist = async () => {
      try {
        await fetchAuth(
          `http://172.16.0.108:3000/api/formaciones/${id}/finalizar`,
          { method: 'PUT' },
          token,
          logout
        );
        router.back();
      } catch (err) {
        console.error('Error finalizando checklist', err);
      }
    };

    const guardarEnlace = async (idItem: number, enlace: string) => {
      try {
        await fetchAuth(
          `http://172.16.0.108:3000/api/formaciones/${id}/checklists/0/items/${idItem}/enlace`,
          {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ enlace_drive: enlace })
          },
          token,
          logout
        );

        // Actualizar estado local
        setChecklistsConItems(prev =>
          prev.map(cl => ({
            ...cl,
            items: cl.items.map((i: any) =>
              i.id === idItem ? { ...i, enlace_drive: enlace } : i
            )
          }))
        );

        setModalEnlace({ visible: false, idItem: null });
        setEnlaceTexto('');
      } catch (err) {
        console.error('Error guardando enlace', err);
      }
    };

    const toggleItem = async (idChecklist: number, idItem: number, completadoActual: boolean) => {
    try {
        // 1. Iniciar ejecución si no existe
        await fetchAuth(
        `http://172.16.0.108:3000/api/formaciones/${id}/checklists/${idChecklist}/iniciar`,
        { method: 'POST' },
        token,
        logout
        );

        // 2. Cambiar estado del item
        await fetchAuth(
        `http://172.16.0.108:3000/api/formaciones/${id}/checklists/${idChecklist}/items/${idItem}/estado`,
        {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ completado: !completadoActual })
        },
        token,
        logout
        );

        // 3. Actualizar estado local
        setChecklistsConItems(prev =>
        prev.map(cl => ({
            ...cl,
            items: cl.items.map((i: any) =>
            i.id === idItem ? { ...i, completado: !completadoActual } : i
            )
        }))
        );

    } catch (err) {
        console.error('Error toggling item', err);
    }
    };

  // Cargar datos de formación
  const cargarFormacion = async() => {
    try {
        const response = await fetchAuth(`http://172.16.0.108:3000/api/formaciones/${id}`,
            {},
            token,
            logout
        );

        if (!response) return;

        const data = await response.json();
        setFormacion(data);
    
    } catch (err) {
        console.error("Error cargando información", err);
    } finally {
        setCargando(false);
    }
  }

  // Guardar responsable
  const guardarResponsable = async (idItem: number, responsable: string) => {
    try {
      await fetchAuth(
        `http://172.16.0.108:3000/api/formaciones/${id}/checklists/0/items/${idItem}/responsable`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ responsable })
        },
        token,
        logout
      );
    } catch (err) {
      console.error('Error guardando responsable', err);
    }
  };

  return (
        <ProtectedScreen modulo='formaciones'>
        <View style={styles.contenedor}>

            {/* Header */}
            <Header/>

            {/* Título */}
            {cargando ? (
                <ActivityIndicator size="large" color="#1a1a2e" style={{ marginTop: 40 }} />
                ) : (
                <View style={styles.bienvenida}>
                    <Text style={styles.bienvenidaTitulo}>
                    Checklist: {formacion?.titulo}
                    </Text>

                    {/* <Text style={styles.bienvenidaSubtitulo}>
                    {formacion?.descripcion}
                    </Text> */}
                </View>
            )}

            {/* Lista de checklists */}
            <ScrollView contentContainerStyle={styles.lista}>
            {checklistsConItems.length === 0 ? (
                <Text style={styles.vacio}>No hay checklists para esta formación</Text>
            ) : (
                checklistsConItems.map((checklist: any) => (
                <View key={checklist.id} style={styles.checklistSeccion}>

                    {/* Título del checklist */}
                    <Text style={styles.checklistTitulo}>Planificación y diseño</Text>

                    {/* Items del checklist */}
                    {checklist.items.map((item: any) => (
                      <TouchableOpacity
                        key={item.id}
                        style={[styles.tarjeta, item.completado && styles.tarjetaCompletada]}
                        onPress={() => toggleItem(checklist.id, item.id, item.completado)}
                      >
                        {/* Descripción */}
                        <Text style={styles.tarjetaTitulo}>{item.descripcion}</Text>

                        {/* Fila: responsable + drive + hecho */}
                        <View style={styles.tarjetaAcciones}>

                          {/* Input responsable */}
                          <View style={styles.selectResponsable}>
                            <Ionicons name="person-outline" size={16} color="#666" />
                            <TextInput
                              style={styles.inputResponsable}
                              placeholder="Asignar"
                              placeholderTextColor="#999"
                              value={item.responsable_nombre ?? ''}
                              onChangeText={(texto) => {
                                setChecklistsConItems(prev =>
                                  prev.map(cl => ({
                                    ...cl,
                                    items: cl.items.map((i: any) =>
                                      i.id === item.id ? { ...i, responsable_nombre: texto } : i
                                    )
                                  }))
                                );
                              }}
                              onEndEditing={(e) => guardarResponsable(item.id, e.nativeEvent.text)}
                            />
                          </View>

                          {/* Enlace Drive */}
                          {item.enlace_drive ? (
                            <TouchableOpacity
                              style={styles.enlaceDrive}
                              onPress={(e) => { e.stopPropagation?.(); Linking.openURL(item.enlace_drive); }}
                            >
                              <Ionicons name="folder-open-outline" size={16} color="#4285F4" />
                              <Text style={styles.enlaceTexto}>Drive</Text>
                            </TouchableOpacity>
                          ) : (
                            <TouchableOpacity
                              style={styles.enlaceDriveVacio}
                              onPress={(e) => { e.stopPropagation?.(); setModalEnlace({ visible: true, idItem: item.id }); }}
                            >
                              <Ionicons name="cloud-upload-outline" size={16} color="#999" />
                              <Text style={styles.enlaceTextoVacio}>Subir enlace</Text>
                            </TouchableOpacity>
                          )}

                          {/* Icono check */}
                          <Ionicons
                            name={item.completado ? 'checkmark-circle' : 'checkmark-circle-outline'}
                            size={28}
                            color={item.completado ? '#4CAF50' : '#ccc'}
                          />

                        </View>
                      </TouchableOpacity>
                    ))}
                </View>
                ))
            )}
            <TouchableOpacity
                style={styles.botonLimpiar}
                onPress={limpiarChecklist}
              >
                <Text style={styles.botonLimpiarTexto}>Limpiar checklist</Text>
              </TouchableOpacity>
            <TouchableOpacity
                style={styles.botonFinalizar}
                onPress={finalizarChecklist}
              >
              <Text style={styles.botonFinalizarTexto}>Finalizar checklist</Text>
            </TouchableOpacity>
            </ScrollView>

        </View>
        {/* Modal enlace Drive */}
        <Modal
          visible={modalEnlace.visible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setModalEnlace({ visible: false, idItem: null })}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContenido}>
              <Text style={styles.modalTitulo}>Añadir enlace de Drive</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Pega aquí el enlace..."
                placeholderTextColor="#999"
                value={enlaceTexto}
                onChangeText={setEnlaceTexto}
                autoCapitalize="none"
              />
              <View style={styles.modalBotones}>
                <TouchableOpacity
                  style={styles.modalBotonCancelar}
                  onPress={() => {
                    setModalEnlace({ visible: false, idItem: null });
                    setEnlaceTexto('');
                  }}
                >
                  <Text style={styles.modalBotonCancelarTexto}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.modalBotonGuardar}
                  onPress={() => {
                    if (modalEnlace.idItem) {
                      guardarEnlace(modalEnlace.idItem, enlaceTexto);
                    }
                  }}
                >
                  <Text style={styles.modalBotonGuardarTexto}>Guardar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
        </ProtectedScreen>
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
  bienvenidaTitulo: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  bienvenidaSubtitulo: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  headerTitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a2e',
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
    flexDirection: 'column',
    alignItems: 'stretch',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: 10
  },
  tarjetaInfo: {
    flex: 1,
  },
  tarjetaTitulo: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a2e',
    textAlign: 'justify'
  },
  tarjetaTipo: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  vacio: {
    textAlign: 'center',
    color: '#999',
    marginTop: 40,
    fontSize: 16,
  },
  tipo: {
    fontSize: 14,
    color: '#333',
    marginTop: 12,
    fontWeight: '600',
  },
  checklistSeccion: {
  marginBottom: 24,
},
checklistTitulo: {
  fontSize: 18,
  fontWeight: '500',
  color: '#1a1a2e',
  marginBottom: 12,
},
tarjetaAcciones: {
  flexDirection: 'row',
  alignItems: 'center',
  marginTop: 12,
  gap: 8,
},
selectResponsable: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 4,
  backgroundColor: '#f5f5f5',
  borderRadius: 8,
  padding: 6,
  flex: 1,
},
selectTexto: {
  fontSize: 13,
  color: '#666',
},
enlaceDrive: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 4,
  backgroundColor: '#e8f0fe',
  borderRadius: 8,
  padding: 6,
},
enlaceDriveVacio: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 4,
  backgroundColor: '#f5f5f5',
  borderRadius: 8,
  padding: 6,
},
enlaceTexto: {
  fontSize: 13,
  color: '#4285F4',
},
enlaceTextoVacio: {
  fontSize: 13,
  color: '#999',
},
botonHecho: {
  padding: 4,
},
botonHechoActivo: {
  opacity: 1,
},
inputResponsable: {
  flex: 1,
  fontSize: 13,
  color: '#333',
  padding: 0,
},
tarjetaCompletada: {
  borderWidth: 1,
  borderColor: '#4CAF50', 
  backgroundColor: '#f0fff4'
},
modalOverlay: {
  flex: 1,
  backgroundColor: 'rgba(0,0,0,0.5)',
  justifyContent: 'center',
  alignItems: 'center',
  padding: 24,
},
modalContenido: {
  backgroundColor: '#fff',
  borderRadius: 12,
  padding: 24,
  width: '100%',
  gap: 16,
},
modalTitulo: {
  fontSize: 18,
  fontWeight: '600',
  color: '#1a1a2e',
},
modalInput: {
  backgroundColor: '#f0f0f0',
  borderRadius: 8,
  padding: 12,
  fontSize: 14,
  color: '#333',
},
modalBotones: {
  flexDirection: 'row',
  gap: 12,
},
modalBotonCancelar: {
  flex: 1,
  padding: 12,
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
  padding: 12,
  borderRadius: 8,
  backgroundColor: '#1A73E8',
  alignItems: 'center',
},
modalBotonGuardarTexto: {
  color: '#fff',
  fontWeight: '500',
},
botonFinalizar: {
  backgroundColor: '#1A73E8',
  borderRadius: 12,
  padding: 16,
  alignItems: 'center',
  borderWidth: 1,
  borderColor: '#fff',
  marginTop: -20,
  marginBottom: 20,
},
botonFinalizarTexto: {
  color: '#fff',
  fontSize: 15,
  fontWeight: '500',
},
botonLimpiar: {
  backgroundColor: '#fff',
  borderRadius: 12,
  padding: 16,
  alignItems: 'center',
  borderWidth: 1,
  borderColor: '#1A73E8',
  marginTop: 3,
  marginBottom: 20,
},
botonLimpiarTexto: {
  color: '#1A73E8',
  fontSize: 15,
  fontWeight: '500',
},
});