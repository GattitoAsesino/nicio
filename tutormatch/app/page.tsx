import type { Metadata } from 'next'
import Link from 'next/link'
import {
  BookOpen,
  Star,
  Search,
  Code2,
  FlaskConical,
  Atom,
  Calculator,
  CheckCircle,
  ArrowRight,
  GraduationCap,
  MapPin,
  Shield,
  Clock,
  DollarSign,
} from 'lucide-react'

// ─── SEO Metadata ─────────────────────────────────────────────────────────────
// Optimizado para búsquedas como "tutor de matemáticas en [ciudad]"
export const metadata: Metadata = {
  title: 'TutorMatch — Tutores universitarios para tu hijo | Matemáticas, Física, Química',
  description:
    'Conectamos a estudiantes de primaria, secundaria y preparatoria con tutores universitarios certificados. Clases presenciales y en línea desde $120/hora. Verificados, seguros y alineados con la SEP.',
  keywords: [
    'tutor de matemáticas',
    'clases de física',
    'regularización escolar',
    'tutor en línea México',
    'clases de química preparatoria',
    'tutor universitario',
  ],
  openGraph: {
    title: 'TutorMatch — Tutores universitarios para tu hijo',
    description: 'Tutores verificados desde $120/hora. Matemáticas, Física, Química y Programación.',
    type: 'website',
  },
}

// ─── Data ──────────────────────────────────────────────────────────────────────

const SUBJECTS = [
  {
    icon: Calculator,
    label: 'Matemáticas',
    desc: 'Álgebra, cálculo diferencial e integral, geometría analítica y estadística.',
    color: 'bg-teal-50 text-teal-700 ring-teal-100',
    slug: 'matematicas',
  },
  {
    icon: Atom,
    label: 'Física',
    desc: 'Mecánica clásica, termodinámica, electricidad, magnetismo y óptica.',
    color: 'bg-amber-50 text-amber-700 ring-amber-100',
    slug: 'fisica',
  },
  {
    icon: FlaskConical,
    label: 'Química',
    desc: 'Química orgánica, inorgánica, estequiometría y laboratorio.',
    color: 'bg-purple-50 text-purple-700 ring-purple-100',
    slug: 'quimica',
  },
  {
    icon: Code2,
    label: 'Programación',
    desc: 'Python, JavaScript, pensamiento computacional y algoritmos.',
    color: 'bg-blue-50 text-blue-700 ring-blue-100',
    slug: 'programacion',
  },
] as const

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Busca tu tutor',
    desc: 'Filtra por materia, ciudad, precio y modalidad (presencial o en línea). Revisa perfiles, reseñas y calificaciones.',
    icon: Search,
  },
  {
    step: '02',
    title: 'Agenda la sesión',
    desc: 'Elige horario, duración y un punto de encuentro verificado y seguro. Confirmación inmediata por WhatsApp.',
    icon: Clock,
  },
  {
    step: '03',
    title: 'Aprende y califica',
    desc: 'Paga de forma segura al finalizar la sesión y deja una reseña para ayudar a otros padres de familia.',
    icon: Star,
  },
] as const

const TUTOR_PERKS = [
  { icon: DollarSign, label: 'Tú pones los precios', desc: 'Fija tu tarifa por hora de acuerdo a tu experiencia.' },
  { icon: Clock, label: 'Horario 100% flexible', desc: 'Trabaja cuando quieras, sin compromisos fijos.' },
  { icon: Shield, label: 'Pago seguro y puntual', desc: 'Recibe tu pago directamente en tu cuenta bancaria.' },
  { icon: MapPin, label: 'Tú eliges dónde', desc: 'Presencial en un punto seguro o por videollamada.' },
] as const

const STATS = [
  { value: '2,400+', label: 'Tutores activos' },
  { value: '$120–$250', label: 'Precio por hora (MXN)' },
  { value: '4.9 ★', label: 'Calificación promedio' },
  { value: '15 min', label: 'Para encontrar tutor' },
] as const

