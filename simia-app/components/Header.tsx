import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { router } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface HeaderProps {
  titulo?: string;
  showBack?: boolean;
  onBack?: () => void;
  isRoot?: boolean;
}

export default function Header({ titulo = 'SimIA Suit', showBack = true, onBack, isRoot = false }: HeaderProps) {

  const { usuario, logout } = useAuth();

  const handleBack = async () => {
    if (isRoot) {
      await logout();
      router.replace('/login');
    } else {
      router.back();
    }
  };

  return (
    <View style={styles.header}>
      {showBack ? (
        <TouchableOpacity onPress={onBack ?? handleBack}>
          <MaterialIcons name="arrow-back-ios" size={25} color="#1a1a2e" />
        </TouchableOpacity>
      ) : (
        <View style={{ width: 25 }} />
      )}

      <View style={styles.derecha}>
        <Text style={styles.headerTitulo}>SimIA Suit</Text>
        <TouchableOpacity onPress={() => router.navigate('/perfil' as any)}>
          <View style={styles.avatarContenedor}>
            <Text style={styles.avatarTexto}>
              {usuario?.nombre?.charAt(0).toUpperCase()}
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 10,
    gap: 12,
    backgroundColor: '#fff',
  },
  headerTitulo: {
    fontSize: 18,
    color: '#1a1a2e',
    fontWeight: 'bold'
  },
  avatarContenedor: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1a1a2e',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarTexto: {
    color: '#fff',
    fontSize: 16,
  },
  derecha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
});