'use client'

// Plan de Vivienda Asequible - Actualizado 2025
import { useState, useMemo, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'
import {
  Home,
  Phone,
  ArrowRight,
  Building2,
  Clock,
  Users,
  MapPin,
  Heart,
  Stethoscope,
  GraduationCap,
  ShoppingBag,
  TreePine,
  Sparkles,
  Menu,
  X,
  PiggyBank
} from 'lucide-react'

// ═══════════════════════════════════════════════════════════════════
// DATOS ACTUALIZADOS 2024-2025 CON FUENTES
// ═══════════════════════════════════════════════════════════════════

const DATOS_REALES = {
  // SMI España 2026 (BOE-A-2026-3815 - enero 2026)
  smi2026: 1221, // €/mes BRUTO
  smi2025: 1184, // €/mes hasta diciembre 2025
  smi2026BrutoAnual: 1221 * 14, // 17.094€ brutos/año
  // SMI neto aproximado (descontando ~10% SS + IRPF mínimo)
  smi2026Neto12Pagas: Math.round(1221 * 14 * 0.90 / 12), // ~1.282€ neto/mes
  
  // Alquiler medio España (Idealista Q1 2025)
  precioAlquilerMedio: 13.2, // €/m² - nuevo máximo histórico
  alquiler70m2: 924, // €/mes para 70m²
  alquiler50m2: 660, // €/mes para 50m²
  alquiler38m2: 500, // €/mes para 38m² (estudio)
  
  // Evolución alquileres (Idealista 2020-2025)
  subidaAlquiler5Años: 52, // % últimos 5 años
  subidaAlquiler10Años: 75, // % últimos 10 años
  
  // Evolución salarios (INE 2024)
  subidaSalarios5Años: 16, // % últimos 5 años
  subidaSalarios10Años: 24, // % últimos 10 años
  
  // Hogares sobrecargados (INE 2024 - Encuesta de Condiciones de Vida)
  hogares40PorCiento: 3.1, // millones de hogares que gastan >40%
  hogares50PorCiento: 1.6, // millones de hogares que gastan >50%
  
  // % de ingresos destinados a vivienda (Eurostat 2024)
  gastoViviendaEspaña: 35.2, // % del ingreso neto del hogar - máximo de la UE
  gastoViviendaUE: 22.5, // % media UE-27
  gastoViviendaAlemania: 25.3,
  gastoViviendaFrancia: 21.6,
  gastoViviendaItalia: 24.1,
  gastoViviendaHolanda: 19.2,
  
  // Vivienda social (Eurostat 2024 - % del parque total)
  viviendaSocialEspaña: 2.5,
  viviendaSocialUE: 9.5, // media UE-27
  viviendaSocialHolanda: 30.0,
  viviendaSocialAustria: 24.5,
  viviendaSocialDinamarca: 21.0,
  viviendaSocialFrancia: 17.0,
  viviendaSocialUK: 17.6,
  viviendaSocialSuecia: 18.5,
  viviendaSocialAlemania: 4.8,
  
  // Jóvenes emancipados (INE 2024)
  jovenesEmancipados: 44.5, // % jóvenes 18-34 años emancipados (mínimo histórico)
  
  // Datos de emancipación juvenil (CJE 2024)
  esfuerzoSalarialJoven: 92, // % del sueldo neto para vivir solo
  esfuerzoSalarialUE: 20.3, // % media UE
  smi14Pagas: 1134, // €/mes neto en 14 pagas
  alquilerJovenSolo: 1045, // €/mes estimado para vivir solo
  
  // Impacto macroeconómico
  inyeccionEconomiaAnual: 475, // Millones €/año para 68.000 familias
  familiasImpacto: 68000,
  
  // Tiempo construcción CIM
  tiempoConstruccionSemanas: 10,
  tiempoConstruccionTradicional: 36, // meses
  
  // Parque de vivienda España
  parqueViviendaEspaña: 25800000, // aprox. viviendas totales
  
  // Límites UE para esfuerzo en vivienda
  // Eurostat housing cost overburden = >40% de renta neta
  // UE recomienda: ≤20% individual, ≤30% hogar
  limiteUEIndividual: 20, // % para persona sola
  limiteUEHogar: 30, // % para hogar
  limiteOverburden: 40, // % threshold para "sobrecarga"
}

// SMI en Europa 2025 (€/mes) - Eurostat/datos oficiales
const SMI_EUROPA = [
  { pais: 'Luxemburgo', smi: 2618 },
  { pais: 'Irlanda', smi: 2175 },
  { pais: 'Holanda', smi: 2083 },
  { pais: 'Bélgica', smi: 2076 },
  { pais: 'Alemania', smi: 2032 },
  { pais: 'Francia', smi: 1802 },
  { pais: 'España', smi: 1221 },
  { pais: 'Italia', smi: 0 }, // no hay SMI nacional
  { pais: 'Portugal', smi: 960 },
  { pais: 'Grecia', smi: 910 },
  { pais: 'Rumanía', smi: 814 },
  { pais: 'Bulgaria', smi: 513 },
]

// Provincias críticas
const PROVINCIAS_CRITICAS = [
  { nombre: 'Islas Baleares', alquiler: 18.5, subida: 90, poblacion: 1.2 },
  { nombre: 'Madrid', alquiler: 16.2, subida: 75, poblacion: 6.8 },
  { nombre: 'Barcelona', alquiler: 15.8, subida: 68, poblacion: 5.7 },
  { nombre: 'Islas Canarias', alquiler: 14.1, subida: 62, poblacion: 2.2 },
  { nombre: 'Málaga', alquiler: 13.5, subida: 58, poblacion: 1.7 },
  { nombre: 'Alicante', alquiler: 11.2, subida: 52, poblacion: 1.9 },
]

export default function LandingViviendaModular() {

  const [inversion, setInversion] = useState(174)
  const [alquiler, setAlquiler] = useState(350)
  const [tab, setTab] = useState<'inversion' | 'amortizacion' | 'plan' | 'impacto' | 'zonas'>('inversion')
  const [tabProblema, setTabProblema] = useState<'esfuerzo' | 'social' | 'habitaciones'>('esfuerzo')
  const [provinciaSelect, setProvinciaSelect] = useState(0)
  const [itemDinamico, setItemDinamico] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  
  useEffect(() => {
    const interval = setInterval(() => {
      setItemDinamico((prev) => (prev + 1) % 2)
    }, 4000)
    return () => clearInterval(interval)
  }, [])
  
  const VIDA_UTIL = 50
  const COSTE_VIVIENDA = 28000
  const TERRENO_POR_BLOQUE = 2800
  const VIVIENDAS_BLOQUE = 48

  const viviendas = useMemo(() => Math.floor((inversion * 1000000) / COSTE_VIVIENDA), [inversion])
  const bloques = useMemo(() => Math.ceil(viviendas / VIVIENDAS_BLOQUE), [viviendas])
  const terreno = useMemo(() => bloques * TERRENO_POR_BLOQUE, [bloques])
  const ingresosAnuales = useMemo(() => viviendas * alquiler * 12, [viviendas, alquiler])
  const anosAmort = useMemo(() => (inversion * 1000000) / ingresosAnuales, [inversion, ingresosAnuales])
  const empleos = useMemo(() => Math.floor(viviendas / 30), [viviendas])
  const personas = useMemo(() => Math.floor(viviendas * 2.5), [viviendas])
  const ahorroTotal = useMemo(() => ((100000 - COSTE_VIVIENDA) * viviendas), [viviendas])
  
  // Cálculos de ratio esfuerzo (usando NETO)
  const ratioIndividual = useMemo(() => {
    const netoMensual = DATOS_REALES.smi2026Neto12Pagas
    return ((alquiler / netoMensual) * 100).toFixed(1)
  }, [alquiler])
  
  const ratioHogar2SMI = useMemo(() => {
    const netoMensual = DATOS_REALES.smi2026Neto12Pagas * 2
    return ((alquiler / netoMensual) * 100).toFixed(1)
  }, [alquiler])
  
  const cumpleUEIndividual = parseFloat(ratioIndividual) <= DATOS_REALES.limiteUEIndividual
  const cumpleUEHogar = parseFloat(ratioHogar2SMI) <= DATOS_REALES.limiteUEHogar
  
  const comparaciones = useMemo(() => ({
    ahorroVsTradicional: (ahorroTotal / 1000000).toFixed(0),
    porcentajeDemanda: ((viviendas / (DATOS_REALES.hogares40PorCiento * 1000000)) * 100).toFixed(2),
    aumentoParqueSocial: ((viviendas / DATOS_REALES.parqueViviendaEspaña) * 100).toFixed(2),
    ingresosPurosTotales: ((VIDA_UTIL - anosAmort) * ingresosAnuales / 1000000000).toFixed(1),
    ahorroFamiliasAnual: viviendas * (DATOS_REALES.alquiler70m2 - alquiler) * 12,
    inyeccionEconomia: viviendas * (DATOS_REALES.alquiler70m2 - alquiler) * 12 * 1.6,
  }), [viviendas, alquiler, anosAmort, ingresosAnuales, ahorroTotal])

  const fases = useMemo(() => {
    const total = viviendas
    const f1 = 48
    const resto = total - f1
    const f2 = Math.floor(resto * 0.30)
    const f3 = Math.floor(resto * 0.45)
    const f4 = resto - f2 - f3
    return [
      { nombre: 'CIM Piloto', periodo: 'Meses 1-12', viv: f1, blq: 1, prov: 1, desc: '1 bloque piloto validación' },
      { nombre: 'Fase 1', periodo: 'Meses 13-24', viv: f2, blq: Math.ceil(f2 / 48), prov: 6, desc: 'Provincias prioritarias' },
      { nombre: 'Fase 2', periodo: 'Meses 25-36', viv: f3, blq: Math.ceil(f3 / 48), prov: 20, desc: 'Expansión nacional' },
      { nombre: 'Fase 3', periodo: 'Meses 37-48', viv: f4, blq: Math.ceil(f4 / 48), prov: 50, desc: 'Consolidación' }
    ]
  }, [viviendas])

  const distribucionProvincias = useMemo(() => {
    const viviendasPorProvincia = Math.floor(viviendas / PROVINCIAS_CRITICAS.length)
    return PROVINCIAS_CRITICAS.map(p => ({
      ...p,
      alquilerEuros: Math.round(p.alquiler * 70),
      viviendas: viviendasPorProvincia,
      familias: viviendasPorProvincia,
      personas: Math.floor(viviendasPorProvincia * 2.5),
      ahorroFamilias: viviendasPorProvincia * (Math.round(p.alquiler * 70) - alquiler) * 12,
      inyeccionLocal: viviendasPorProvincia * (Math.round(p.alquiler * 70) - alquiler) * 12 * 1.6,
    }))
  }, [viviendas, alquiler])

  const scrollToSection = (id: string) => {
    setMenuOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="h-screen overflow-y-scroll snap-y snap-mandatory bg-white">
      
      {/* HEADER */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 h-12 md:h-14 flex items-center justify-between">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="w-7 h-7 md:w-8 md:h-8 bg-rose-500 rounded-lg flex items-center justify-center">
              <Home className="w-3.5 h-3.5 md:w-4 md:h-4 text-white" />
            </div>
            <div>
              <div className="font-bold text-gray-900 text-xs md:text-sm">Plan Nacional de Vivienda Asequible</div>
              <div className="text-[10px] text-gray-500 hidden sm:block">Vivienda Pública de Transición</div>
            </div>
          </div>
          
          <nav className="hidden md:flex items-center gap-6 text-xs text-gray-600">
            <button onClick={() => scrollToSection('problema')} className="hover:text-gray-900">Problema</button>
            <button onClick={() => scrollToSection('solucion')} className="hover:text-gray-900">Solución</button>
            <button onClick={() => scrollToSection('suelo')} className="hover:text-gray-900">Suelo</button>
            <button onClick={() => scrollToSection('calculadora')} className="hover:text-gray-900">Calculadora</button>
            <button onClick={() => scrollToSection('fuentes')} className="hover:text-gray-900">Fuentes</button>
          </nav>
          
          <Button size="sm" className="hidden md:flex bg-rose-500 hover:bg-rose-600 text-white h-8 text-xs px-4">Descargar dossier</Button>

          <button className="md:hidden p-2 text-gray-600" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden bg-white border-t py-3 px-4 space-y-2">
            <button onClick={() => scrollToSection('problema')} className="block w-full text-left py-2 text-sm text-gray-600">Problema</button>
            <button onClick={() => scrollToSection('solucion')} className="block w-full text-left py-2 text-sm text-gray-600">Solución</button>
            <button onClick={() => scrollToSection('suelo')} className="block w-full text-left py-2 text-sm text-gray-600">Suelo</button>
            <button onClick={() => scrollToSection('calculadora')} className="block w-full text-left py-2 text-sm text-gray-600">Calculadora</button>
            <button onClick={() => scrollToSection('fuentes')} className="block w-full text-left py-2 text-sm text-gray-600">Fuentes</button>
            <Button size="sm" className="w-full bg-rose-500 hover:bg-rose-600 text-white mt-2">Descargar dossier</Button>
          </div>
        )}
      </header>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* HERO */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <section id="hero" className="h-screen snap-start flex items-center bg-gradient-to-b from-gray-50 via-white to-gray-50 pt-12 md:pt-14">
        <div className="max-w-4xl mx-auto px-4 py-4 md:py-6 w-full">
          
          <div className="text-center mb-4 md:mb-6">
            <Badge className="bg-red-500 text-white text-[10px] md:text-xs px-3 md:px-4 py-0.5 md:py-1 mb-2 md:mb-3 animate-pulse">
              URGENCIA: 92% del sueldo a alquiler vs 20% media UE
            </Badge>
            <h1 className="text-xl md:text-4xl font-bold text-gray-900 mb-1 md:mb-2">
              Plan Nacional de <span className="text-rose-500">Vivienda Asequible</span>
            </h1>
            <p className="text-xs md:text-base text-gray-600">Estudios 38m² y Apartamentos 64m². Hogares con 1-2 SMI.</p>
          </div>

          <div className="grid grid-cols-4 gap-1.5 md:gap-3 mb-4 md:mb-6 text-center">
            <div className="bg-white rounded-lg p-1.5 md:p-3 shadow-sm border">
              <div className="text-base md:text-2xl font-bold text-red-500">92%</div>
              <div className="text-[8px] md:text-xs text-gray-500">Esfuerzo joven</div>
            </div>
            <div className="bg-white rounded-lg p-1.5 md:p-3 shadow-sm border">
              <div className="text-base md:text-2xl font-bold text-red-500">2,5%</div>
              <div className="text-[8px] md:text-xs text-gray-500">Vivienda social</div>
            </div>
            <div className="bg-white rounded-lg p-1.5 md:p-3 shadow-sm border">
              <div className="text-base md:text-2xl font-bold text-gray-700">1.221€</div>
              <div className="text-[8px] md:text-xs text-gray-500">SMI 2026</div>
            </div>
            <div className="bg-white rounded-lg p-1.5 md:p-3 shadow-sm border">
              <div className="text-base md:text-2xl font-bold text-gray-700">44,5%</div>
              <div className="text-[8px] md:text-xs text-gray-500">Jóvenes emancipados</div>
            </div>
          </div>

          <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 md:p-6 mb-4 md:mb-6">
            <div className="grid grid-cols-3 gap-2 md:gap-4 text-center">
              <div>
                <div className="text-lg md:text-2xl font-bold text-rose-500">350€/mes</div>
                <div className="text-[9px] md:text-xs text-gray-500">Alquiler asequible</div>
              </div>
              <div>
                <div className="text-lg md:text-2xl font-bold text-gray-900">28.000€</div>
                <div className="text-[9px] md:text-xs text-gray-500">Coste unidad</div>
              </div>
              <div>
                <div className="text-lg md:text-2xl font-bold text-gray-900">10 sem</div>
                <div className="text-[9px] md:text-xs text-gray-500">Ejecución</div>
              </div>
            </div>
          </div>

          <div className="flex justify-center gap-2 md:gap-3">
            <Button className="bg-rose-500 hover:bg-rose-600 text-white px-4 md:px-6 text-xs md:text-sm" onClick={() => scrollToSection('calculadora')}>
              Calcular <ArrowRight className="w-3 h-3 md:w-4 md:h-4 ml-1" />
            </Button>
            <Button variant="outline" className="text-xs md:text-sm" onClick={() => scrollToSection('problema')}>Ver datos</Button>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* PROBLEMA */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <section id="problema" className="h-screen snap-start flex items-center bg-gray-50 py-14 md:py-16">
        <div className="max-w-4xl mx-auto px-4 w-full">
          <div className="text-center mb-3 md:mb-4">
            <h2 className="text-lg md:text-2xl font-bold text-gray-900">La crisis de vivienda en datos</h2>
          </div>

          <div className="flex gap-1 mb-3 md:mb-4 justify-center flex-wrap">
            {[
              { id: 'esfuerzo', label: 'Esfuerzo salarial' },
              { id: 'social', label: 'Vivienda social' },
              { id: 'habitaciones', label: 'Hab. compartidas' }
            ].map(t => (
              <button key={t.id} onClick={() => setTabProblema(t.id)}
                className={`px-3 md:px-4 py-1.5 md:py-2 rounded-lg text-[10px] md:text-sm font-medium transition-all ${
                  tabProblema === t.id ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 hover:bg-gray-100 border'
                }`}>
                {t.label}
              </button>
            ))}
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-3 md:p-6">
            {tabProblema === 'esfuerzo' && (
              <div className="space-y-3 md:space-y-4">
                <p className="text-[11px] md:text-sm text-gray-600 text-center">
                  Mientras la UE recomienda ≤30% del ingreso para vivienda, en España un joven destina el <strong className="text-red-600">92%</strong>.
                </p>
                
                <div className="grid grid-cols-2 gap-2 md:gap-4">
                  <div className="bg-red-50 border border-red-100 rounded-lg p-2 md:p-4 text-center">
                    <div className="text-xl md:text-3xl font-bold text-red-500">92%</div>
                    <div className="text-[10px] md:text-sm text-gray-600">España (joven solo)</div>
                    <div className="text-[9px] md:text-[10px] text-gray-400">CJE 2024</div>
                  </div>
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-2 md:p-4 text-center">
                    <div className="text-xl md:text-3xl font-bold text-emerald-600">20,3%</div>
                    <div className="text-[10px] md:text-sm text-gray-600">Media UE (joven)</div>
                    <div className="text-[9px] md:text-[10px] text-gray-400">Eurostat</div>
                  </div>
                </div>

                <div className="border-t pt-3 md:pt-4">
                  <div className="text-[10px] md:text-xs text-gray-500 mb-2 text-center">Ratio Hogar (UE recomienda ≤30%):</div>
                  <div className="grid grid-cols-3 gap-1.5 md:gap-2">
                    <div className="bg-red-50 border border-red-100 rounded p-2 md:p-3 text-center">
                      <div className="text-base md:text-xl font-bold text-red-500">35,2%</div>
                      <div className="text-[9px] md:text-[10px] text-gray-600">España</div>
                    </div>
                    <div className="bg-gray-50 border rounded p-2 md:p-3 text-center">
                      <div className="text-base md:text-xl font-bold text-gray-700">22,5%</div>
                      <div className="text-[9px] md:text-[10px] text-gray-600">Media UE</div>
                    </div>
                    <div className="bg-emerald-50 border border-emerald-200 rounded p-2 md:p-3 text-center">
                      <div className="text-base md:text-xl font-bold text-emerald-600">19,2%</div>
                      <div className="text-[9px] md:text-[10px] text-gray-600">Holanda</div>
                    </div>
                  </div>
                </div>
                
                <div className="text-[10px] md:text-xs text-gray-500 text-center">
                  <strong>3,1M de hogares</strong> gastan más del 40% de sus ingresos en vivienda (INE 2024)
                </div>
              </div>
            )}

            {tabProblema === 'social' && (
              <div className="space-y-3 md:space-y-4">
                <p className="text-[11px] md:text-sm text-gray-600 text-center">
                  España tiene el <strong className="text-red-600">parque de vivienda social más bajo de la UE</strong>.
                </p>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-1.5 md:gap-2">
                  <div className="bg-red-50 border border-red-100 rounded-lg p-2 md:p-3 text-center">
                    <div className="text-lg md:text-2xl font-bold text-red-500">2,5%</div>
                    <div className="text-[9px] md:text-xs text-gray-600">España</div>
                  </div>
                  <div className="bg-gray-50 border rounded-lg p-2 md:p-3 text-center">
                    <div className="text-lg md:text-2xl font-bold text-gray-700">9,5%</div>
                    <div className="text-[9px] md:text-xs text-gray-600">Media UE</div>
                  </div>
                  <div className="bg-gray-50 border rounded-lg p-2 md:p-3 text-center">
                    <div className="text-lg md:text-2xl font-bold text-gray-700">17%</div>
                    <div className="text-[9px] md:text-xs text-gray-600">Francia</div>
                  </div>
                  <div className="bg-gray-50 border rounded-lg p-2 md:p-3 text-center">
                    <div className="text-lg md:text-2xl font-bold text-gray-700">24%</div>
                    <div className="text-[9px] md:text-xs text-gray-600">Austria</div>
                  </div>
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-2 md:p-3 text-center col-span-2 md:col-span-1">
                    <div className="text-lg md:text-2xl font-bold text-emerald-600">30%</div>
                    <div className="text-[9px] md:text-xs text-gray-600">Holanda</div>
                  </div>
                </div>
                <div className="text-[10px] md:text-xs text-gray-500 text-center">
                  España tendría que multiplicar por <strong>4</strong> su parque social para alcanzar la media UE
                </div>
              </div>
            )}

            {tabProblema === 'habitaciones' && (
              <div className="space-y-3 md:space-y-4">
                <p className="text-[11px] md:text-sm text-gray-600 text-center">
                  Ante la imposibilidad de acceder a un piso, muchos optan por <strong>compartir habitación</strong>.
                </p>
                <div className="grid grid-cols-2 gap-2 md:gap-4">
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-2 md:p-4 text-center">
                    <div className="text-xl md:text-2xl font-bold text-amber-600">350-500€</div>
                    <div className="text-[10px] md:text-sm text-gray-600">España</div>
                    <div className="text-[9px] md:text-[10px] text-gray-400">hab. compartida/mes</div>
                  </div>
                  <div className="bg-gray-50 border rounded-lg p-2 md:p-4 text-center">
                    <div className="text-xl md:text-2xl font-bold text-gray-700">150-250€</div>
                    <div className="text-[10px] md:text-sm text-gray-600">Alemania/Francia</div>
                    <div className="text-[9px] md:text-[10px] text-gray-400">hab. compartida/mes</div>
                  </div>
                </div>
                <p className="text-[10px] md:text-xs text-gray-500 text-center">
                  El plan ofrece <strong>vivienda independiente</strong> por el mismo precio que compartir habitación en España.
                </p>
              </div>
            )}
          </div>

          <div className="text-center mt-2 md:mt-3">
            <a href="https://ec.europa.eu/eurostat/databrowser/product/page/ilc_lvho07e" target="_blank" rel="noopener noreferrer" 
               className="text-[9px] md:text-xs text-rose-500 hover:underline">
              Fuente: Eurostat ilc_lvho07e
            </a>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* SOLUCIÓN */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <section id="solucion" className="h-screen snap-start flex items-center bg-white py-14 md:py-16">
        <div className="max-w-5xl mx-auto px-4 w-full">
          <div className="text-center mb-4 md:mb-6">
            <Badge className="bg-rose-50 text-rose-600 mb-1 md:mb-2 text-[10px] md:text-xs">CIM Modular</Badge>
            <h2 className="text-lg md:text-2xl font-bold text-gray-900">Estudios y Apartamentos</h2>
            <p className="text-[10px] md:text-sm text-gray-600 mt-1">Vivienda Pública de Transición</p>
          </div>

          <div className="grid md:grid-cols-2 gap-3 md:gap-6">
            {/* Imagen */}
            <div className="relative rounded-xl overflow-hidden shadow border h-36 md:h-auto">
              <img src="/images/fachada-edificio.jpg" alt="Edificio de alquiler social" className="w-full h-full object-cover" />
              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-2 md:p-4">
                <div className="text-white text-[10px] md:text-sm">
                  <div className="font-bold">48 unidades (estudios y apartamentos)</div>
                  <div className="text-[9px] md:text-xs text-gray-300">2.800m² terreno • 6 plantas • 10 semanas</div>
                </div>
              </div>
            </div>

            {/* Detalles */}
            <div className="space-y-2 md:space-y-4">
              {/* Características */}
              <div className="grid grid-cols-2 gap-1.5 md:gap-2">
                <div className="flex items-center gap-1.5 md:gap-2 bg-gray-50 rounded-lg p-2 md:p-3 border">
                  <Clock className="w-3 h-3 md:w-4 md:h-4 text-rose-500" />
                  <span className="text-[10px] md:text-xs text-gray-700">10 semanas ejecución</span>
                </div>
                <div className="flex items-center gap-1.5 md:gap-2 bg-gray-50 rounded-lg p-2 md:p-3 border">
                  <TreePine className="w-3 h-3 md:w-4 md:h-4 text-rose-500" />
                  <span className="text-[10px] md:text-xs text-gray-700">Bajo impacto ambiental</span>
                </div>
                <div className="flex items-center gap-1.5 md:gap-2 bg-gray-50 rounded-lg p-2 md:p-3 border">
                  <Building2 className="w-3 h-3 md:w-4 md:h-4 text-rose-500" />
                  <span className="text-[10px] md:text-xs text-gray-700">Obra civil mínima</span>
                </div>
                <div className="flex items-center gap-1.5 md:gap-2 bg-gray-50 rounded-lg p-2 md:p-3 border">
                  <Sparkles className="w-3 h-3 md:w-4 md:h-4 text-rose-500" />
                  <span className="text-[10px] md:text-xs text-gray-700">Certificación A+++</span>
                </div>
              </div>

              {/* Calidades */}
              <div className="bg-gray-50 rounded-xl p-2 md:p-4 border">
                <h3 className="font-medium text-[11px] md:text-sm text-gray-900 mb-1.5 md:mb-2">Calidades estándar incluidas</h3>
                <div className="grid grid-cols-2 gap-x-2 md:gap-x-4 gap-y-0.5 md:gap-y-1 text-[10px] md:text-xs text-gray-600">
                  <span>• Suelo tarima AC5</span>
                  <span>• Ventanas PVC térmicas</span>
                  <span>• Cocina equipada A+++</span>
                  <span>• Calefacción A+++</span>
                  <span>• Mobiliario modular</span>
                  <span>• Certificación energética A</span>
                </div>
              </div>

              {/* Tipologías */}
              <div className="grid grid-cols-2 gap-1.5 md:gap-2">
                <div className="bg-rose-50 border border-rose-200 rounded-lg p-2 md:p-3 text-center">
                  <div className="text-xs md:text-sm font-bold text-rose-600">Estudio</div>
                  <div className="text-[9px] md:text-[10px] text-gray-600">28m² + 6m² trastero + 4m² terraza</div>
                  <div className="text-[8px] md:text-[9px] text-gray-400">= 38m² totales • máx 2 pers</div>
                </div>
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-2 md:p-3 text-center">
                  <div className="text-xs md:text-sm font-bold text-emerald-600">Apartamento</div>
                  <div className="text-[9px] md:text-[10px] text-gray-600">50m² + 8m² trastero + 6m² terraza</div>
                  <div className="text-[8px] md:text-[9px] text-gray-400">= 64m² totales • máx 4 pers</div>
                </div>
              </div>

              {/* Certificaciones */}
              <div className="grid grid-cols-4 gap-1 md:gap-2">
                {[
                  ['A+++', 'Cert. energética'],
                  ['10 años', 'Garantía'],
                  ['CTE', 'Normativa'],
                  ['50 años', 'Vida útil']
                ].map(([v, l], i) => (
                  <div key={i} className="bg-gray-100 rounded p-1.5 md:p-2 text-center">
                    <div className="text-[10px] md:text-xs font-bold text-gray-700">{v}</div>
                    <div className="text-[8px] md:text-[9px] text-gray-500">{l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* COMPARATIVA TÉCNICA */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <section className="h-screen snap-start flex items-center bg-gray-50 py-14 md:py-16">
        <div className="max-w-5xl mx-auto px-4 w-full">
          <div className="text-center mb-3 md:mb-4">
            <Badge className="bg-gray-100 text-gray-700 text-[10px] md:text-xs">Comparativa Técnica</Badge>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden mb-2 md:mb-4">
            <div className="grid grid-cols-3 gap-0 text-[9px] md:text-sm">
              {[
                ['Característica', 'CIM Modular', 'Tradicional'],
                ['Estructura', 'Contenedor marino certificado', 'Hormigón armado / Bloque'],
                ['Aislamiento térmico', 'Poliuretano 100mm (R=5,2)', 'Ladrillo + EPS (R=3,5)'],
                ['Certificación energética', 'A+++ (máximo)', 'B-C (habitual)'],
                ['Aislamiento acústico', '42 dB (paredes)', '35-40 dB'],
                ['Vida útil certificada', '50 años', '50 años'],
                ['Tiempo ejecución', '10 semanas', '18-24 meses'],
                ['Coste por m²', '~1.000€/m²', '~1.500-2.000€/m²'],
                ['Garantía legal', '10 años + 3 años', '10 años + 3 años'],
              ].map((row, i) => (
                <div key={i} className={`contents ${i === 0 ? '[&>*]:bg-gray-100 [&>*]:font-medium' : ''}`}>
                  <div className={`p-1.5 md:p-3 border-b ${i === 0 ? '' : 'bg-gray-50 font-medium'}`}>{row[0]}</div>
                  <div className="p-1.5 md:p-3 border-b text-center">{row[1]}</div>
                  <div className="p-1.5 md:p-3 border-b text-center">{row[2]}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-1.5 md:gap-2">
            {[
              ['ISO 9001, 14001, 45001', 'Certificación ISO'],
              ['UNE-EN 1090-1, 1090-2', 'Marcado CE'],
              ['CTE DB-HE, HR, HS', 'Código Técnico'],
              ['Laboratorio acreditado ENAC', 'Ensayos'],
            ].map(([v, l], i) => (
              <div key={i} className="bg-white border rounded p-1.5 md:p-3 text-center">
                <div className="text-[10px] md:text-xs font-medium text-gray-900">{v}</div>
                <div className="text-[9px] md:text-[10px] text-gray-500">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* SUELO */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <section id="suelo" className="h-screen snap-start flex items-center bg-emerald-50 py-14 md:py-16">
        <div className="max-w-5xl mx-auto px-4 w-full">
          <div className="text-center mb-4 md:mb-6">
            <Badge className="bg-emerald-100 text-emerald-700 mb-1 md:mb-2 text-[10px] md:text-xs">Derecho de Superficie</Badge>
            <h2 className="text-lg md:text-2xl font-bold text-gray-900">Movilización de Suelo Público sin Privatizar</h2>
          </div>

          <div className="bg-white border border-emerald-200 rounded-xl p-3 md:p-6 mb-4 md:mb-6">
            <p className="text-[11px] md:text-base text-gray-700 text-center leading-relaxed">
              El modelo no requiere la compra de terrenos, lo que hace viable el coste de <strong className="text-emerald-600">28.000€ por vivienda</strong>. 
              Se basa en la figura legal del <strong className="text-gray-900">Derecho de Superficie</strong>. 
              El Estado o los Ayuntamientos ceden parcelas dotacionales o suelos de SEPES/Defensa por un periodo de 50 años. 
              <strong className="text-emerald-700"> El patrimonio público no se vende; se activa para dar servicio y revierte al Estado al final del ciclo.</strong>
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-2 md:gap-4">
            <div className="bg-white rounded-xl p-3 md:p-4 border border-emerald-200 text-center">
              <div className="text-2xl md:text-3xl font-bold text-emerald-600">0€</div>
              <div className="text-[10px] md:text-sm text-gray-600">Coste del suelo</div>
              <div className="text-[9px] md:text-[10px] text-gray-400">Mediante cesión pública</div>
            </div>
            <div className="bg-white rounded-xl p-3 md:p-4 border border-emerald-200 text-center">
              <div className="text-2xl md:text-3xl font-bold text-emerald-600">50 años</div>
              <div className="text-[10px] md:text-sm text-gray-600">Derecho de Superficie</div>
              <div className="text-[9px] md:text-[10px] text-gray-400">Revierte al Estado</div>
            </div>
            <div className="bg-white rounded-xl p-3 md:p-4 border border-emerald-200 text-center">
              <div className="text-2xl md:text-3xl font-bold text-emerald-600">100%</div>
              <div className="text-[10px] md:text-sm text-gray-600">Patrimonio público</div>
              <div className="text-[9px] md:text-[10px] text-gray-400">Sin privatización</div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* BENEFICIARIOS */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <section className="h-screen snap-start flex items-center bg-white py-14 md:py-16">
        <div className="max-w-5xl mx-auto px-4 w-full">
          <div className="text-center mb-4 md:mb-6">
            <Badge className="bg-gray-100 text-gray-700 mb-1 md:mb-2 text-[10px] md:text-xs">Perfil del Beneficiario</Badge>
            <h2 className="text-lg md:text-xl font-bold text-gray-900">¿A quién va dirigido?</h2>
            <p className="text-[10px] md:text-xs text-gray-500 mt-1">Criterios de acceso por tipología de unidad</p>
          </div>

          <div className="grid md:grid-cols-2 gap-2 md:gap-4 mb-3 md:mb-6">
            {/* Estudio */}
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 md:p-5">
              <div className="flex items-center justify-between mb-2 md:mb-3">
                <h3 className="font-medium text-gray-900 text-xs md:text-sm">Estudio 28m²</h3>
                <Badge className="bg-rose-100 text-rose-600 text-[9px] md:text-[10px]">1 salario mínimo</Badge>
              </div>
              <div className="bg-white rounded-lg p-1.5 md:p-2 mb-2 md:mb-3 text-center">
                <span className="text-[10px] md:text-xs text-gray-600">28m² útiles + 6m² trastero + 4m² terraza = <strong className="text-gray-900">38m² totales</strong></span>
              </div>
              <div className="space-y-1 md:space-y-2 text-[10px] md:text-xs text-gray-600">
                <div>• <strong>Ingresos:</strong> hasta 1,5x IPREM (≈1.200€/mes)</div>
                <div>• <strong>Ocupantes máx:</strong> 2 personas (según CTE DB-HS)</div>
                <div>• <strong>Colectivos:</strong> jóvenes, personas solas, familias monoparentales con 1 hijo</div>
                <div>• <strong>Alquiler orientativo:</strong> 300-400€/mes</div>
              </div>
            </div>

            {/* Apartamento */}
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 md:p-5">
              <div className="flex items-center justify-between mb-2 md:mb-3">
                <h3 className="font-medium text-gray-900 text-xs md:text-sm">Apartamento 50m²</h3>
                <Badge className="bg-emerald-100 text-emerald-600 text-[9px] md:text-[10px]">hasta 2 salarios mínimos</Badge>
              </div>
              <div className="bg-white rounded-lg p-1.5 md:p-2 mb-2 md:mb-3 text-center">
                <span className="text-[10px] md:text-xs text-gray-600">50m² útiles + 8m² trastero + 6m² terraza = <strong className="text-gray-900">64m² totales</strong></span>
              </div>
              <div className="space-y-1 md:space-y-2 text-[10px] md:text-xs text-gray-600">
                <div>• <strong>Ingresos:</strong> hasta 2,5x IPREM (≈2.000€/mes)</div>
                <div>• <strong>Ocupantes máx:</strong> 4 personas (según CTE DB-HS)</div>
                <div>• <strong>Colectivos:</strong> familias monoparentales, parejas con hijos, hogares vulnerables</div>
                <div>• <strong>Alquiler orientativo:</strong> 500-600€/mes</div>
              </div>
            </div>
          </div>

          {/* Excepcionalidad */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 md:p-5 mb-2 md:mb-4">
            <h3 className="font-medium text-gray-900 mb-2 md:mb-3 text-xs md:text-sm">Habitabilidad y excepcionalidad</h3>
            <div className="space-y-2 md:space-y-3 text-[10px] md:text-xs text-blue-700">
              <div>
                <strong>CTE DB-HS (mínimos legales):</strong> El Código Técnico establece superficies mínimas por ocupante. 
                Los 38m² del estudio se consideran para 2 ocupantes; los 64m² del apartamento para hasta 4.
              </div>
              <div className="border-t border-blue-200 pt-2 md:pt-3">
                <strong>Excepcionalidad por vulnerabilidad:</strong> Familias con más miembros que la capacidad teórica pueden acceder a unidades mayores.
              </div>
              <div className="pl-2 md:pl-3 space-y-1 text-[10px] md:text-[11px]">
                <div>• <strong>Familia monoparental con 1 SMI y 2-3 hijos:</strong> Acceso al apartamento de 64m² por necesidad habitacional.</div>
                <div>• <strong>Familia con 3+ hijos y vulnerabilidad acreditada:</strong> Prioridad en lista de espera.</div>
                <div>• <strong>Emergencia social:</strong> Los servicios sociales pueden autorizar ocupaciones temporales superiores.</div>
              </div>
            </div>
          </div>

          {/* Requisitos */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 md:p-5">
            <h3 className="font-medium text-gray-900 mb-2 md:mb-3 text-xs md:text-sm">Requisitos generales</h3>
            <div className="grid md:grid-cols-2 gap-2 md:gap-4 text-[10px] md:text-xs text-gray-600">
              <div className="space-y-1 md:space-y-2">
                <div>• <strong>Empadronamiento:</strong> mínimo 1 año en el municipio</div>
                <div>• <strong>No titularidad:</strong> no ser titular de otra vivienda</div>
              </div>
              <div className="space-y-1 md:space-y-2">
                <div>• <strong>Ingresos acreditados:</strong> declaración IRPF o certificado empresa</div>
                <div>• <strong>Compromiso:</strong> permanencia mínima 1 año</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* CALCULADORA - OPTIMIZADA */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <section id="calculadora" className="h-screen snap-start flex items-center bg-gray-50 py-14 pt-16">
        <div className="max-w-4xl mx-auto px-3 w-full h-full flex flex-col">
          
          <div className="text-center mb-2">
            <h2 className="text-base md:text-lg font-bold text-gray-900">Calculadora de Impacto</h2>
          </div>

          {/* Sliders + Ratio */}
          <div className="bg-white border border-gray-200 rounded-xl p-3 mb-2">
            <div className="flex gap-3 md:gap-6">
              <div className="flex-1">
                <label className="text-[9px] md:text-xs text-gray-500">Inversión (M€)</label>
                <Slider value={[inversion]} onValueChange={([v]) => setInversion(v)} min={50} max={500} step={10} className="my-1" />
                <div className="flex justify-between text-[9px] md:text-xs text-gray-500">
                  <span>50</span>
                  <span className="font-bold text-gray-900">{inversion}</span>
                  <span>500</span>
                </div>
              </div>
              <div className="flex-1">
                <label className="text-[9px] md:text-xs text-gray-500">Alquiler (€/mes)</label>
                <Slider value={[alquiler]} onValueChange={([v]) => setAlquiler(v)} min={250} max={720} step={10} className="my-1" />
                <div className="flex justify-between text-[9px] md:text-xs text-gray-500">
                  <span>250</span>
                  <span className="font-bold text-gray-900">{alquiler}</span>
                  <span>720</span>
                </div>
              </div>
            </div>
            
            {/* Ratio esfuerzo */}
            <div className="flex gap-2 mt-2 pt-2 border-t border-gray-100">
              <div className={`flex-1 rounded p-2 text-center ${cumpleUEIndividual ? 'bg-emerald-50 border border-emerald-200' : 'bg-amber-50 border border-amber-200'}`}>
                <div className="text-[8px] md:text-[10px] text-gray-500">Individual (1 SMI)</div>
                <div className={`text-base md:text-xl font-bold ${cumpleUEIndividual ? 'text-emerald-600' : 'text-amber-600'}`}>{ratioIndividual}%</div>
                <div className="text-[8px]">UE ≤{DATOS_REALES.limiteUEIndividual}%</div>
              </div>
              <div className={`flex-1 rounded p-2 text-center ${cumpleUEHogar ? 'bg-emerald-50 border border-emerald-200' : 'bg-amber-50 border border-amber-200'}`}>
                <div className="text-[8px] md:text-[10px] text-gray-500">Hogar (2 SMI)</div>
                <div className={`text-base md:text-xl font-bold ${cumpleUEHogar ? 'text-emerald-600' : 'text-amber-600'}`}>{ratioHogar2SMI}%</div>
                <div className="text-[8px]">UE ≤{DATOS_REALES.limiteUEHogar}%</div>
              </div>
            </div>
            <div className="text-[8px] md:text-[9px] text-gray-400 text-center mt-1">
              Basado en SMI neto ~{DATOS_REALES.smi2026Neto12Pagas}€/mes equivalente
            </div>
          </div>

          {/* Pestañas */}
          <div className="flex gap-0.5 mb-2 justify-center flex-wrap">
            {[
              { id: 'inversion', label: 'Inversión' },
              { id: 'amortizacion', label: 'Retorno' },
              { id: 'plan', label: 'Plan' },
              { id: 'impacto', label: 'Impacto' },
              { id: 'zonas', label: 'Zonas' }
            ].map(t => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={`px-2 md:px-3 py-1 md:py-1.5 rounded text-[9px] md:text-xs font-medium transition-all ${
                  tab === t.id ? 'bg-rose-500 text-white' : 'bg-white text-gray-600 border'
                }`}>
                {t.label}
              </button>
            ))}
          </div>

          {/* Contenido pestañas */}
          <div className="flex-1 bg-white border border-gray-200 rounded-xl p-2 md:p-4 overflow-y-auto min-h-0">
            
            {tab === 'inversion' && (
              <div className="space-y-2 md:space-y-3">
                <div className="text-[9px] md:text-xs text-gray-500 uppercase tracking-wider">Resultados de la inversión</div>
                
                <div className="grid grid-cols-4 gap-1 md:gap-2 text-center">
                  <div className="bg-gray-50 rounded p-1.5 md:p-2">
                    <div className="text-sm md:text-xl font-bold">{viviendas.toLocaleString()}</div>
                    <div className="text-[8px] md:text-[10px] text-gray-500">viviendas</div>
                  </div>
                  <div className="bg-gray-50 rounded p-1.5 md:p-2">
                    <div className="text-sm md:text-xl font-bold">{bloques}</div>
                    <div className="text-[8px] md:text-[10px] text-gray-500">bloques</div>
                  </div>
                  <div className="bg-gray-50 rounded p-1.5 md:p-2">
                    <div className="text-sm md:text-xl font-bold">{empleos}</div>
                    <div className="text-[8px] md:text-[10px] text-gray-500">empleos</div>
                  </div>
                  <div className="bg-gray-50 rounded p-1.5 md:p-2">
                    <div className="text-sm md:text-xl font-bold">{personas.toLocaleString()}</div>
                    <div className="text-[8px] md:text-[10px] text-gray-500">personas</div>
                  </div>
                </div>
                
                <div className="text-[9px] md:text-xs text-gray-500 uppercase tracking-wider">Ahorro vs construcción tradicional (~100.000€/vivienda)</div>
                <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-2 md:p-3 text-center">
                  <div className="text-xl md:text-3xl font-bold text-emerald-600">{(ahorroTotal / 1000000).toFixed(0)}M€</div>
                  <div className="text-[9px] md:text-xs text-gray-600">de ahorro en costes de construcción</div>
                </div>
                
                <div className="bg-gray-50 border rounded-xl p-2 md:p-3 relative overflow-hidden">
                  <div className="text-[8px] md:text-[10px] text-gray-400 uppercase mb-1">Con ese ahorro se podría financiar</div>
                  <div className="relative h-8 md:h-12">
                    <div className={`absolute inset-0 flex items-center gap-2 transition-all duration-500 ${itemDinamico === 0 ? 'opacity-100' : 'opacity-0'}`}>
                      <Stethoscope className="w-4 h-4 md:w-6 md:h-6 text-rose-500" />
                      <div>
                        <div className="text-xs md:text-lg font-bold">{Math.floor(ahorroTotal / 200000000).toLocaleString()} hospitales nuevos</div>
                        <div className="text-[8px] md:text-xs text-gray-500">a 200M€ cada uno</div>
                      </div>
                    </div>
                    <div className={`absolute inset-0 flex items-center gap-2 transition-all duration-500 ${itemDinamico === 1 ? 'opacity-100' : 'opacity-0'}`}>
                      <GraduationCap className="w-4 h-4 md:w-6 md:h-6 text-rose-500" />
                      <div>
                        <div className="text-xs md:text-lg font-bold">{Math.floor(ahorroTotal / 15000000).toLocaleString()} colegios públicos</div>
                        <div className="text-[8px] md:text-xs text-gray-500">a 15M€ cada uno</div>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-center gap-1.5 mt-1">
                    <div className={`w-1.5 h-1.5 rounded-full ${itemDinamico === 0 ? 'bg-rose-500' : 'bg-gray-300'}`} />
                    <div className={`w-1.5 h-1.5 rounded-full ${itemDinamico === 1 ? 'bg-rose-500' : 'bg-gray-300'}`} />
                  </div>
                </div>
                
                <div className="bg-rose-50 border border-rose-100 rounded-xl p-2 md:p-3">
                  <div className="flex items-center gap-1.5 mb-1">
                    <ShoppingBag className="w-3 h-3 md:w-4 md:h-4 text-rose-500" />
                    <span className="text-[9px] md:text-xs font-medium text-rose-600">Y ADEMÁS, se inyecta en la economía:</span>
                  </div>
                  <div className="text-center">
                    <div className="text-lg md:text-2xl font-bold text-gray-900">{(comparaciones.ahorroFamiliasAnual / 1000000).toFixed(0)}M€/año</div>
                    <div className="text-[9px] md:text-xs text-gray-600">en consumo por el ahorro de las familias</div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'amortizacion' && (
              <div className="space-y-2 md:space-y-3">
                <div className="text-[9px] md:text-xs text-gray-500 uppercase tracking-wider">Recuperación de la inversión</div>
                <div className="grid grid-cols-2 gap-2 md:gap-3">
                  <div className="bg-gray-50 rounded-lg p-2 md:p-4 text-center">
                    <div className="text-xl md:text-3xl font-bold">{anosAmort.toFixed(1)} años</div>
                    <div className="text-[9px] md:text-xs text-gray-500">de amortización</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-2 md:p-4 text-center">
                    <div className="text-xl md:text-3xl font-bold">{(ingresosAnuales / 1000000).toFixed(1)}M€</div>
                    <div className="text-[9px] md:text-xs text-gray-500">ingresos anuales</div>
                  </div>
                </div>
                
                <div className="bg-rose-50 border border-rose-100 rounded-xl p-2 md:p-4">
                  <div className="text-center">
                    <div className="text-[9px] md:text-xs text-rose-600 font-medium">Ingresos puros tras amortización</div>
                    <div className="text-xl md:text-3xl font-bold mb-1">{(ingresosAnuales / 1000000).toFixed(1)}M€/año</div>
                    <div className="text-[9px] md:text-xs text-gray-500">
                      = {viviendas.toLocaleString()} viviendas × {alquiler}€ × 12 meses
                    </div>
                    <div className="mt-2 md:mt-3 pt-2 md:pt-3 border-t border-rose-200">
                      <div className="text-[10px] md:text-sm text-gray-700">
                        Total vida útil ({VIDA_UTIL} años): <strong className="text-gray-900">{comparaciones.ingresosPurosTotales}MM€</strong>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 md:space-y-2">
                  <div className="bg-gray-50 rounded-lg p-2 md:p-3 border">
                    <div className="text-[10px] md:text-sm text-gray-700">
                      <strong className="text-gray-900">Activo permanente:</strong> las viviendas siguen siendo públicas para siempre
                    </div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-2 md:p-3 border">
                    <div className="text-[10px] md:text-sm text-gray-700">
                      <strong className="text-gray-900">No es subsidio:</strong> inversión que se recupera y genera plusvalía
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'plan' && (
              <div className="space-y-2 md:space-y-3">
                <div className="text-[9px] md:text-xs text-gray-500 uppercase tracking-wider">Plan de ejecución</div>
                <div className="space-y-1 md:space-y-2">
                  {fases.map((f, i) => (
                    <div key={i} className={`rounded-lg p-2 md:p-3 ${i === 0 ? 'bg-rose-50 border border-rose-100' : 'bg-gray-50 border'}`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] md:text-xs font-medium ${i === 0 ? 'text-rose-600' : 'text-gray-700'}`}>{f.nombre}</span>
                          <span className="text-[9px] md:text-xs text-gray-400 hidden md:block">{f.periodo}</span>
                        </div>
                        <div className="flex gap-3 md:gap-4 text-[9px] md:text-xs">
                          <span><strong>{f.viv.toLocaleString()}</strong> viv</span>
                          <span><strong>{f.prov}</strong> prov</span>
                        </div>
                      </div>
                      <div className="text-[9px] md:text-[10px] text-gray-500 hidden md:block">{f.desc}</div>
                    </div>
                  ))}
                </div>
                
                <div className="bg-gray-50 rounded-lg p-2 md:p-3 border text-[10px] md:text-xs text-gray-600">
                  <strong>CIM Piloto:</strong> 1 bloque de 48 viviendas para validación normativa y técnica.
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-gray-50 rounded-lg p-2 md:p-3 text-center border">
                    <div className="text-lg md:text-xl font-bold">{viviendas.toLocaleString()}</div>
                    <div className="text-[9px] md:text-xs text-gray-500">viviendas totales</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-2 md:p-3 text-center border">
                    <div className="text-lg md:text-xl font-bold">48 meses</div>
                    <div className="text-[9px] md:text-xs text-gray-500">ejecución completa</div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'impacto' && (
              <div className="space-y-2 md:space-y-3">
                <div className="text-[9px] md:text-xs text-gray-500 uppercase tracking-wider">Inyección Directa a la Economía Real</div>
                <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-2 md:p-4">
                  <p className="text-[10px] md:text-sm text-gray-700 mb-2">
                    Bajar el alquiler de 800€ a 350€ transforma la economía. Pasamos de modelo rentista a productivo.
                  </p>
                  <div className="bg-white rounded-lg p-2 md:p-3 border border-emerald-200 text-center">
                    <div className="text-xl md:text-3xl font-bold text-emerald-600">+475M€/año</div>
                    <div className="text-[9px] md:text-xs text-gray-600">inyectados en comercio local, hostelería y servicios</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-gray-50 rounded-lg p-2 md:p-3 text-center border">
                    <Users className="w-4 h-4 md:w-5 md:h-5 text-rose-500 mx-auto mb-1" />
                    <div className="text-lg md:text-xl font-bold">{empleos}</div>
                    <div className="text-[9px] md:text-xs text-gray-500">empleos directos</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-2 md:p-3 text-center border">
                    <Heart className="w-4 h-4 md:w-5 md:h-5 text-rose-500 mx-auto mb-1" />
                    <div className="text-lg md:text-xl font-bold">{personas.toLocaleString()}</div>
                    <div className="text-[9px] md:text-xs text-gray-500">personas alojadas</div>
                  </div>
                </div>

                <div className="bg-gray-50 border rounded-xl p-2 md:p-3">
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <ShoppingBag className="w-3 h-3 md:w-4 md:h-4 text-emerald-600" />
                    <span className="text-[10px] md:text-sm font-medium text-gray-900">Impacto economía real</span>
                  </div>
                  <div className="text-[10px] md:text-sm text-gray-700 mb-1.5">
                    {viviendas.toLocaleString()} familias inyectarán <strong className="text-emerald-700">{(comparaciones.ahorroFamiliasAnual / 1000000).toFixed(0)}M€/año</strong>
                  </div>
                  <div className="grid grid-cols-3 gap-1 text-[9px] md:text-xs">
                    {['Comercio local', 'Hostelería', 'Servicios'].map(s => (
                      <div key={s} className="bg-white rounded p-1.5 md:p-2 text-center border">{s}</div>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="bg-gray-50 rounded-lg p-2 md:p-3 border text-[10px] md:text-sm">
                    Atiende al <strong>{comparaciones.porcentajeDemanda}%</strong> de los 3,1M hogares críticos
                  </div>
                  <div className="bg-gray-50 rounded-lg p-2 md:p-3 border text-[10px] md:text-sm">
                    Parque social +<strong>{comparaciones.aumentoParqueSocial}%</strong>
                    <span className="text-gray-500"> (actual 2,5% vs 9,5% UE vs 30% Holanda)</span>
                  </div>
                </div>
              </div>
            )}

            {tab === 'zonas' && (
              <div className="space-y-2 md:space-y-3">
                <div className="text-[9px] md:text-xs text-gray-500 uppercase tracking-wider">Provincias con mayor crisis de alquiler</div>
                
                <div className="flex gap-1 overflow-x-auto pb-1 justify-center flex-wrap">
                  {distribucionProvincias.map((p, i) => (
                    <button key={i} onClick={() => setProvinciaSelect(i)}
                      className={`px-2 py-1 rounded text-[9px] md:text-xs whitespace-nowrap ${provinciaSelect === i ? 'bg-rose-500 text-white' : 'bg-gray-100 text-gray-600'}`}>
                      {p.nombre}
                    </button>
                  ))}
                </div>

                <div className="bg-gray-50 rounded-xl p-2 md:p-3 border">
                  <div className="flex items-center gap-1.5 mb-2">
                    <MapPin className="w-3 h-3 md:w-4 md:h-4 text-gray-400" />
                    <span className="font-medium text-xs md:text-sm">{distribucionProvincias[provinciaSelect].nombre}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 md:gap-2 mb-2">
                    <div className="bg-white rounded p-1.5 md:p-2 text-center border">
                      <div className="text-base md:text-xl font-bold">{distribucionProvincias[provinciaSelect].alquilerEuros}€</div>
                      <div className="text-[8px] md:text-[10px] text-gray-500">alquiler medio/mes (70m²)</div>
                    </div>
                    <div className="bg-white rounded p-1.5 md:p-2 text-center border">
                      <div className="text-base md:text-xl font-bold text-red-500">+{distribucionProvincias[provinciaSelect].subida}%</div>
                      <div className="text-[8px] md:text-[10px] text-gray-500">subida últimos años</div>
                    </div>
                  </div>
                  
                  <div className="bg-emerald-50 rounded-lg p-2 border border-emerald-100 mb-2">
                    <div className="text-[9px] md:text-xs text-emerald-700 font-medium mb-1">Impacto económico local</div>
                    <div className="text-[10px] md:text-sm text-gray-700">
                      <strong>{distribucionProvincias[provinciaSelect].families.toLocaleString()} familias</strong> con alquiler asequible
                    </div>
                    <div className="text-[10px] md:text-sm text-gray-700">
                      <strong className="text-emerald-600">{(distribucionProvincias[provinciaSelect].inyeccionLocal / 1000000).toFixed(1)}M€/año</strong> inyectados
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 text-center">
                    <div className="bg-white rounded p-1.5 border">
                      <div className="text-sm md:text-base font-bold">{distribucionProvincias[provinciaSelect].personas.toLocaleString()}</div>
                      <div className="text-[8px] text-gray-500">personas</div>
                    </div>
                    <div className="bg-white rounded p-1.5 border">
                      <div className="text-sm md:text-base font-bold">{distribucionProvincias[provinciaSelect].families.toLocaleString()}</div>
                      <div className="text-[8px] text-gray-500">familias</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* FUENTES */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <section id="fuentes" className="h-screen snap-start flex items-center bg-white py-14 md:py-16">
        <div className="max-w-3xl mx-auto px-4 w-full">
          <h2 className="text-base md:text-lg font-bold text-gray-900 mb-3 md:mb-4">Fuentes de datos oficiales</h2>
          
          <div className="space-y-2 md:space-y-3 text-[10px] md:text-xs text-gray-600">
            <div className="bg-gray-50 rounded-lg p-2 md:p-3 border">
              <div className="font-medium text-gray-900 mb-1">Eurostat - Housing cost overburden rate</div>
              <ul className="space-y-0.5 list-disc list-inside text-[9px] md:text-xs">
                <li>% personas/hogares que gastan &gt;40% renta en vivienda</li>
                <li>Por país, año, tipo de hogar (incluye jóvenes)</li>
                <li>Dataset: <span className="text-gray-500 font-mono">ilc_lvho07e</span></li>
              </ul>
              <a href="https://ec.europa.eu/eurostat/databrowser/product/page/ilc_lvho07e" target="_blank" rel="noopener noreferrer" className="text-rose-500 hover:underline mt-1 inline-block text-[9px] md:text-xs">ec.europa.eu/eurostat/databrowser/ilc_lvho07e</a>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-2 md:p-3 border">
              <div className="font-medium text-gray-900 mb-1">Eurostat - Salarios Mínimos (SMI) UE</div>
              <ul className="space-y-0.5 list-disc list-inside text-[9px] md:text-xs">
                <li>Salarios mínimos mensuales por país en €</li>
                <li>Dataset: <span className="text-gray-500 font-mono">earn_mw_cur</span></li>
              </ul>
              <a href="https://ec.europa.eu/eurostat/databrowser/view/earn_mw_cur/default/table?lang=en" target="_blank" rel="noopener noreferrer" className="text-rose-500 hover:underline mt-1 inline-block text-[9px] md:text-xs">ec.europa.eu/eurostat/databrowser/earn_mw_cur</a>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-2 md:p-3 border">
              <div className="font-medium text-gray-900 mb-1">INE - Instituto Nacional de Estadística</div>
              <ul className="space-y-0.5 list-disc list-inside text-[9px] md:text-xs">
                <li>Encuesta de Condiciones de Vida 2024</li>
                <li>Jóvenes emancipados (EPA)</li>
              </ul>
              <a href="https://www.ine.es" target="_blank" rel="noopener noreferrer" className="text-rose-500 hover:underline mt-1 inline-block text-[9px] md:text-xs">www.ine.es</a>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-2 md:p-3 border">
              <div className="font-medium text-gray-900 mb-1">BOE - SMI España 2026</div>
              <ul className="space-y-0.5 list-disc list-inside text-[9px] md:text-xs">
                <li>SMI 2025: 1.184€/mes</li>
                <li>SMI 2026: 1.221€/mes (desde enero)</li>
              </ul>
              <a href="https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-3815" target="_blank" rel="noopener noreferrer" className="text-rose-500 hover:underline mt-1 inline-block text-[9px] md:text-xs">BOE-A-2026-3815</a>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-2 md:p-3 border">
              <div className="font-medium text-gray-900 mb-1">Idealista (Q1 2025)</div>
              <ul className="space-y-0.5 list-disc list-inside text-[9px] md:text-xs">
                <li>Precio medio alquiler €/m² por provincia</li>
                <li>Evolución precios alquiler últimos años</li>
              </ul>
              <a href="https://www.idealista.com/informes-precio-vivienda" target="_blank" rel="noopener noreferrer" className="text-rose-500 hover:underline mt-1 inline-block text-[9px] md:text-xs">idealista.com/informes-precio-vivienda</a>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-2 md:p-3 border">
              <div className="font-medium text-gray-900 mb-1">Banco de España</div>
              <ul className="space-y-0.5 list-disc list-inside text-[9px] md:text-xs">
                <li>Informe mercado vivienda 2024</li>
                <li>Evolución precios inmobiliarios</li>
              </ul>
              <a href="https://www.bde.es" target="_blank" rel="noopener noreferrer" className="text-rose-500 hover:underline mt-1 inline-block text-[9px] md:text-xs">www.bde.es</a>
            </div>
          </div>
          
          <p className="text-[9px] md:text-[10px] text-gray-400 mt-3 md:mt-4">
            Todos los datasets de Eurostat pueden exportarse en CSV/TSV/JSON desde la pestaña "Download". 
            Datos actualizados a 2024-2026.
          </p>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* CTA */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <section className="h-screen snap-start flex items-center bg-rose-500 text-white py-14 md:py-16">
        <div className="max-w-3xl mx-auto px-4 text-center w-full">
          <h2 className="text-xl md:text-3xl font-bold mb-2 md:mb-3">Alquiler social con retorno perpetuo</h2>
          <p className="text-xs md:text-base text-rose-100 mb-4 md:mb-6">Inversión que combate la especulación y ofrece hogar a familias trabajadoras.</p>
          <div className="flex justify-center gap-2 md:gap-3 flex-wrap">
            <Button size="lg" className="bg-white text-rose-600 hover:bg-gray-100 px-4 md:px-6 text-xs md:text-sm">Descargar dossier</Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 px-4 md:px-6 text-xs md:text-sm">
              <Phone className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" /> Solicitar reunión
            </Button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-gray-900 text-white py-4 md:py-6 snap-start">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-1 md:mb-2">
            <div className="w-5 h-5 md:w-6 md:h-6 bg-rose-500 rounded flex items-center justify-center">
              <Home className="w-2.5 h-2.5 md:w-3 md:h-3" />
            </div>
            <span className="font-medium text-xs md:text-sm">Plan Nacional de Vivienda Asequible</span>
          </div>
          <div className="text-[10px] md:text-xs text-gray-500">
            Vivienda pública en alquiler • Inversión con retorno • Combate a la especulación
          </div>
        </div>
      </footer>
    </div>
  )
}
