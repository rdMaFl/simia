import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { fetchAuth } from '@/utils/fetchAuth';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ProtectedScreen from '@/components/ProtectedScreen';
import Header from '@/components/Header';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

export default function SimulacionDetalle() {

  const { id } = useLocalSearchParams();
  const { token, logout } = useAuth();

  const [simulacion, setSimulacion] = useState<any>(null);
  const [checklists, setChecklists] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);

  const [expandidos, setExpandidos] = useState<{[key: number]: boolean}>({});

    const toggleExpandido = (id: number) => {
    setExpandidos(prev => ({ ...prev, [id]: !prev[id] }));
    };

  const [checklistsConItems, setChecklistsConItems] = useState<any[]>([]);
    const cargarSimulacion = async () => {
    try {
        const response = await fetchAuth(
        `http://172.16.0.108:3000/api/operativa/simulaciones/${id}`,
        {},
        token,
        logout
        );
        if (!response) return;
        const data = await response.json();
        setSimulacion(data[0]);

        const cls = data
        .filter((row: any) => row.checklist_id)
        .map((row: any) => ({
            id: row.checklist_id,
            titulo: row.checklist_titulo,
            descripcion: row.checklist_descripcion,
        }));

        // Cargar items de cada checklist
        const checklistsCompletos = await Promise.all(
          cls.map(async (checklist: any) => {
            const resItems = await fetchAuth(
              `http://172.16.0.108:3000/api/operativa/simulaciones/${id}/checklists/${checklist.id}/items-estado`,
              {},
              token,
              logout
            );

            const data = resItems ? await resItems.json() : [];

            // Si no hay ejecución devuelve [] → cargar items sin estado
            if (Array.isArray(data) && data.length === 0) {
              const resItemsBasic = await fetchAuth(
                `http://172.16.0.108:3000/api/operativa/simulaciones/${id}/checklists/${checklist.id}/items`,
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
        const expandidosIniciales: {[key: number]: boolean} = {};
        checklistsCompletos.forEach((cl: any) => {
          expandidosIniciales[cl.id] = true;
        });
        setExpandidos(expandidosIniciales);

    } catch (err) {
        console.error('Error cargando simulación', err);
    } finally {
        setCargando(false);
    }
    };

  const finalizarChecklist = async () => {
    try {
      await Promise.all(
        checklistsConItems.map(async (checklist: any) => {
          await fetchAuth(
            `http://172.16.0.108:3000/api/operativa/simulaciones/${id}/checklists/${checklist.id}/limpiar`,
            { method: 'DELETE' },
            token,
            logout
          );
        })
      );

      setChecklistsConItems(prev =>
        prev.map(cl => ({
          ...cl,
          items: cl.items.map((i: any) => ({
            ...i,
            completado: false,
          }))
        }))
      );
      await cargarSimulacion();
      router.back(); // volver a inicio
    } catch (err) {
      console.error('Error finalizando checklist', err);
    }
  };

  const toggleItem = async (idChecklist: number, idItem: number, completadoActual: boolean) => {
    try {
      await fetchAuth(
        `http://172.16.0.108:3000/api/operativa/simulaciones/${id}/checklists/${idChecklist}/iniciar`,
        { method: 'POST' },
        token,
        logout
      );

      await fetchAuth(
        `http://172.16.0.108:3000/api/operativa/simulaciones/${id}/checklists/${idChecklist}/items/${idItem}/estado`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ completado: !completadoActual })
        },
        token,
        logout
      );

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

  useFocusEffect(
    useCallback(() => {
      if (id && token) {
        cargarSimulacion();
      }
    }, [id, token])
  );


  return (
    <ProtectedScreen modulo='operativa'>
    <View style={styles.contenedor}>

      <Header/>

      {cargando ? (
        <ActivityIndicator size="large" color="#1a1a2e" style={{ marginTop: 40 }} />
      ) : (
        <ScrollView contentContainerStyle={styles.lista}>

          {/* Título simulación */}
          <View style={styles.bienvenida}>
            <Text style={styles.bienvenidaTitulo}>{simulacion?.titulo}</Text>
            {simulacion?.descripcion && (
              <Text style={styles.bienvenidaSubtitulo}>{simulacion.descripcion}</Text>
            )}
          </View>

          {/* Checklists con items */}
          {checklistsConItems.length === 0 ? (
            <Text style={styles.vacio}>No hay checklists para esta simulación</Text>
          ) : (
            checklistsConItems.map((checklist: any) => (
              <View key={checklist.id} style={styles.checklistSeccion}>

                {/* Título checklist con botón minimizar */}
                <TouchableOpacity
                  style={styles.checklistHeader}
                  onPress={() => toggleExpandido(checklist.id)}
                >
                  <Text style={styles.seccionTitulo}>{checklist.titulo}</Text>
                  <Ionicons
                    name={expandidos[checklist.id] === false ? 'chevron-down-outline' : 'chevron-up-outline'}
                    size={20}
                    color="#1a1a2e"
                  />
                </TouchableOpacity>

                {/* Items — solo si está expandido */}
                {expandidos[checklist.id] !== false && (
                  <View style={{ gap: 8 }}>
                    {checklist.items.map((item: any, index: number) => {
                      const itemAnterior = checklist.items[index - 1];
                      const esNuevoSubtitulo = item.subtitulo && item.subtitulo !== itemAnterior?.subtitulo;

                      return (
                        <View key={item.id}>
                          {esNuevoSubtitulo && (
                            <Text style={styles.subtitulo}>{item.subtitulo}</Text>
                          )}
                          <TouchableOpacity
                            style={[styles.tarjeta, item.completado && styles.tarjetaCompletada]}
                            onPress={() => toggleItem(checklist.id, item.id, item.completado)}
                          >
                            <Ionicons
                              name={item.completado ? 'checkmark-circle' : 'checkmark-circle-outline'}
                              size={24}
                              color={item.completado ? '#4CAF50' : '#ccc'}
                            />
                            <Text style={styles.tarjetaTitulo}>{item.descripcion}</Text>
                          </TouchableOpacity>
                        </View>
                      );
                    })}
                  </View>
                )}
              </View>
            ))
          )}
          {/* Manual PDF */}
          {simulacion?.url_manual && (
            <TouchableOpacity
              style={styles.botonManual}
              onPress={() => Linking.openURL(simulacion.url_manual)}
            >
              <Ionicons name="document-text-outline" size={20} color="#1A73E8" />
              <Text style={styles.botonManualTexto}>Ver manual</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.botonFinalizar}
            onPress={finalizarChecklist}
          >
            <Text style={styles.botonFinalizarTexto}>Finalizar checklist</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

    </View>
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
  headerTitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a2e',
  },
  bienvenida: {
    marginBottom: 8,
  },
  bienvenidaTitulo: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  bienvenidaSubtitulo: {
    fontSize: 15,
    color: '#666',
    marginTop: 4,
  },
  lista: {
    padding: 20,
    gap: 12,
  },
  seccionTitulo: {
    fontSize: 18,
    fontWeight: '500',
    color: '#1a1a2e',
    // marginTop: 8,
  },
  botonManual: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#1A73E8',
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  botonManualTexto: {
    color: '#1A73E8',
    fontSize: 15,
    fontWeight: '500',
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
    gap: 12
  },
  tarjetaInfo: {
    flex: 1,
  },
  tarjetaTitulo: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a2e',
    flex: 1,
    flexShrink: 1
  },
  tarjetaSubtitulo: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  vacio: {
    textAlign: 'center',
    color: '#999',
    marginTop: 20,
    fontSize: 16,
  },
  checklistSeccion: {
    gap: 8,
    marginBottom: 12
    },
    subtitulo: {
    fontSize: 15,
    fontWeight: '400',
    color: '#666',
    marginTop: 8,
    marginBottom: 4,
    },
    checklistHeader: {
      paddingVertical: 5,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    tarjetaCompletada: {
      borderWidth: 1,
      borderColor: '#4CAF50', 
      backgroundColor: '#f0fff4'
    },
    botonFinalizar: {
      backgroundColor: '#1A73E8',
      borderRadius: 12,
      padding: 16,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: '#fff',
      marginTop: 10,
      marginBottom: 20,
    },
    botonFinalizarTexto: {
      color: '#fff',
      fontSize: 15,
      fontWeight: '500',
    },
});