export const PERMISOS_MODULOS = {
  administrador: [
    'formaciones',
    'estudiante',
    'operativa',
    'mantenimiento',
    'solicitudes',
    'proyectos',
    'social',
    'networking',
    'conocimiento'
  ],
  facilitador: ['formaciones', 'operativa', 'proyectos', 'social', 'networking','conocimiento'],
  ingenieria: ['mantenimiento', 'proyectos', 'estudiante', 'social', 'networking','conocimiento'],
  estudiante: ['estudiante', 'proyectos', 'social', 'networking','conocimiento'],
  externo: ['networking', 'proyectos', 'social','conocimiento'],
};

export const MODULOS = [
  {
    id: 1,
    key: 'formaciones',
    titulo: 'Planificación Médica',
    icono: 'pulse-outline',
    ruta: '/formaciones',
  },
  {
    id: 2,
    key: 'operativa',
    titulo: 'Planificación Técnica',
    icono: 'build-outline',
    ruta: '/operativaDiaria',
  },
  {
    id: 3,
    key: 'estudiante',
    titulo: 'Portal del Estudiante',
    icono: 'school-outline',
    ruta: 'portalEstudiante',
  },
  {
    id: 4,
    key: 'mantenimiento',
    titulo: 'Recursos y Mantenimiento',
    icono: 'settings-outline',
    ruta: '/mantenimiento',
  },
  {
    id: 5,
    key: 'solicitudes',
    titulo: 'Solicitudes',
    icono: 'notifications-outline',
    ruta: '/solicitudes',
  },
  {
    id: 6,
    key: 'proyectos',
    titulo: 'Proyectos I+D',
    icono: 'cube-outline',
    ruta: '/proyectos',
  },
  {
    id: 7,
    key: 'social',
    titulo: 'Red Social',
    icono: 'people-outline',
    ruta: '/social',
  },
  {
    id: 8,
    key: 'networking',
    titulo: 'Servicios',
    icono: 'globe-outline',
    ruta: '/networking',
  },
  {
    id: 9,
    key: 'conocimiento',
    titulo: 'Base de Conocimiento',
    icono: 'bulb-outline',
    ruta: '/conocimiento',
  },
];