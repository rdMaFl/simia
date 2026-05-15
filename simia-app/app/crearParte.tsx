import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { fetchAuth } from '@/utils/fetchAuth';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Header from '@/components/Header';
import DateTimePicker from '@react-native-community/datetimepicker';

const TIPOS = ['preventivo', 'predictivo', 'correctivo'];
const SUBTIPOS = ['postsesion', 'mensual', 'trimestral', 'N/A'];

export default function CrearParteScreen() {

  const { token, logout, usuario } = useAuth();
  const [simuladores, setSimuladores] = useState<any[]>([]);
  const [cargando, setCargando] = useState(false);

  const [idSimulador, setIdSimulador] = useState<number | null>(null);
  const [fecha, setFecha] = useState(new Date().toISOString().slice(0, 10));
  const [tipo, setTipo] = useState('preventivo');
  const [subtipo, setSubtipo] = useState('N/A');
  const [descripcion, setDescripcion] = useState('');
  const [costes, setCostes] = useState([
    { material: '', cantidad: '', coste: '' }
  ]);

  const [mostrarFecha, setMostrarFecha] = useState(false);
  const [fechaObj, setFechaObj] = useState(new Date());

  useEffect(() => {
    if (token) cargarSimuladores();
  }, [token]);

  const cargarSimuladores = async () => {
    try {
      const response = await fetchAuth(
        'http://172.16.0.108:3000/api/mantenimiento/simuladores',
        {},
        token,
        logout
      );
      if (!response) return;
      const data = await response.json();
      setSimuladores(data);
      if (data.length > 0) setIdSimulador(data[0].id);
    } catch (err) {
      console.error('Error cargando simuladores', err);
    }
  };

  const añadirFila = () => {
    if (costes.length < 5) {
      setCostes([...costes, { material: '', cantidad: '', coste: '' }]);
    }
  };

  const eliminarFila = (index: number) => {
    setCostes(costes.filter((_, i) => i !== index));
  };

  const actualizarCoste = (index: number, campo: string, valor: string) => {
    const nuevos = [...costes];
    nuevos[index] = { ...nuevos[index], [campo]: valor };
    setCostes(nuevos);
  };

  const calcularTotal = () => {
    return costes.reduce((acc, c) => {
      const cantidad = parseFloat(c.cantidad) || 0;
      const coste = parseFloat(c.coste) || 0;
      return acc + (cantidad * coste);
    }, 0).toFixed(2);
  };

  const enviarParte = async () => {
    if (!idSimulador) { Alert.alert('Error', 'Selecciona un simulador'); return; }
    if (!descripcion) { Alert.alert('Campos incompletos', 'Añade una descripción'); return; }

    setCargando(true);
    try {
      const costesLimpios = costes
        .filter(c => c.material && c.cantidad && c.coste)
        .map(c => ({ material: c.material, cantidad: parseFloat(c.cantidad), coste: parseFloat(c.coste) }));

      const response = await fetchAuth(
        'http://172.16.0.108:3000/api/partes',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id_simulador: idSimulador, fecha, tipo, subtipo, descripcion, costes: costesLimpios })
        },
        token,
        logout
      );
      if (!response) return;
      const data = await response.json();
      Alert.alert('Parte creado correctamente', 'El parte se ha guardado en Drive correctamente', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (err) {
      Alert.alert('Error', 'No se pudo crear el parte');
    } finally {
      setCargando(false);
    }
  };

  return (
    <View style={styles.contenedor}>
      <Header />
      <ScrollView contentContainerStyle={styles.lista}>

        <Text style={styles.titulo}>Crear nuevo parte de avería</Text>

        {/* Fecha */}
        <Text style={styles.label}>Fecha</Text>
        <TouchableOpacity
            style={styles.input}
            onPress={() => setMostrarFecha(true)}
            >
            <Text style={{ color: '#333', fontSize: 15 }}>{fecha}</Text>
            </TouchableOpacity>

            {mostrarFecha && (
            <DateTimePicker
                value={fechaObj}
                mode="date"
                display="spinner"
                onChange={(event, selectedDate) => {
                setMostrarFecha(false);
                if (selectedDate) {
                    setFechaObj(selectedDate);
                    setFecha(selectedDate.toISOString().slice(0, 10));
                }
                }}
            />
            )}

        {/* Simulador */}
        <Text style={styles.label}>Simulador</Text>
        <View style={styles.opcionesContenedor}>
          {simuladores.map((s: any) => (
            <TouchableOpacity
              key={s.id}
              style={[styles.opcion, idSimulador === s.id && styles.opcionActiva]}
              onPress={() => setIdSimulador(s.id)}
            >
              <Text style={[styles.opcionTexto, idSimulador === s.id && styles.opcionTextoActivo]}>{s.nombre}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tipo */}
        <Text style={styles.label}>Tipo de mantenimiento</Text>
        <View style={styles.opcionesContenedor}>
          {TIPOS.map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.opcion, tipo === t && styles.opcionActiva]}
              onPress={() => setTipo(t)}
            >
              <Text style={[styles.opcionTexto, tipo === t && styles.opcionTextoActivo]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Subtipo */}
        <Text style={styles.label}>Subtipo</Text>
        <View style={styles.opcionesContenedor}>
          {SUBTIPOS.map((s) => (
            <TouchableOpacity
              key={s}
              style={[styles.opcion, subtipo === s && styles.opcionActiva]}
              onPress={() => setSubtipo(s)}
            >
              <Text style={[styles.opcionTexto, subtipo === s && styles.opcionTextoActivo]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Descripción */}
        <Text style={styles.label}>Descripción</Text>
        <TextInput
          style={[styles.input, styles.inputMultiline]}
          value={descripcion}
          onChangeText={setDescripcion}
          placeholder="Describe las actividades realizadas..."
          placeholderTextColor="#999"
          multiline
          numberOfLines={4}
        />

        {/* Costes */}
        <Text style={styles.label}>Costes</Text>
        <View style={styles.tablaHeader}>
          <Text style={[styles.tablaCelda, { flex: 3 }]}>Material</Text>
          <Text style={[styles.tablaCelda, { flex: 1 }]}>Cant.</Text>
          <Text style={[styles.tablaCelda, { flex: 1 }]}>Coste</Text>
          <View style={{ width: 30 }} />
        </View>
        {costes.map((c, index) => (
          <View key={index} style={styles.tablaFila}>
            <TextInput
              style={[styles.tablaInput, { flex: 3 }]}
              value={c.material}
              onChangeText={(v) => actualizarCoste(index, 'material', v)}
              placeholder="Material"
              placeholderTextColor="#999"
            />
            <TextInput
              style={[styles.tablaInput, { flex: 1 }]}
              value={c.cantidad}
              onChangeText={(v) => actualizarCoste(index, 'cantidad', v)}
              placeholder="0"
              placeholderTextColor="#999"
              keyboardType="numeric"
            />
            <TextInput
              style={[styles.tablaInput, { flex: 1 }]}
              value={c.coste}
              onChangeText={(v) => actualizarCoste(index, 'coste', v)}
              placeholder="0"
              placeholderTextColor="#999"
              keyboardType="numeric"
            />
            <TouchableOpacity onPress={() => eliminarFila(index)}>
              <Ionicons name="trash-outline" size={18} color="#f44336" />
            </TouchableOpacity>
          </View>
        ))}

        {costes.length < 5 && (
          <TouchableOpacity style={styles.botonAñadir} onPress={añadirFila}>
            <Ionicons name="add-outline" size={18} color="#1a1a2e" />
            <Text style={styles.botonAñadirTexto}>Añadir fila</Text>
          </TouchableOpacity>
        )}

        <View style={styles.totalContenedor}>
          <Text style={styles.totalLabel}>Total:</Text>
          <Text style={styles.totalValor}>{calcularTotal()}€</Text>
        </View>

        {/* Botón enviar */}
        <TouchableOpacity
          style={styles.botonEnviar}
          onPress={enviarParte}
          disabled={cargando}
        >
          <Text style={styles.botonEnviarTexto}>
            {cargando ? 'Creando parte...' : 'Crear parte'}
          </Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#fff',
  },
  lista: {
    padding: 20,
    gap: 8,
  },
  titulo: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1a1a2e',
    marginBottom: 8,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a2e',
    marginTop: 12,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    color: '#333',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  inputMultiline: {
    height: 100,
    textAlignVertical: 'top',
  },
  opcionesContenedor: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  opcion: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
  },
  opcionActiva: {
    backgroundColor: '#1A73E8',
    borderColor: '#1A73E8',
  },
  opcionTexto: {
    fontSize: 13,
    color: '#666',
    textTransform: 'capitalize',
  },
  opcionTextoActivo: {
    color: '#fff',
  },
  tablaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
    paddingHorizontal: 4,
  },
  tablaCelda: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
  tablaFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tablaInput: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 10,
    fontSize: 13,
    color: '#333',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  botonAñadir: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
  },
  botonAñadirTexto: {
    fontSize: 14,
    color: '#1a1a2e',
    fontWeight: '500',
  },
  totalContenedor: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  totalValor: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1a1a2e',
  },
  botonEnviar: {
    backgroundColor: '#1A73E8',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 20,
  },
  botonEnviarTexto: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
});