'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { GraduationCap, Loader2, AlertCircle, Eye, EyeOff } from 'lucide-react'

// ─── Validación ───────────────────────────────────────────────────────────────

const schema = z.object({
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  email: z.string().email('Ingresa un correo válido'),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
  role: z.enum(['student', 'tutor'], { message: 'Selecciona un rol' }),
})

type FormData = z.infer<typeof schema>

// ─── Helpers ──────────────────────────────────────────────────────────────────

function extractErrorMessage(detail: unknown): string {
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail) && detail.length > 0) {
    const first = detail[0]
    if (typeof first === 'object' && first !== null && 'msg' in first) {
      return String((first as { msg: string }).msg).replace(/^Value error, /, '')
    }
  }
  return 'Error al crear la cuenta. Intenta de nuevo.'
}

// ─── Componente ───────────────────────────────────────────────────────────────

export default function RegisterPage() {
  const router = useRouter()
  const [serverError, setServerError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  async function onSubmit(data: FormData) {
    setServerError(null)
    try {
      const res = await fetch('http://127.0.0.1:8000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        setServerError(extractErrorMessage(body.detail))
        return
      }

      router.push('/login')
    } catch {
      setServerError('No se pudo conectar con el servidor. ¿Está corriendo el backend en el puerto 8000?')
    }
  }

  return (
    <main className="min-h-screen bg-amber-50 flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">

        <Link href="/" className="flex items-center justify-center gap-2 mb-8 group">
          <GraduationCap className="w-7 h-7 text-teal-600 group-hover:text-teal-700 transition-colors" />
          <span className="text-2xl font-bold tracking-tight text-gray-900">TutorMatch</span>
        </Link>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Crea tu cuenta</h1>
          <p className="text-sm text-gray-500 mb-6">
            ¿Ya tienes cuenta?{' '}
            <Link href="/login" className="text-teal-600 hover:underline font-medium">
              Inicia sesión
            </Link>
          </p>

          {serverError && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 mb-5">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>

            {/* Nombre */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1.5">
                Nombre completo
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                placeholder="Ana García"
                {...register('name')}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-all
                  focus:ring-2 focus:ring-teal-400 focus:border-transparent
                  ${errors.name ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white hover:border-gray-300'}`}
              />
              {errors.name && <p className="text-xs text-red-500 mt-1.5">{errors.name.message}</p>}
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
                Correo electrónico
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="ana@ejemplo.com"
                {...register('email')}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-all
                  focus:ring-2 focus:ring-teal-400 focus:border-transparent
                  ${errors.email ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white hover:border-gray-300'}`}
              />
              {errors.email && <p className="text-xs text-red-500 mt-1.5">{errors.email.message}</p>}
            </div>

            {/* Contraseña */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">
                Contraseña
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Mínimo 8 caracteres"
                  {...register('password')}
                  className={`w-full pl-4 pr-11 py-2.5 rounded-xl border text-sm outline-none transition-all
                    focus:ring-2 focus:ring-teal-400 focus:border-transparent
                    ${errors.password ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white hover:border-gray-300'}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password
                ? <p className="text-xs text-red-500 mt-1.5">{errors.password.message}</p>
                : <p className="text-xs text-gray-400 mt-1.5">Mínimo 8 caracteres</p>
              }
            </div>

            {/* Rol */}
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1.5">
                Soy…
              </label>
              <select
                id="role"
                {...register('role')}
                defaultValue=""
                className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-all cursor-pointer
                  focus:ring-2 focus:ring-teal-400 focus:border-transparent
                  ${errors.role ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white hover:border-gray-300'}`}
              >
                <option value="" disabled>Selecciona tu rol</option>
                <option value="student">Estudiante — busco tutor</option>
                <option value="tutor">Tutor — quiero dar clases</option>
              </select>
              {errors.role && <p className="text-xs text-red-500 mt-1.5">{errors.role.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700
                disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold
                text-sm px-6 py-3 rounded-xl transition-colors mt-2"
            >
              {isSubmitting ? (
                <><Loader2 className="w-4 h-4 animate-spin" />Creando cuenta…</>
              ) : (
                'Crear cuenta'
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          Al registrarte aceptas nuestros{' '}
          <Link href="/terminos" className="underline hover:text-gray-600">Términos</Link>
          {' '}y{' '}
          <Link href="/privacidad" className="underline hover:text-gray-600">Política de privacidad</Link>.
        </p>
      </div>
    </main>
  )
}
