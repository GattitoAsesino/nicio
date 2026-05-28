/**
 * lib/types/user.ts
 * Definiciones TypeScript para usuarios, roles y autenticación
 * Este es el corazón tipado de toda la aplicación TutorMatch
 */

export type UserRole = 'padre' | 'tutor' | 'admin'

/**
 * Usuario base — todos los usuarios comparten estos campos
 */
export interface BaseUser {
  id: string
  email: string
  nombre: string
  apellido: string
  telefono: string
  foto_url?: string
  ciudad: string
  estado: string
  verificado: boolean
  fecha_registro: Date
  ultima_sesion: Date
  activo: boolean
}

/**
 * ALUMNO / PADRE DE FAMILIA
 * Quién busca tutores para sus hijos
 */
export interface Alumno extends BaseUser {
  rol: 'padre'
  estudiantes: Estudiante[]
  historial_pagos: Pago[]
  resenas_dadas: Resena[]
  tutores_favoritos: string[] // IDs de tutores guardados
  promedio_calificacion_tutores: number // De 1-5
}

export interface Estudiante {
  id: string
  nombre: string
  grado: GradoEscolar
  edad: number
  materias_en_problemas: Materia[]
  objetivos_aprendizaje?: string
}

export type GradoEscolar =
  | 'primaria_1'
  | 'primaria_2'
  | 'primaria_3'
  | 'primaria_4'
  | 'primaria_5'
  | 'primaria_6'
  | 'secundaria_1'
  | 'secundaria_2'
  | 'secundaria_3'
  | 'preparatoria_1'
  | 'preparatoria_2'
  | 'preparatoria_3'

/**
 * TUTOR UNIVERSITARIO
 * Quien enseña y genera ingresos
 */
export interface Tutor extends BaseUser {
  rol: 'tutor'
  universidadEstudiante?: string
  carrera?: string
  materiasEspecialidades: Materia[]
  modalidades: Modalidad[]
  precioHora: number // En MXN
  biografia?: string
  disponibilidad: DisponibilidadTutor
  calificacion_promedio: number // De 1-5
  total_resenas: number
  total_estudiantes_tutelados: number
  ingresos_totales: number
  cuenta_bancaria?: CuentaBancaria
  documento_identidad_verificado: boolean
  antecedentes_penales_verificado: boolean
}

export type Materia = 'matematicas' | 'fisica' | 'quimica' | 'programacion'

export type Modalidad = 'presencial' | 'en_linea' | 'hibrida'

export interface DisponibilidadTutor {
  lunes?: string[] // ['09:00-11:00', '14:00-16:00']
  martes?: string[]
  miercoles?: string[]
  jueves?: string[]
  viernes?: string[]
  sabado?: string[]
  domingo?: string[]
}

export interface CuentaBancaria {
  banco: string
  numero_cuenta: string
  titular: string
  clabe?: string
}

/**
 * ADMIN
 * Gestiona la plataforma, resuelve disputas, aprueba tutores
 */
export interface Admin extends BaseUser {
  rol: 'admin'
  permisos: Permiso[]
  fecha_ultimo_acceso_panel: Date
}

export type Permiso =
  | 'gestionar_tutores'
  | 'gestionar_usuarios'
  | 'ver_reportes'
  | 'resolver_disputas'
  | 'gestionar_pagos'

/**
 * SESIÓN DE TUTORÍA
 * Representa una clase entre tutor y alumno
 */
export interface Sesion {
  id: string
  tutor_id: string
  alumno_id: string
  estudiante_id: string
  materia: Materia
  fecha_inicio: Date
  duracion_minutos: number
  modalidad: Modalidad
  ubicacion?: {
    latitud: number
    longitud: number
    direccion: string
    punto_referencia?: string
  }
  enlace_zoom?: string
  estado: EstadoSesion
  precio_total: number
  calificacion_alumno?: number
  calificacion_tutor?: number
  resena_alumno?: string
  resena_tutor?: string
  pagado: boolean
  fecha_pago?: Date
  razon_cancelacion?: string
}

