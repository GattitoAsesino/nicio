'use client'

import { useEffect, useState, useCallback } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  GraduationCap,
  SlidersHorizontal,
  Clock,
  BookOpen,
  Loader2,
  X,
  CalendarDays,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface TutorUser {
  id: number
  name: string
  email: string
  role: string
}

interface TutorProfile {
  id: number
  bio: string | null
  materia: string
  precio_por_hora: number
  disponibilidad: string | null
  user: TutorUser
}

// ─── Constantes ───────────────────────────────────────────────────────────────

const MATERIAS = ['Matemáticas', 'Física', 'Química', 'Programación', 'Historia', 'Inglés', 'Biología']

const MATERIA_COLORS: Record<string, string> = {
  'Matemáticas':  'bg-teal-50 text-teal-700 ring-teal-100',
  'Física':       'bg-amber-50 text-amber-700 ring-amber-100',
  'Química':      'bg-purple-50 text-purple-700 ring-purple-100',
  'Programación': 'bg-blue-50 text-blue-700 ring-blue-100',
  'Historia':     'bg-orange-50 text-orange-700 ring-orange-100',
  'Inglés':       'bg-green-50 text-green-700 ring-green-100',
  'Biología':     'bg-pink-50 text-pink-700 ring-pink-100',
}

// ─── TutorCard ────────────────────────────────────────────────────────────────

