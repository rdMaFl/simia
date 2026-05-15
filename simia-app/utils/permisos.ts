import { PERMISOS_MODULOS } from '@/constants/modulos';

// Comprobar que un usuario pueda acceder al módulo
export const puedeAccederModulo = (
  rol: keyof typeof PERMISOS_MODULOS,
  moduloKey: string
) => {
  return PERMISOS_MODULOS[rol]?.includes(moduloKey) ?? false;
};