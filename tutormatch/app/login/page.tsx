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
  email: z.string().email('Ingresa un correo válido'),
  password: z.string().min(1, 'Ingresa tu contraseña'),
})

type FormData = z.infer<typeof schema>

// ─── Componente ───────────────────────────────────────────────────────────────

export default function LoginPage() {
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
      const res = await fetch('http://127.0.0.1:8000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        // 401 siempre es credenciales incorrectas
        setServerError(
          typeof body.detail === 'string'
            ? body.detail
            : 'Correo o contraseña incorrectos.'
        )
        return
      }

      const { access_token } = await res.json()
      localStorage.setItem('tutormatch_token', access_token)
      router.push('/')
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
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Bienvenido de nuevo</h1>
          <p className="text-sm text-gray-500 mb-6">
            ¿No tienes cuenta?{' '}
            <Link href="/register" className="text-teal-600 hover:underline font-medium">
              Regístrate gratis
            </Link>
          </p>

          {serverError && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 mb-5">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>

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
                  autoComplete="current-password"
                  placeholder="Tu contraseña"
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
              {errors.password && <p className="text-xs text-red-500 mt-1.5">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700
                disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold
                text-sm px-6 py-3 rounded-xl transition-colors mt-2"
            >
              {isSubmitting ? (
                <><Loader2 className="w-4 h-4 animate-spin" />Entrando…</>
              ) : (
                'Iniciar sesión'
              )}
            </button>
          </form>
        </div>

      </div>
    </main>
  )
}
