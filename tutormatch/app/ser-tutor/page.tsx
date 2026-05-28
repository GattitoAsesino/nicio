'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { GraduationCap, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react'

// ─── Validación ───────────────────────────────────────────────────────────────

const MATERIAS = ['Matemáticas', 'Física', 'Química', 'Programación', 'Historia', 'Inglés', 'Biología'] as const

const schema = z.object({
  bio: z.string().max(500, 'Máximo 500 caracteres').optional(),
  materia: z.string().min(1, 'Selecciona una materia'),
  precio_por_hora: z
    .number()
    .positive('El precio debe ser mayor a 0')
    .max(2000, 'El precio máximo es $2,000/hr'),
  disponibilidad: z.string().max(200).optional(),
})

type FormData = z.infer<typeof schema>

// ─── Componente ───────────────────────────────────────────────────────────────

export default function SerTutorPage() {
  const router = useRouter()
  const [serverError, setServerError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  async function onSubmit(data: FormData) {
    setServerError(null)

    const token = localStorage.getItem('tutormatch_token')
    if (!token) {
      router.push('/login')
      return
    }

    try {
      const res = await fetch('http://127.0.0.1:8000/api/tutors/profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      })

      if (res.status === 401) {
        localStorage.removeItem('tutormatch_token')
        router.push('/login')
        return
      }

      if (res.status === 403) {
        setServerError('Tu cuenta no tiene el rol de tutor. Regístrate como tutor para continuar.')
        return
      }

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        setServerError(body.detail ?? 'Error al guardar el perfil. Intenta de nuevo.')
        return
      }

      setSuccess(true)
      setTimeout(() => router.push('/buscar-tutor'), 1800)
    } catch {
      setServerError('No se pudo conectar con el servidor.')
    }
  }

  return (
    <main className="min-h-screen bg-amber-50 flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg">

        {/* Logo */}
        <Link href="/" className="flex items-center justify-center gap-2 mb-8 group">
          <GraduationCap className="w-7 h-7 text-teal-600 group-hover:text-teal-700 transition-colors" />
          <span className="text-2xl font-bold tracking-tight text-gray-900">TutorMatch</span>
        </Link>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Crea tu perfil de tutor</h1>
          <p className="text-sm text-gray-500 mb-6">
            Cuéntale a los estudiantes quién eres y qué enseñas.
          </p>

          {/* Éxito */}
          {success && (
            <div className="flex items-center gap-2 bg-teal-50 border border-teal-200 text-teal-700 text-sm rounded-xl px-4 py-3 mb-5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>¡Perfil guardado! Redirigiendo…</span>
            </div>
          )}

          {/* Error del servidor */}
          {serverError && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 mb-5">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>

            {/* Materia */}
            <div>
              <label htmlFor="materia" className="block text-sm font-medium text-gray-700 mb-1.5">
                Materia que enseñas <span className="text-red-400">*</span>
              </label>
              <select
                id="materia"
                {...register('materia')}
                defaultValue=""
                className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-all cursor-pointer
                  focus:ring-2 focus:ring-teal-400 focus:border-transparent
                  ${errors.materia ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white hover:border-gray-300'}`}
              >
                <option value="" disabled>Selecciona una materia</option>
                {MATERIAS.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              {errors.materia && (
                <p className="text-xs text-red-500 mt-1.5">{errors.materia.message}</p>
              )}
            </div>

            {/* Precio */}
            <div>
              <label htmlFor="precio" className="block text-sm font-medium text-gray-700 mb-1.5">
                Tarifa por hora (MXN) <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
                  $
                </span>
                <input
                  id="precio"
                  type="number"
                  min={1}
                  step={10}
                  placeholder="150"
                  {...register('precio_por_hora', { valueAsNumber: true })}
                  className={`w-full pl-8 pr-4 py-2.5 rounded-xl border text-sm outline-none transition-all
                    focus:ring-2 focus:ring-teal-400 focus:border-transparent
                    ${errors.precio_por_hora ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white hover:border-gray-300'}`}
                />
              </div>
              {errors.precio_por_hora && (
                <p className="text-xs text-red-500 mt-1.5">{errors.precio_por_hora.message}</p>
              )}
            </div>

            {/* Disponibilidad */}
            <div>
              <label htmlFor="disponibilidad" className="block text-sm font-medium text-gray-700 mb-1.5">
                Disponibilidad
              </label>
              <input
                id="disponibilidad"
                type="text"
                placeholder="Ej: Lunes–Viernes 4pm–8pm, Sábados mañana"
                {...register('disponibilidad')}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white hover:border-gray-300 text-sm outline-none transition-all focus:ring-2 focus:ring-teal-400 focus:border-transparent"
              />
            </div>

            {/* Bio */}
            <div>
              <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-1.5">
                Biografía
              </label>
              <textarea
                id="bio"
                rows={4}
                placeholder="Cuéntanos sobre tu experiencia, metodología y por qué te apasiona enseñar…"
                {...register('bio')}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-all resize-none
                  focus:ring-2 focus:ring-teal-400 focus:border-transparent
                  ${errors.bio ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white hover:border-gray-300'}`}
              />
              {errors.bio && (
                <p className="text-xs text-red-500 mt-1.5">{errors.bio.message}</p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting || success}
              className="w-full flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700
                disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold
                text-sm px-6 py-3 rounded-xl transition-colors mt-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Guardando perfil…
                </>
              ) : (
                'Publicar mi perfil'
              )}
            </button>
          </form>
        </div>

      </div>
    </main>
  )
}