export type EstadoSesion =
  | 'agendada'
  | 'en_progreso'
  | 'completada'
  | 'cancelada_por_tutor'
  | 'cancelada_por_alumno'
  | 'no_presentada'

/**
 * RESEÑA / CALIFICACIÓN
 */
export interface Resena {
  id: string
  sesion_id: string
  autor_id: string // Tutor o Alumno
  destinatario_id: string
  calificacion: number // 1-5 estrellas
  comentario: string
  aspectos_positivos?: string[]
  aspectos_mejorar?: string[]
  fecha_creacion: Date
}

/**
 * PAGO
 */
export interface Pago {
  id: string
  sesion_id: string
  alumno_id: string
  tutor_id: string
  monto: number
  moneda: 'MXN'
  metodo_pago: MetodoPago
  estado: EstadoPago
  fecha_transaccion: Date
  fecha_pago: Date
  comision_plataforma: number // Porcentaje que se queda TutorMatch
  monto_tutor: number // Lo que recibe el tutor
  referencia_pago?: string
  nota?: string
}

export type MetodoPago = 'tarjeta_credito' | 'tarjeta_debito' | 'transferencia' | 'paypal'

export type EstadoPago = 'pendiente' | 'procesando' | 'completado' | 'fallido' | 'reembolsado'

/**
 * DATOS DE REGISTRO
 * Estructura para el formulario de registro (tanto padres como tutores)
 */
export interface RegisterData {
  email: string
  password: string
  nombre: string
  apellido: string
  telefono: string
  ciudad: string
  estado: string
  rol: 'padre' | 'tutor'
  // Solo para tutores
  materiasEspecialidades?: Materia[]
  precioHora?: number
  universidad?: string
}

/**
 * FILTROS DE BÚSQUEDA
 * Para cuando el alumno busca tutor
 */
export interface FiltrosBusquedaTutor {
  materia?: Materia
  ciudad?: string
  precioMaximo?: number
  precioMinimo?: number
  modalidad?: Modalidad
  disponibilidad?: DisponibilidadBusqueda
  calificacionMinima?: number
  ordenarPor?: 'precio_asc' | 'precio_desc' | 'calificacion' | 'relevancia'
}

export interface DisponibilidadBusqueda {
  dia: string // 'lunes', 'martes', etc
  hora_inicio: string // '09:00'
  hora_fin: string // '17:00'
}

/**
 * RESPUESTA DE API
 */
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

/**
 * TOKEN DE AUTENTICACIÓN
 */
export interface AuthToken {
  access_token: string
  refresh_token: string
  user: BaseUser & { rol: UserRole }
  expires_in: number
}

/**
 * CREDENCIALES DE LOGIN
 */
export interface LoginCredentials {
  email: string
  password: string
}

/**
 * DATOS DE REGISTRO
 */
export interface RegisterData {
  email: string
  password: string
  nombre: string
  apellido: string
  telefono: string
  ciudad: string
  estado: string
  rol: 'padre' | 'tutor'
  // Campos específicos para tutores
  materiasEspecialidades?: Materia[]
  precioHora?: number
  universidad?: string
  carrera?: string
  // Campos específicos para alumnos
  estudiantes?: Estudiante[]
}

/**
 * NOTIFICACIÓN
 */
export interface Notificacion {
  id: string
  usuario_id: string
  tipo: TipoNotificacion
  titulo: string
  mensaje: string
  datos?: Record<string, unknown>
  leida: boolean
  fecha_creacion: Date
  fecha_lectura?: Date
}

export type TipoNotificacion =
  | 'nueva_sesion'
  | 'sesion_confirmada'
  | 'sesion_cancelada'
  | 'pago_completado'
  | 'resena_recibida'
  | 'mensaje_nuevo'
  | 'sesion_pronta'
  | 'tutor_verificado'
