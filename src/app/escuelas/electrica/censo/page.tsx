import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ClipboardList, ExternalLink, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Censo y Planificación de Materias · Ingeniería Eléctrica (EIE)",
  description:
    "Sistema interactivo de planificación académica, validación de prelaciones y censo de intención de materias para el próximo semestre de la Escuela de Ingeniería Eléctrica ULA.",
};

export default function ElectricaCensoPage() {
  return (
    <div className="flex flex-col bg-[#F4F7FB]">
      {/* Top Contextual Strip */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/escuelas/electrica"
              className="inline-flex items-center gap-1.5 rounded-sm border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:border-[#0039A6] hover:text-[#0039A6]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Volver a Ingeniería Eléctrica
            </Link>
            <div className="flex items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-sm bg-emerald-50 px-2 py-0.5 font-extrabold uppercase tracking-wider text-emerald-700 ring-1 ring-emerald-200">
                <ClipboardList className="h-3 w-3" />
                Servicio Activo · EIE
              </span>
              <span className="hidden font-semibold text-slate-600 sm:inline">
                Censo de Intención de Materias y Flujograma Interactivo
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1 text-[11px] font-medium text-slate-500 md:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Registro directo en base de datos
            </span>
            <a
              href="/servicios/electrica/censo.html"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-sm border border-slate-200 px-3 py-1.5 text-xs font-bold text-[#0039A6] transition-colors hover:bg-[#EBF2FF]"
            >
              Pantalla completa
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Embedded Full-Viewport Census Workspace */}
      <div className="w-full">
        <iframe
          src="/servicios/electrica/censo.html"
          title="Sistema de Planificación y Censo de Materias — Ingeniería Eléctrica ULA"
          className="h-[calc(100vh-140px)] min-h-[760px] w-full border-0 bg-slate-100"
        />
      </div>
    </div>
  );
}