function TutorCard({
  tutor,
  onBook,
}: {
  tutor: TutorProfile
  onBook: (t: TutorProfile) => void
}) {
  const colorClass = MATERIA_COLORS[tutor.materia] ?? 'bg-gray-50 text-gray-700 ring-gray-100'

  return (
    <article className="bg-white rounded-2xl border border-gray-100 hover:border-gray-200 hover:shadow-md transition-all p-6 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-teal-600 text-white flex items-center justify-center text-sm font-bold shrink-0 select-none">
            {tutor.user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-gray-900 leading-tight">{tutor.user.name}</p>
            <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full ring-1 mt-0.5 ${colorClass}`}>
              {tutor.materia}
            </span>
          </div>
        </div>
        <div className="text-right shrink-0">
          <p className="text-lg font-bold text-gray-900">${tutor.precio_por_hora.toLocaleString('es-MX')}</p>
          <p className="text-xs text-gray-400">/hora</p>
        </div>
      </div>

      {tutor.bio && (
        <p className="text-sm text-gray-500 leading-relaxed line-clamp-2">{tutor.bio}</p>
      )}

      {tutor.disponibilidad && (
        <div className="flex items-center gap-1.5 text-xs text-gray-400">
          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{tutor.disponibilidad}</span>
        </div>
      )}

      <button
        onClick={() => onBook(tutor)}
        className="mt-auto w-full text-sm font-medium text-teal-600 hover:text-white hover:bg-teal-600 border border-teal-200 hover:border-transparent rounded-xl py-2 transition-all"
      >
        Reservar clase
      </button>
    </article>
  )
}

// ─── Modal de reserva ─────────────────────────────────────────────────────────

function BookingModal({
  tutor,
  onClose,
}: {
  tutor: TutorProfile
  onClose: () => void
}) {
  const router = useRouter()
  const colorClass = MATERIA_COLORS[tutor.materia] ?? 'bg-gray-50 text-gray-700 ring-gray-100'

  const [fechaHora, setFechaHora] = useState('')
  const [notas, setNotas] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  // Mínimo: ahora + 1 hora (redondeado a los 30 min más próximos)
  const minDateTime = (() => {
    const d = new Date(Date.now() + 60 * 60 * 1000)
    d.setMinutes(d.getMinutes() < 30 ? 30 : 0, 0, 0)
    if (d.getMinutes() === 0) d.setHours(d.getHours() + 1)
    return d.toISOString().slice(0, 16)
  })()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!fechaHora) return

    const token = localStorage.getItem('tutormatch_token')
    if (!token) {
      router.push('/login')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const res = await fetch('http://127.0.0.1:8000/api/bookings/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          tutor_id: tutor.user.id,
          fecha_hora: new Date(fechaHora).toISOString(),
          notas: notas.trim() || null,
        }),
      })

      if (res.status === 401) {
        localStorage.removeItem('tutormatch_token')
        router.push('/login')
        return
      }

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        setError(body.detail ?? 'Error al crear la reserva.')
        return
      }

      setSuccess(true)
      setTimeout(() => {
        onClose()
        router.push('/dashboard')
      }, 1800)
    } catch {
      setError('No se pudo conectar con el servidor.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => !loading && onClose()}
        aria-hidden="true"
      />

      {/* Card */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md z-10 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-teal-600 text-white flex items-center justify-center text-sm font-bold select-none">
              {tutor.user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-gray-900 text-sm leading-tight">{tutor.user.name}</p>
              <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full ring-1 mt-0.5 ${colorClass}`}>
                {tutor.materia}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-lg hover:bg-gray-100 disabled:opacity-40"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <p className="text-base font-semibold text-gray-900 mb-0.5">Reservar clase</p>
            <p className="text-xs text-gray-400">
              ${tutor.precio_por_hora.toLocaleString('es-MX')} / hora · Confirma la fecha y hora
            </p>
          </div>

          {/* Fecha y hora */}
          <div>
            <label htmlFor="booking-date" className="block text-sm font-medium text-gray-700 mb-1.5">
              Fecha y hora <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              <input
                id="booking-date"
                type="datetime-local"
                required
                min={minDateTime}
                value={fechaHora}
                onChange={e => setFechaHora(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm outline-none transition-all
                  focus:ring-2 focus:ring-teal-400 focus:border-transparent hover:border-gray-300"
              />
            </div>
          </div>

          {/* Notas */}
          <div>
            <label htmlFor="booking-notas" className="block text-sm font-medium text-gray-700 mb-1.5">
              Notas adicionales <span className="text-gray-400 font-normal">(opcional)</span>
            </label>
            <textarea
              id="booking-notas"
              rows={3}
              value={notas}
              onChange={e => setNotas(e.target.value)}
              placeholder="Temas a repasar, nivel, preguntas específicas…"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm outline-none transition-all
                focus:ring-2 focus:ring-teal-400 focus:border-transparent hover:border-gray-300 resize-none"
            />
          </div>

          {/* Feedback */}
          {success && (
            <div className="flex items-center gap-2 bg-teal-50 border border-teal-200 text-teal-700 text-sm rounded-xl px-4 py-3">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              ¡Reserva enviada! Redirigiendo a tu dashboard…
            </div>
          )}
          {error && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          {/* Acciones */}
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 text-sm font-medium text-gray-600 hover:text-gray-900 border border-gray-200 hover:border-gray-300 rounded-xl py-2.5 transition-all disabled:opacity-40"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || success || !fechaHora}
              className="flex-1 flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700
                disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold
                rounded-xl py-2.5 transition-colors"
            >
              {loading ? (
                <><Loader2 className="w-4 h-4 animate-spin" />Enviando…</>
              ) : (
                'Confirmar reserva'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Página principal ─────────────────────────────────────────────────────────

export default function BuscarTutorPage() {
  const searchParams = useSearchParams()

  const [tutors, setTutors] = useState<TutorProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [materia, setMateria] = useState(searchParams.get('materia') ?? '')
  const [precioMax, setPrecioMax] = useState('')
  const [selectedTutor, setSelectedTutor] = useState<TutorProfile | null>(null)

  const fetchTutors = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      if (materia) params.set('materia', materia)
      if (precioMax) params.set('precio_maximo', precioMax)

      const res = await fetch(`http://127.0.0.1:8000/api/tutors/search?${params}`)
      if (!res.ok) throw new Error()
      setTutors(await res.json())
    } catch {
      setError('No se pudo cargar la lista de tutores.')
    } finally {
      setLoading(false)
    }
  }, [materia, precioMax])

  useEffect(() => { fetchTutors() }, [fetchTutors])

  return (
    <div className="min-h-screen bg-gray-50 font-sans antialiased">

      {/* Modal */}
      {selectedTutor && (
        <BookingModal tutor={selectedTutor} onClose={() => setSelectedTutor(null)} />
      )}

      {/* Navbar */}
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 group">
            <GraduationCap className="w-6 h-6 text-teal-600 group-hover:text-teal-700 transition-colors" />
            <span className="text-lg font-semibold tracking-tight text-gray-900">TutorMatch</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
              Mis tutorías
            </Link>
            <Link
              href="/ser-tutor"
              className="text-sm bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              Soy tutor
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight mb-1">Encuentra tu tutor</h1>
          <p className="text-gray-500">
            {loading
              ? 'Cargando tutores…'
              : `${tutors.length} tutor${tutors.length !== 1 ? 'es' : ''} disponible${tutors.length !== 1 ? 's' : ''}`}
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar filtros */}
          <aside className="w-full lg:w-64 shrink-0">
            <div className="bg-white rounded-2xl border border-gray-100 p-6 sticky top-24">
              <div className="flex items-center gap-2 mb-5">
                <SlidersHorizontal className="w-4 h-4 text-gray-500" />
                <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Filtros</h2>
              </div>

              <div className="mb-5">
                <label htmlFor="filter-materia" className="block text-sm font-medium text-gray-600 mb-2">Materia</label>
                <select
                  id="filter-materia"
                  value={materia}
                  onChange={e => setMateria(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent hover:border-gray-300 transition-all cursor-pointer"
                >
                  <option value="">Todas las materias</option>
                  {MATERIAS.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>

              <div className="mb-5">
                <label htmlFor="filter-precio" className="block text-sm font-medium text-gray-600 mb-2">Precio máximo / hora</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                  <input
                    id="filter-precio"
                    type="number"
                    min={0}
                    step={50}
                    placeholder="Sin límite"
                    value={precioMax}
                    onChange={e => setPrecioMax(e.target.value)}
                    className="w-full pl-7 pr-3 py-2 rounded-xl border border-gray-200 bg-white text-sm outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent hover:border-gray-300 transition-all"
                  />
                </div>
              </div>

              {(materia || precioMax) && (
                <button
                  onClick={() => { setMateria(''); setPrecioMax('') }}
                  className="w-full text-xs text-gray-400 hover:text-gray-600 transition-colors py-1"
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          </aside>

          {/* Grid */}
          <section className="flex-1 min-w-0">
            {loading && (
              <div className="flex flex-col items-center justify-center py-24 text-gray-400 gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-teal-500" />
                <p className="text-sm">Buscando tutores…</p>
              </div>
            )}
            {!loading && error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-2xl px-6 py-4">{error}</div>
            )}
            {!loading && !error && tutors.length === 0 && (
              <div className="flex flex-col items-center justify-center py-24 text-center text-gray-400 gap-4">
                <BookOpen className="w-10 h-10 text-gray-300" />
                <div>
                  <p className="font-medium text-gray-600 mb-1">No encontramos tutores</p>
                  <p className="text-sm">
                    Intenta con otros filtros o{' '}
                    <button className="text-teal-600 hover:underline" onClick={() => { setMateria(''); setPrecioMax('') }}>
                      limpia los filtros
                    </button>
                  </p>
                </div>
              </div>
            )}
            {!loading && !error && tutors.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {tutors.map(tutor => (
                  <TutorCard key={tutor.id} tutor={tutor} onBook={setSelectedTutor} />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