// ─── Component ────────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-white font-sans antialiased">

      {/* ── NAVBAR ───────────────────────────────────────────────── */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <GraduationCap className="w-6 h-6 text-teal-600 group-hover:text-teal-700 transition-colors" />
            <span className="text-lg font-semibold tracking-tight text-gray-900">TutorMatch</span>
          </Link>

          {/* Nav links — ocultas en móvil */}
          <div className="hidden sm:flex items-center gap-6 text-sm text-gray-500">
            <Link href="#como-funciona" className="hover:text-gray-900 transition-colors">
              ¿Cómo funciona?
            </Link>
            <Link href="#materias" className="hover:text-gray-900 transition-colors">
              Materias
            </Link>
            <Link href="#tutores" className="hover:text-gray-900 transition-colors">
              Para tutores
            </Link>
          </div>

          {/* Auth buttons */}
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="hidden sm:inline-flex text-sm text-gray-600 hover:text-gray-900 px-3 py-1.5 transition-colors"
            >
              Iniciar sesión
            </Link>
            <Link
              href="/register"
              className="text-sm bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              Registrarse
            </Link>
          </div>
        </div>
      </nav>

      {/* ── HERO ─────────────────────────────────────────────────── */}
      <section className="relative bg-amber-50 overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-28 lg:py-32">
          <div className="max-w-2xl relative z-10">

            {/* Badge */}
            <span className="inline-block text-xs font-semibold text-amber-800 bg-amber-100 px-3 py-1.5 rounded-full mb-6 tracking-wide uppercase ring-1 ring-amber-200">
              Regularización escolar accesible en México
            </span>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight tracking-tight mb-6">
              Aprende más,{' '}
              <span className="text-teal-600">paga menos.</span>
            </h1>

            <p className="text-lg text-gray-600 mb-8 leading-relaxed max-w-xl">
              Conectamos a estudiantes de primaria, secundaria y preparatoria con tutores
              universitarios en matemáticas, física, química y programación —
              desde{' '}
              <strong className="text-gray-900 font-semibold">$120 MXN/hora</strong>.
            </p>

            {/* ─ CTAs principales ─ */}
            <div className="flex flex-col sm:flex-row gap-3 mb-8">
              <Link
                href="/buscar-tutor"
                className="inline-flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 active:scale-[0.98] text-white text-base font-semibold px-6 py-3.5 rounded-xl transition-all shadow-sm shadow-teal-200"
              >
                <Search className="w-5 h-5" aria-hidden="true" />
                Encontrar un Tutor
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              <Link
                href="/ser-tutor"
                className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 active:scale-[0.98] text-white text-base font-semibold px-6 py-3.5 rounded-xl transition-all shadow-sm shadow-amber-200"
              >
                <Star className="w-5 h-5" aria-hidden="true" />
                Quiero ser Tutor
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            {/* Trust signals */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
              <span className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-teal-500" aria-hidden="true" />
                Tutores verificados
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-teal-500" aria-hidden="true" />
                Pago seguro
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-teal-500" aria-hidden="true" />
                Alineado con la SEP
              </span>
            </div>
          </div>
        </div>

        {/* Decorative blobs — puramente visual */}
        <div
          className="absolute -right-20 -top-20 w-96 h-96 bg-amber-200/40 rounded-full blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute right-40 bottom-10 w-64 h-64 bg-teal-200/30 rounded-full blur-2xl pointer-events-none"
          aria-hidden="true"
        />
      </section>

      {/* ── STATS BAR ────────────────────────────────────────────── */}
      <section className="bg-gray-900 text-white" aria-label="Números clave de TutorMatch">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8 text-center">
            {STATS.map(({ value, label }) => (
              <div key={label}>
                <dd className="text-2xl sm:text-3xl font-bold text-amber-400">{value}</dd>
                <dt className="text-sm text-gray-400 mt-1">{label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ── MATERIAS ─────────────────────────────────────────────── */}
      <section id="materias" className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">

          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight mb-3">
              Materias disponibles
            </h2>
            <p className="text-gray-500 max-w-md mx-auto">
              Tutores especializados en las áreas donde los estudiantes más necesitan apoyo.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SUBJECTS.map(({ icon: Icon, label, desc, color, slug }) => (
              <Link
                key={label}
                href={`/buscar-tutor?materia=${slug}`}
                className="group p-6 rounded-2xl border border-gray-100 hover:border-gray-200 hover:shadow-md transition-all bg-white"
              >
                <div className={`inline-flex p-3 rounded-xl mb-4 ring-1 ${color}`}>
                  <Icon className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1.5 group-hover:text-teal-600 transition-colors">
                  {label}
                </h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── CÓMO FUNCIONA ────────────────────────────────────────── */}
      <section id="como-funciona" className="py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">

          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight mb-3">
              ¿Cómo funciona?
            </h2>
            <p className="text-gray-500">Tres pasos simples para encontrar al tutor perfecto.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">
            {HOW_IT_WORKS.map(({ step, title, desc, icon: Icon }) => (
              <div key={step} className="relative">
                {/* Número gigante decorativo */}
                <div className="text-7xl font-black text-gray-100 leading-none mb-3 select-none" aria-hidden="true">
                  {step}
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <Icon className="w-5 h-5 text-teal-600" aria-hidden="true" />
                  <h3 className="text-xl font-semibold text-gray-900">{title}</h3>
                </div>
                <p className="text-gray-500 leading-relaxed text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PARA TUTORES ─────────────────────────────────────────── */}
      <section id="tutores" className="py-20 bg-teal-600 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

            {/* Copy */}
            <div>
              <span className="inline-block text-xs font-semibold text-teal-100 bg-teal-700/60 px-3 py-1.5 rounded-full mb-6 uppercase tracking-wide ring-1 ring-teal-500">
                Para universitarios
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold leading-tight tracking-tight mb-4">
                Convierte tu conocimiento en ingresos reales
              </h2>
              <p className="text-teal-100 text-lg leading-relaxed mb-8">
                Gana entre{' '}
                <strong className="text-white">$1,500 y $4,000 MXN</strong> adicionales al mes.
                Tú eliges el horario, la tarifa y la modalidad de las clases.
              </p>
              <Link
                href="/ser-tutor"
                className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 active:scale-[0.98] text-amber-900 font-bold px-6 py-3.5 rounded-xl transition-all"
              >
                <Star className="w-5 h-5" aria-hidden="true" />
                Quiero ser Tutor
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            {/* Perks grid */}
            <div className="grid grid-cols-2 gap-4">
              {TUTOR_PERKS.map(({ icon: Icon, label, desc }) => (
                <div
                  key={label}
                  className="bg-teal-700/40 hover:bg-teal-700/60 transition-colors rounded-xl p-4 border border-teal-500/30"
                >
                  <Icon className="w-6 h-6 text-amber-300 mb-2" aria-hidden="true" />
                  <p className="text-sm font-semibold text-white mb-0.5">{label}</p>
                  <p className="text-xs text-teal-200 leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA FINAL ────────────────────────────────────────────── */}
      <section className="py-20 bg-white border-t border-gray-100">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <BookOpen className="w-10 h-10 text-teal-500 mx-auto mb-4" aria-hidden="true" />
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight mb-3">
            ¿Listo para empezar?
          </h2>
          <p className="text-gray-500 mb-8 max-w-md mx-auto">
            Únete a más de 2,400 tutores y miles de familias que ya usan TutorMatch para
            democratizar el acceso a la educación en México.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3">
            <Link
              href="/buscar-tutor"
              className="inline-flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 active:scale-[0.98] text-white font-semibold px-6 py-3.5 rounded-xl transition-all shadow-sm shadow-teal-100"
            >
              <Search className="w-5 h-5" aria-hidden="true" />
              Encontrar un Tutor
            </Link>
            <Link
              href="/ser-tutor"
              className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 active:scale-[0.98] text-white font-semibold px-6 py-3.5 rounded-xl transition-all shadow-sm shadow-amber-100"
            >
              <Star className="w-5 h-5" aria-hidden="true" />
              Quiero ser Tutor
            </Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER ───────────────────────────────────────────────── */}
      <footer className="bg-gray-900 text-gray-400 py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-teal-400" aria-hidden="true" />
            <span className="text-white font-semibold">TutorMatch</span>
            <span className="text-xs hidden sm:inline">
              — Democratizando el acceso a la educación en México.
            </span>
          </div>
          <nav className="flex gap-5 text-sm" aria-label="Footer">
            <Link href="/privacidad" className="hover:text-white transition-colors">Privacidad</Link>
            <Link href="/terminos" className="hover:text-white transition-colors">Términos</Link>
            <Link href="/contacto" className="hover:text-white transition-colors">Contacto</Link>
          </nav>
        </div>
      </footer>

    </main>
  )
}
