import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState } from 'react';

type RolUsuario =
  | 'administrador'
  | 'facilitador'
  | 'ingenieria'
  | 'estudiante'
  | 'externo';

type Usuario = {
  id: number;
  nombre?: string;
  apellidos?: string;
  email: string;
  rol: RolUsuario;
};

// Estados principales
type AuthContextType = {
  usuario: Usuario | null;
  token: string | null;
  cargando: boolean;
  login: (token: string, usuario: Usuario) => Promise<void>;
  logout: () => Promise<void>;
  actualizarUsuario: (usuario: Usuario) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);

  // Cargar la sesión al abrir la app
  useEffect(() => {
    const cargarSesion = async () => {
      try {
        // Se busca si había sesión guardada
        const tokenGuardado = await AsyncStorage.getItem('token');
        const usuarioGuardado = await AsyncStorage.getItem('usuario');

        console.log("USUARIO GUARDADO: ", usuarioGuardado);
        console.log("TOKEN GUARDADO: ", tokenGuardado);

        if (tokenGuardado && usuarioGuardado) {
          setToken(tokenGuardado);
          setUsuario(JSON.parse(usuarioGuardado));
        }
      } catch (error) {
        console.log('Error cargando sesión:', error);
      } finally {
        setCargando(false);
      }
    };

    cargarSesion();
  }, []);

  const login = async (nuevoToken: string, nuevoUsuario: Usuario) => {
    await AsyncStorage.setItem('token', nuevoToken);
    await AsyncStorage.setItem('usuario', JSON.stringify(nuevoUsuario));

    setToken(nuevoToken);
    setUsuario(nuevoUsuario);
  };

  const actualizarUsuario = async (nuevoUsuario: Usuario) => {
    await AsyncStorage.setItem('usuario', JSON.stringify(nuevoUsuario));
    setUsuario(nuevoUsuario);
  };

  const logout = async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('usuario');

    setToken(null);
    setUsuario(null);
  };

  return (
    // Hace que todo esté disponible en toda la app
    // Cargando sirve para evitar que la app renderice antes de saber si hay sesión
    <AuthContext.Provider value={{ usuario, token, cargando, login, logout, actualizarUsuario }}>
      {children}
    </AuthContext.Provider>
  );
}

// HOOK para gestionar estados
export function useAuth() {
  const contexto = useContext(AuthContext);

  if (!contexto) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }

  return contexto;
}