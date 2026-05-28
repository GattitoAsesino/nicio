'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  GraduationCap,
  CalendarDays,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  BookOpen,
  Search,
  User,
  AlertCircle,
  ChevronRight,
} from 'lucide-react'

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface UserInfo {
  id: number
  name: string
  email: string
  role: 'student' | 'tutor'
}

interface BookingUser {
  id: number
  name: string
  email: string
  role: string
}

interface Booking {
  id: number
  student_id: number
  tutor_id: number
  fecha_hora: string
  estado: 'pendiente' | 'aceptada' | 'cancelada'
  notas: string | null
  student: BookingUser
  tutor: BookingUser
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('es-MX', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function isUpcoming(iso: string): boolean {
  return new Date(iso) > new Date()
}

// ─── Badges ───────────────────────────────────────────────────────────────────

const STATUS_CFG = {
  pendiente: { label: 'Pendiente', cls: 'bg-amber-50 text-amber-700 ring-amber-200' },
  aceptada:  { label: 'Aceptada',  cls: 'bg-teal-50 text-teal-700 ring-teal-200' },
  cancelada: { label: 'Cancelada', cls: 'bg-gray-100 text-gray-500 ring-gray-200' },
} as const

function StatusBadge({ estado }: { estado: keyof typeof STATUS_CFG }) {
  const { label, cls } = STATUS_CFG[estado]
  return (
    <span className={`inline-flex items-center text-xs font-medium px-2.5 py-1 rounded-full ring-1 ${cls}`}>
      {label}
    </span>
  )
}

// ─── Fila de booking ──────────────────────────────────────────────────────────

function BookingRow({
  booking,
  role,
  onStatusChange,
  updatingId,
}: {
  booking: Booking
  role: 'student' | 'tutor'
  onStatusChange: (id: number, estado: Booking['estado']) => Promise<void>
  updatingId: number | null
}) {
  const isUpdating = updatingId === booking.id
  const otherParty = role === 'student' ? booking.tutor : booking.student
  const upcoming = isUpcoming(booking.fecha_hora)
  const canAct = booking.estado !== 'cancelada'

  return (
    <tr className={`border-b border-gray-50 transition-colors ${booking.estado === 'cancelada' ? 'opacity-50' : 'hover:bg-gray-50/50'}`}>
      {/* Fecha */}
      <td className="py-4 px-4">
        <div className="flex items-start gap-2.5">
          <CalendarDays className={`w-4 h-4 mt-0.5 shrink-0 ${upcoming && booking.estado !== 'cancelada' ? 'text-teal-500' : 'text-gray-300'}`} />
          <div>
            <p className="text-sm font-medium text-gray-900">{formatDateTime(booking.fecha_hora)}</p>
            {upcoming && booking.estado !== 'cancelada' && (
              <p className="text-xs text-teal-600 mt-0.5">Próxima</p>
            )}
          </div>
        </div>
      </td>

      {/* Persona */}
      <td className="py-4 px-4">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-teal-600 text-white flex items-center justify-center text-xs font-bold shrink-0 select-none">
            {otherParty.name.charAt(0).toUpperCase()}
          </div>
          <span className="text-sm text-gray-700">{otherParty.name}</span>
        </div>
      </td>

      {/* Estado */}
      <td className="py-4 px-4">
        <StatusBadge estado={booking.estado} />
      </td>

      {/* Notas */}
      <td className="py-4 px-4 hidden lg:table-cell">
        <p className="text-xs text-gray-400 truncate max-w-[180px]">
          {booking.notas ?? '—'}
        </p>
      </td>

      {/* Acciones */}
      <td className="py-4 px-4">
        {isUpdating ? (
          <Loader2 className="w-4 h-4 animate-spin text-teal-500" />
        ) : (
          <div className="flex items-center gap-2">
            {/* Tutor: puede aceptar si está pendiente */}
            {role === 'tutor' && booking.estado === 'pendiente' && (
              <button
                onClick={() => onStatusChange(booking.id, 'aceptada')}
                className="inline-flex items-center gap-1 text-xs font-medium text-teal-600 hover:text-white bg-teal-50 hover:bg-teal-600 border border-teal-200 hover:border-teal-600 px-2.5 py-1.5 rounded-lg transition-all"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Aceptar
              </button>
            )}

            {/* Ambos: pueden cancelar si no está ya cancelada */}
            {canAct && (
              <button
                onClick={() => onStatusChange(booking.id, 'cancelada')}
                className="inline-flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-white bg-gray-50 hover:bg-red-500 border border-gray-200 hover:border-red-500 px-2.5 py-1.5 rounded-lg transition-all"
              >
                <XCircle className="w-3.5 h-3.5" />
                Cancelar
              </button>
            )}

            {!canAct && <span className="text-xs text-gray-300">—</span>}
          </div>
        )}
      </td>
    </tr>
  )
}

// ─── Página principal ─────────────────────────────────────────────────────────

export default function DashboardPage() {
  const router = useRouter()

  const [user, setUser] = useState<UserInfo | null>(null)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loadingPage, setLoadingPage] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<number | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const token = typeof window !== 'undefined' ? localStorage.getItem('tutormatch_token') : null

  const fetchData = useCallback(async () => {
    if (!token) {
      router.push('/login')
      return
    }
    setLoadingPage(true)
    setError(null)
    try {
      const headers = { Authorization: `Bearer ${token}` }
      const [meRes, bookRes] = await Promise.all([
        fetch('http://127.0.0.1:8000/api/auth/me', { headers }),
        fetch('http://127.0.0.1:8000/api/bookings/my-tutorias', { headers }),
      ])

      if (meRes.status === 401 || bookRes.status === 401) {
        localStorage.removeItem('tutormatch_token')
        router.push('/login')
        return
      }
      if (!meRes.ok || !bookRes.ok) throw new Error()

      const [meData, bookData] = await Promise.all([meRes.json(), bookRes.json()])
      setUser(meData)
      setBookings(bookData)
    } catch {
      setError('No se pudo cargar el dashboard. Verifica tu conexión.')
    } finally {
      setLoadingPage(false)
    }
  }, [token, router])

  useEffect(() => { fetchData() }, [fetchData])

  async function handleStatusChange(bookingId: number, estado: Booking['estado']) {
    if (!token) return
    setUpdatingId(bookingId)
    setActionError(null)
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/bookings/${bookingId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ estado }),
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        setActionError(body.detail ?? 'Error al actualizar la reserva.')
        return
      }

