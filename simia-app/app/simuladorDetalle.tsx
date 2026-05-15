import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { fetchAuth } from '@/utils/fetchAuth';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View, Linking } from 'react-native';
import Header from '@/components/Header';

export default function SimuladorDetalleScreen() {

  const { id } = useLocalSearchParams();
  const { token, logout, usuario} = useAuth();
  const [simulador, setSimulador] = useState<any>(null);
  const [partes, setPartes] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    if (id && token) {
      cargarSimulador();
      cargarPartes();
    }
  }, [id, token]);

  const cargarSimulador = async () => {
    try {
      const response = await fetchAuth(
        `http://172.16.0.108:3000/api/mantenimiento/simuladores/${id}`,
        {},
        token,
        logout
      );
      if (!response) return;
      const data = await response.json();
      setSimulador(data);
    } catch (err) {
      console.error('Error cargando simulador', err);
    }
  };

  const cargarPartes = async () => {
    try {
      const response = await fetchAuth(
        `http://172.16.0.108:3000/api/partes?id_simulador=${id}`,
        {},
        token,
        logout
      );
      if (!response) return;
      const data = await response.json();
      setPartes(data);
    } catch (err) {
      console.error('Error cargando partes', err);
    } finally {
      setCargando(false);
    }
  };

  const formatearFecha = (fecha: string) => {
    if (!fecha) return '';
    return new Date(fecha).toLocaleDateString('es-ES', {
      day: '2-digit', month: '2-digit', year: 'numeric'
    });
  };

  const eliminarParte = async (id: number) => {
    try {
        await fetchAuth(
        `http://172.16.0.108:3000/api/partes/${id}`,
        { method: 'DELETE' },
        token,
        logout
        );
        setPartes(prev => prev.filter((p: any) => p.id !== id));
    } catch (err) {
        console.error('Error eliminando parte', err);
    }
    };

  return (
    <View style={styles.contenedor}>
      <Header />

      {cargando ? (
        <ActivityIndicator size="large" color="#1a1a2e" style={{ marginTop: 40 }} />
      ) : (
        <ScrollView contentContainerStyle={styles.lista}>

          {/* Info simulador */}
          <View style={styles.bienvenida}>
            <Text style={styles.titulo}>Simulador {simulador?.nombre}</Text>
            <Text style={styles.subtitulo}>{simulador?.dias_sin_mantenimiento} días sin mantenimiento</Text>
          </View>

          {/* Checklists */}
            <Text style={styles.seccionTitulo}>Checklists</Text>
            {[
            { tipo: 'preventivo', titulo: 'Checklist Preventivo', icono: 'shield-checkmark-outline' },
            { tipo: 'predictivo', titulo: 'Checklist Predictivo', icono: 'shield-checkmark-outline' },
            { tipo: 'correctivo', titulo: 'Checklist Correctivo', icono: 'shield-checkmark-outline' },
            ].map((cl) => (
            <TouchableOpacity
                key={cl.tipo}
                style={styles.checklistTarjeta}
                onPress={() => router.push({ pathname: '/checklistMantenimiento', params: { id, tipo: cl.tipo, titulo: cl.titulo } } as any)}
            >
                <View style={[styles.checklistIcono, { backgroundColor: '#f0f0f0' }]}>
                    <Ionicons name={cl.icono as any} size={24} />
                </View>
                <Text style={styles.checklistTitulo}>{cl.titulo}</Text>
                <Ionicons name="chevron-forward-outline" size={20} color="#999" />
            </TouchableOpacity>
            ))}

          {/* Manual */}
          {simulador?.url_manual && (
            <TouchableOpacity
                style={styles.botonManual}
                onPress={() => Linking.openURL(simulador.url_manual)}
            >
                <Ionicons name="document-text-outline" size={20} color="#fff" />
                <Text style={styles.botonManualTexto}>Ver manual del fabricante</Text>
            </TouchableOpacity>
            )}

          {/* Botón crear parte */}
          {/* <TouchableOpacity
            style={styles.botonCrear}
            onPress={() => router.push('/crearParte' as any)}
          >
            <Ionicons name="add-outline" size={20} color="#fff" />
            <Text style={styles.botonCrearTexto}>Nuevo parte</Text>
          </TouchableOpacity> */}

          {/* Lista de partes */}
          <Text style={styles.seccionTitulo}>Historial de partes</Text>
          {partes.length === 0 ? (
            <Text style={styles.vacio}>No hay partes registrados</Text>
            ) : (
            partes.map((parte: any) => (
                <View key={parte.id} style={styles.tarjeta}>
                <View style={styles.tarjetaHeader}>
                    <View style={[styles.badge,
                    parte.tipo === 'preventivo' ? styles.badgePreventivo :
                    parte.tipo === 'correctivo' ? styles.badgeCorrectivo :
                    styles.badgePredictivo
                    ]}>
                    <Text style={styles.badgeTexto}>{parte.tipo}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={styles.tarjetaFecha}>{formatearFecha(parte.fecha)}</Text>
                    {usuario?.rol === 'administrador' && (
                        <TouchableOpacity onPress={() => eliminarParte(parte.id)}>
                        <Ionicons name="trash-outline" size={18} color="#f44336" />
                        </TouchableOpacity>
                    )}
                    </View>
                </View>
                <Text style={styles.tarjetaDescripcion}>{parte.descripcion}</Text>
                {parte.drive_url && (
                    <TouchableOpacity
                    style={styles.enlaceDrive}
                    onPress={() => {
                        const docId = parte.drive_url.replace('https://docs.google.com/document/d/', '').split('/')[0];
                        const appUrl = `googledocs://docs.google.com/document/d/${docId}`;
                        const webUrl = parte.drive_url;
                        
                        Linking.canOpenURL(appUrl)
                            .then(supported => {
                            Linking.openURL(supported ? appUrl : webUrl);
                            });
                        }}
                    >
                    <Ionicons name="document-text-outline" size={16} color="#4285F4" />
                    <Text style={styles.enlaceTexto}>Ver parte en Drive</Text>
                    </TouchableOpacity>
                )}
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
        gap: 12,
    },
    bienvenida: {
        marginBottom: 4,
    },
    titulo: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1a1a2e',
    },
    subtitulo: {
        fontSize: 14,
        color: '#666',
        marginTop: 4,
    },
    seccionTitulo: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1a1a2e',
        marginTop: 8,
    },
    botonCrear: {
        backgroundColor: '#1a1a2e',
        borderRadius: 12,
        padding: 14,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    botonCrearTexto: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '600',
    },
    tarjeta: {
        backgroundColor: '#fff',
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
    badgePreventivo: {
        backgroundColor: '#f0fff4',
    },
    badgeCorrectivo: {
        backgroundColor: '#fff0f0',
    },
    badgePredictivo: {
        backgroundColor: '#e8f0fe',
    },
    badgeTexto: {
        fontSize: 12,
        fontWeight: '600',
        color: '#1a1a2e',
        textTransform: 'capitalize',
    },
    tarjetaFecha: {
        fontSize: 12,
        color: '#999',
    },
    tarjetaDescripcion: {
        fontSize: 13,
        color: '#444',
        lineHeight: 18,
    },
    enlaceDrive: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    enlaceTexto: {
        fontSize: 13,
        color: '#4285F4',
        fontWeight: '500',
    },
    vacio: {
        textAlign: 'center',
        color: '#999',
        marginTop: 20,
        fontSize: 16,
    },
    botonManual: {
        backgroundColor: '#4285F4',
        borderRadius: 12,
        padding: 14,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    botonManualTexto: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '600',
    },
    checklistTarjeta: {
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
    checklistIcono: {
        width: 44,
        height: 44,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    checklistTitulo: {
        flex: 1,
        fontSize: 15,
        fontWeight: '600',
        color: '#1a1a2e',
    },
});