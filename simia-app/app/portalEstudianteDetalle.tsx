import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { fetchAuth } from '@/utils/fetchAuth';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View, Linking } from 'react-native';
import Header from '@/components/Header';
import ProtectedScreen from '@/components/ProtectedScreen';

export default function PortalEstudianteDetalleScreen() {

  const { id } = useLocalSearchParams();
  const { token, logout, usuario } = useAuth();
  const [estudiante, setEstudiante] = useState<any>(null);
  const [cargando, setCargando] = useState(true);

  const idEstudiante = id ?? usuario?.id;

  useEffect(() => {
    if (token) cargarEstudiante();
  }, [token]);

  const cargarEstudiante = async () => {
    try {
      const response = await fetchAuth(
        `http://172.16.0.108:3000/api/estudiante/${idEstudiante}/proyecto`,
        {},
        token,
        logout
      );
      if (!response) return;
      const data = await response.json();
      setEstudiante(data);
    } catch (err) {
      console.error('Error cargando estudiante', err);
    } finally {
      setCargando(false);
    }
  };

  const semanas = estudiante?.semanas_totales ?? 6;

  const esDiaPasado = (semana: number, indiceDia: number) => {
    if (!estudiante?.fecha_inicio) return false;

    const inicio = new Date(estudiante.fecha_inicio);

    // Encontrar el lunes de la primera semana
    const diaSemana = inicio.getDay(); // 0=domingo, 1=lunes...
    const diasHastaLunes = diaSemana === 0 ? -6 : 1 - diaSemana;
    const primerLunes = new Date(inicio);
    primerLunes.setDate(inicio.getDate() + diasHastaLunes);

    // Calcular el día concreto (semana X, día Y)
    const fechaDia = new Date(primerLunes);
    fechaDia.setDate(primerLunes.getDate() + (semana - 1) * 7 + indiceDia);

    const hoy = new Date();
    hoy.setHours(23, 59, 59, 0);

    return fechaDia <= hoy;
  };

  return (
    <ProtectedScreen modulo='estudiante'>
    <View style={styles.contenedor}>
      <Header />

      {cargando ? (
        <ActivityIndicator size="large" color="#1a1a2e" style={{ marginTop: 40 }} />
      ) : !estudiante ? (
        <View style={styles.vacio}>
          <Text style={styles.vacioTexto}>No hay proyecto asignado</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.lista}>

          {/* Proyecto */}
          <View style={styles.tarjeta}>
            <Text style={styles.tarjetaLabel}>Proyecto</Text>
            <Text style={styles.tarjetaValor}>{estudiante.titulo}</Text>
            {estudiante.descripcion && (
              <Text style={styles.tarjetaDescripcion}>{estudiante.descripcion}</Text>
            )}
            <View style={styles.fechasContenedor}>
              <View style={styles.fechaItem}>
                <Text style={styles.fechaLabel}>Inicio</Text>
                <Text style={styles.fechaValor}>
                  {estudiante.fecha_inicio ? new Date(estudiante.fecha_inicio).toLocaleDateString('es-ES') : '—'}
                </Text>
              </View>
              <View style={styles.fechaSeparador} />
              <View style={styles.fechaItem}>
                <Text style={styles.fechaLabel}>Fin</Text>
                <Text style={styles.fechaValor}>
                  {estudiante.fecha_fin ? new Date(estudiante.fecha_fin).toLocaleDateString('es-ES') : '—'}
                </Text>
              </View>
            </View>
            {estudiante.url_drive && (
              <TouchableOpacity
                style={styles.enlaceDrive}
                onPress={() => Linking.openURL(estudiante.url_drive)}
              >
                <Ionicons name="folder-open-outline" size={16} color="#4285F4" />
                <Text style={styles.enlaceTexto}>Ver en Drive</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Tutor */}
          {estudiante.tutor_nombre && (
            <View style={styles.tarjeta}>
              <Text style={styles.tarjetaLabel}>Tutor</Text>
              <Text style={styles.tarjetaValor}>{estudiante.tutor_nombre} {estudiante.tutor_apellidos}</Text>
            </View>
          )}

          {/* Calendario de semanas */}
          <Text style={styles.seccionTitulo}>Progreso por semanas</Text>
          <View style={styles.semanasContenedor}>
            {Array.from({ length: semanas }, (_, i) => i + 1).map((semana) => (
              <View key={semana} style={styles.semanaFila}>
                <Text style={styles.semanaLabel}>Semana {semana}</Text>
                <View style={styles.diasFila}>
                  {['L', 'M', 'X', 'J', 'V'].map((dia, indiceDia) => (
                    <View key={dia} style={styles.diaContenedor}>
                      <View style={[
                        styles.diaCuadrado,
                        esDiaPasado(semana, indiceDia) && styles.diaCuadradoPasado
                      ]} />
                      <Text style={styles.diaLabel}>{dia}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>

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
  lista: {
    padding: 20,
    gap: 16,
  },
  tarjeta: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    gap: 6,
    borderWidth: 1,
    borderColor: '#efefef',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  tarjetaLabel: {
    fontSize: 12,
    color: '#999',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  tarjetaValor: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  tarjetaDescripcion: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
    textAlign: 'justify',
  },
  enlaceDrive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  enlaceTexto: {
    fontSize: 13,
    color: '#4285F4',
    fontWeight: '500',
  },
  fechasContenedor: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 12,
  },
  fechaItem: {
    flex: 1,
    gap: 2,
  },
  fechaLabel: {
    fontSize: 11,
    color: '#999',
    fontWeight: '500',
    textTransform: 'uppercase',
  },
  fechaValor: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1a1a2e',
  },
  fechaSeparador: {
    width: 1,
    backgroundColor: '#efefef',
  },
  seccionTitulo: {
    fontSize: 18,
    fontWeight: '500',
    color: '#1a1a2e',
  },
  semanasContenedor: {
    gap: 16,
  },
  semanaFila: {
    gap: 8,
  },
  semanaLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1a1a2e',
  },
  diasFila: {
    flexDirection: 'row',
    gap: 8,
  },
  diaContenedor: {
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  diaCuadrado: {
    width: '90%',
    aspectRatio: 1,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  diaCuadradoPasado: {
    backgroundColor: '#34A853',
    borderColor: '#34A853',
  },
  diaLabel: {
    fontSize: 11,
    color: '#999',
    fontWeight: '500',
  },
  vacio: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  vacioTexto: {
    fontSize: 16,
    color: '#999',
  },
});