      const updated: Booking = await res.json()
      setBookings(prev => prev.map(b => b.id === bookingId ? updated : b))
    } catch {
      setActionError('No se pudo actualizar la reserva.')
    } finally {
      setUpdatingId(null)
    }
  }

  // ── Stats ──────────────────────────────────────────────────────────────────
  const pendingCount  = bookings.filter(b => b.estado === 'pendiente').length
  const upcomingCount = bookings.filter(b => b.estado === 'aceptada' && isUpcoming(b.fecha_hora)).length
  const totalCount    = bookings.length

  // ── Loading ────────────────────────────────────────────────────────────────
  if (loadingPage) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-teal-500" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchData}
            className="text-sm text-teal-600 hover:underline"
          >
            Reintentar
          </button>
        </div>
      </div>
    )
  }

  const role = user?.role ?? 'student'

  return (
    <div className="min-h-screen bg-gray-50 font-sans antialiased">

      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 group">
            <GraduationCap className="w-6 h-6 text-teal-600 group-hover:text-teal-700 transition-colors" />
            <span className="text-lg font-semibold tracking-tight text-gray-900">TutorMatch</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/buscar-tutor"
              className="text-sm text-gray-500 hover:text-gray-900 transition-colors hidden sm:inline"
            >
              Buscar tutores
            </Link>
            <button
              onClick={() => {
                localStorage.removeItem('tutormatch_token')
                router.push('/')
              }}
              className="text-sm text-gray-400 hover:text-red-500 transition-colors"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">

        {/* ── Bienvenida ──────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-teal-600 text-white flex items-center justify-center text-lg font-bold select-none">
              {user?.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                Hola, {user?.name.split(' ')[0]}
              </h1>
              <span className={`inline-block text-xs font-medium px-2.5 py-0.5 rounded-full ring-1 mt-0.5 ${
                role === 'tutor'
                  ? 'bg-amber-50 text-amber-700 ring-amber-200'
                  : 'bg-teal-50 text-teal-700 ring-teal-200'
              }`}>
                {role === 'tutor' ? 'Tutor' : 'Estudiante'}
              </span>
            </div>
          </div>

          {/* CTA contextual */}
          {role === 'student' ? (
            <Link
              href="/buscar-tutor"
              className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
            >
              <Search className="w-4 h-4" />
              Nueva reserva
              <ChevronRight className="w-4 h-4" />
            </Link>
          ) : (
            <Link
              href="/ser-tutor"
              className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
            >
              <User className="w-4 h-4" />
              Editar perfil
              <ChevronRight className="w-4 h-4" />
            </Link>
          )}
        </div>

        {/* ── Stats ───────────────────────────────────────────────── */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total tutorías', value: totalCount, icon: BookOpen, color: 'text-gray-600' },
            { label: 'Pendientes',     value: pendingCount,  icon: Clock, color: 'text-amber-500' },
            { label: 'Próximas',       value: upcomingCount, icon: CalendarDays, color: 'text-teal-500' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="bg-white rounded-2xl border border-gray-100 p-5">
              <Icon className={`w-5 h-5 mb-3 ${color}`} />
              <p className="text-2xl font-bold text-gray-900">{value}</p>
              <p className="text-xs text-gray-400 mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* ── Tabla de tutorías ────────────────────────────────────── */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h2 className="text-base font-semibold text-gray-900">Mis tutorías</h2>
            {role === 'tutor' && pendingCount > 0 && (
              <span className="text-xs bg-amber-100 text-amber-700 font-medium px-2.5 py-1 rounded-full">
                {pendingCount} solicitud{pendingCount !== 1 ? 'es' : ''} pendiente{pendingCount !== 1 ? 's' : ''}
              </span>
            )}
          </div>

          {/* Error de acción */}
          {actionError && (
            <div className="mx-6 mt-4 flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              {actionError}
            </div>
          )}

          {bookings.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center text-gray-400 gap-3">
              <BookOpen className="w-10 h-10 text-gray-200" />
              <div>
                <p className="text-sm font-medium text-gray-500">No tienes tutorías todavía</p>
                {role === 'student' && (
                  <Link href="/buscar-tutor" className="text-xs text-teal-600 hover:underline mt-1 inline-block">
                    Busca un tutor y reserva tu primera clase
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Fecha y hora</th>
                    <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      {role === 'student' ? 'Tutor' : 'Estudiante'}
                    </th>
                    <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Estado</th>
                    <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden lg:table-cell">Notas</th>
                    <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map(booking => (
                    <BookingRow
                      key={booking.id}
                      booking={booking}
                      role={role}
                      onStatusChange={handleStatusChange}
                      updatingId={updatingId}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
