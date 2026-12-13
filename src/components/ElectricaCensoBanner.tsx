import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  GitBranch,
  Layers,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

export function ElectricaCensoBanner() {
  return (
    <section
      id="censo-materias"
      aria-labelledby="censo-electrica-heading"
      className="scroll-mt-28 overflow-hidden rounded-md border border-[#0039A6]/30 bg-white shadow-md"
    >
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#001A4D] via-[#002B7F] to-[#0039A6] px-6 py-6 text-white sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 rounded-sm bg-white/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-blue-100">
            <ClipboardList className="h-3.5 w-3.5 text-blue-200" />
            <span>Servicio Oficial de Coordinación · EIE</span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-sm bg-emerald-400/20 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-emerald-200 ring-1 ring-emerald-300/40">
            <Sparkles className="h-3 w-3" />
            Activo · Censo Abierto
          </span>
        </div>

        <h2
          id="censo-electrica-heading"
          className="mt-3 text-2xl font-extrabold tracking-tight text-white"
        >
          Censo de Intención de Materias y Planificación Académica
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-blue-100/90">
          Herramienta de coordinación de materias para estudiantes de la Escuela de
          Ingeniería Eléctrica. Marca tus asignaturas aprobadas y en curso sobre el
          flujograma interactivo, verifica tus prelaciones y registra las materias y
          electivas que deseas ver el próximo semestre.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Link
            href="/escuelas/electrica/censo"
            className="inline-flex items-center gap-2 rounded-sm bg-white px-5 py-2.5 text-sm font-extrabold text-[#001A4D] shadow-sm transition-colors hover:bg-blue-50"
          >
            Iniciar Censo de Materias
            <ArrowRight className="h-4 w-4 text-[#0039A6]" />
          </Link>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-sm border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-blue-100 transition-colors hover:bg-white/20 hover:text-white"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Coordinación EIE · Panel de Resultados
          </Link>
        </div>
      </div>

      {/* Highlights Grid */}
      <div className="grid gap-4 bg-[#F8FAFC] p-6 sm:grid-cols-3 sm:px-7">
        <div className="rounded-md border border-slate-200 bg-white p-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-[#EBF2FF] text-[#0039A6]">
            <GitBranch className="h-4 w-4" />
          </div>
          <h3 className="mt-3 text-sm font-bold text-[#001A4D]">
            Flujograma Interactivo EIE
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            Visualiza los 10 semestres con conectores de prelaciones, unidades de crédito
            requeridas y catálogo completo de electivas por departamento.
          </p>
        </div>

        <div className="rounded-md border border-slate-200 bg-white p-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-emerald-50 text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <h3 className="mt-3 text-sm font-bold text-[#001A4D]">
            Proyección Próximo Semestre
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            Calcula automáticamente qué materias obligatorias y electivas puedes inscribir
            según lo aprobado y lo que estás cursando actualmente.
          </p>
        </div>

        <div className="rounded-md border border-slate-200 bg-white p-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-violet-50 text-violet-700">
            <Layers className="h-4 w-4" />
          </div>
          <h3 className="mt-3 text-sm font-bold text-[#001A4D]">
            Reporte e Insumo de Demanda
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            Genera tu reporte imprimible en PDF y registra tu intención directamente en la
            base de datos para la planificación de oferta de la Escuela.
          </p>
        </div>
      </div>
    </section>
  );
}
