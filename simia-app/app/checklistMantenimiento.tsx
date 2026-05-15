import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { fetchAuth } from '@/utils/fetchAuth';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Header from '@/components/Header';

export default function ChecklistMantenimientoScreen() {

  const { id, tipo, titulo } = useLocalSearchParams();
  const { token, logout } = useAuth();
  const [checklists, setChecklists] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    if (id && token) cargarChecklists();
  }, [id, token]);

  const cargarChecklists = async () => {
    try {
      const response = await fetchAuth(
        `http://172.16.0.108:3000/api/mantenimiento/simuladores/${id}/checklists?tipo=${tipo}`,
        {},
        token,
        logout
      );
      if (!response) return;
      const data = await response.json();

      // Cargar items con estado para cada checklist
      const checklistsCompletos = await Promise.all(
        data.map(async (checklist: any) => {
          const resItems = await fetchAuth(
            `http://172.16.0.108:3000/api/mantenimiento/checklists/${checklist.id}/items-estado`,
            {},
            token,
            logout
          );
          const items = resItems ? await resItems.json() : [];
          return { ...checklist, items };
        })
      );

      setChecklists(checklistsCompletos);
    } catch (err) {
      console.error('Error cargando checklists', err);
    } finally {
      setCargando(false);
    }
  };

  const toggleItem = async (idChecklist: number, idItem: number, completadoActual: boolean) => {
    try {
      await fetchAuth(
        `http://172.16.0.108:3000/api/mantenimiento/checklists/${idChecklist}/items/${idItem}/estado`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ completado: !completadoActual })
        },
        token,
        logout
      );

      setChecklists(prev =>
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

  return (
    <View style={styles.contenedor}>
      <Header />

      {cargando ? (
        <ActivityIndicator size="large" color="#1a1a2e" style={{ marginTop: 40 }} />
      ) : (
        <ScrollView contentContainerStyle={styles.lista}>

          <Text style={styles.titulo}>{titulo}</Text>

          {checklists.length === 0 ? (
            <Text style={styles.vacio}>No hay checklists para este tipo</Text>
          ) : (
            checklists.map((checklist: any) => (
              <View key={checklist.id} style={styles.checklistSeccion}>

                {checklist.items.map((item: any, index: number) => {
                  const itemAnterior = checklist.items[index - 1];
                  const esNuevoTitulo = item.titulo && item.titulo !== itemAnterior?.titulo;
                  const esNuevoSubtitulo = item.subtitulo && item.subtitulo !== itemAnterior?.subtitulo;

                  return (
                    <View key={item.id}>
                      {esNuevoTitulo && (
                        <Text style={styles.tituloSeccion}>{item.titulo}</Text>
                      )}
                      {esNuevoSubtitulo && (
                        <Text style={styles.subtituloSeccion}>{item.subtitulo}</Text>
                      )}
                      <TouchableOpacity
                        style={styles.tarjeta}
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
            ))
          )}

        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#f0f0f0',
  },
  lista: {
    padding: 20,
    gap: 8,
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a2e',
    marginBottom: 8,
  },
  tituloSeccion: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a2e',
    marginTop: 16,
    marginBottom: 8,
    // backgroundColor: '#1a1a2e',
    // color: '#fff',
    // padding: 10,
    borderRadius: 8,
  },
  subtituloSeccion: {
    fontSize: 15,
    fontWeight: '600',
    color: '#666',
    marginTop: 8,
    marginBottom: 10,
  },
  tarjeta: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  tarjetaTitulo: {
    flex: 1,
    fontSize: 14,
    color: '#1a1a2e',
    lineHeight: 20,
    textAlign: 'justify'
  },
  vacio: {
    textAlign: 'center',
    color: '#999',
    marginTop: 40,
    fontSize: 16,
  },
  checklistSeccion: {
    gap: 8,
  },
});