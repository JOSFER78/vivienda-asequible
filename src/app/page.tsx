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
  Calculator,
  PiggyBank
} from 'lucide-react'

// ═══════════════════════════════════════════════════════════════════
// DATOS ACTUALIZADOS 2024-2025 CON FUENTES
// ═══════════════════════════════════════════════════════════════════

const DATOS_REALES = {
  // SMI España 2025 (BOE-A-2026-3815 - enero 2026)
  smi2026: 1221, // €/mes - nuevo SMI desde enero 2026
  smi2025: 1184, // €/mes - hasta diciembre 2025
  
  // Alquiler medio España (Idealista Q1 2025)
  precioAlquilerMedio: 13.2, // €/m² - nuevo máximo histórico
  alquiler70m2: 924, // €/mes para 70m²
  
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
  jovenesEmancipados: 44.5, // % jóvenes 18-34 años emancipados (nuevo mínimo histórico)
  
  // Datos de emancipación juvenil (CJE 2024)
  esfuerzoSalarialJoven: 92, // % del sueldo neto para vivir solo
  esfuerzoSalarialUE: 20.3, // % media UE
  smi14Pagas: 1134, // €/mes en 14 pagas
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
  limiteUEIndividual: 20, // % máximo recomendado para una persona sola
  limiteUEHogar: 30, // % máximo recomendado para un hogar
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
  
  // Animación dinámica de items cada 4 segundos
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
  
  // Cálculos de ratio individual vs hogar
  const ratioIndividual = useMemo(() => ((alquiler / DATOS_REALES.smi2026) * 100).toFixed(1), [alquiler])
  const ratioHogar2SMI = useMemo(() => ((alquiler / (DATOS_REALES.smi2026 * 2)) * 100).toFixed(1), [alquiler])
  const cumpleUEIndividual = useMemo(() => parseFloat(ratioIndividual) <= DATOS_REALES.limiteUEIndividual, [ratioIndividual])
  const cumpleUEHogar = useMemo(() => parseFloat(ratioHogar2SMI) <= DATOS_REALES.limiteUEHogar, [ratioHogar2SMI])
  
  const comparaciones = useMemo(() => ({
    ahorroVsTradicional: (ahorroTotal / 1000000).toFixed(0),
    porcentajeDemanda: ((viviendas / (DATOS_REALES.hogares40PorCiento * 1000000)) * 100).toFixed(2),
    aumentoParqueSocial: ((viviendas / DATOS_REALES.parqueViviendaEspaña) * 100).toFixed(2),
    ratioIngresosAlquiler: ((alquiler / DATOS_REALES.smi2026) * 100).toFixed(0),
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
      alquilerEuros: Math.round(p.alquiler * 70), // 70m²
      viviendas: viviendasPorProvincia,
      familias: viviendasPorProvincia,
      personas: Math.floor(viviendasPorProvincia * 2.5),
      ahorroFamilias: viviendasPorProvincia * (Math.round(p.alquiler * 70) - alquiler) * 12,
      inyeccionLocal: viviendasPorProvincia * (Math.round(p.alquiler * 70) - alquiler) * 12 * 1.6,
    }))
  }, [viviendas, alquiler])

  // Función para navegar a secciones
  const scrollToSection = (id: string) => {
    setMenuOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="h-screen overflow-y-scroll snap-y snap-mandatory bg-white">
      
      {/* HEADER - FIJO */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-rose-500 rounded-lg flex items-center justify-center">
              <Home className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="font-bold text-gray-900 text-sm">Plan Nacional de Vivienda Asequible</div>
              <div className="text-[10px] text-gray-500 hidden sm:block">Vivienda Pública de Transición</div>
            </div>
          </div>
          
          {/* Navegación Desktop */}
          <nav className="hidden md:flex items-center gap-6 text-xs text-gray-600">
            <button onClick={() => scrollToSection('problema')} className="hover:text-gray-900 transition">Problema</button>
            <button onClick={() => scrollToSection('solucion')} className="hover:text-gray-900 transition">Solución</button>
            <button onClick={() => scrollToSection('suelo')} className="hover:text-gray-900 transition">Suelo</button>
            <button onClick={() => scrollToSection('calculadora')} className="hover:text-gray-900 transition">Calculadora</button>
            <button onClick={() => scrollToSection('fuentes')} className="hover:text-gray-900 transition">Fuentes</button>
          </nav>
          
          {/* Botón Dossier Desktop */}
          <Button size="sm" className="hidden md:flex bg-rose-500 hover:bg-rose-600 text-white h-8 text-xs px-4">
            Descargar dossier
          </Button>

          {/* Menú Hamburguesa Móvil */}
          <button 
            className="md:hidden p-2 text-gray-600 hover:text-gray-900"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Menú Móvil Desplegable */}
        {menuOpen && (
          <div className="md:hidden bg-white border-t border-gray-200 py-3 px-4 space-y-2">
            <button onClick={() => scrollToSection('problema')} className="block w-full text-left py-2 text-sm text-gray-600 hover:text-gray-900">Problema</button>
            <button onClick={() => scrollToSection('solucion')} className="block w-full text-left py-2 text-sm text-gray-600 hover:text-gray-900">Solución</button>
            <button onClick={() => scrollToSection('suelo')} className="block w-full text-left py-2 text-sm text-gray-600 hover:text-gray-900">Suelo</button>
            <button onClick={() => scrollToSection('calculadora')} className="block w-full text-left py-2 text-sm text-gray-600 hover:text-gray-900">Calculadora</button>
            <button onClick={() => scrollToSection('fuentes')} className="block w-full text-left py-2 text-sm text-gray-600 hover:text-gray-900">Fuentes</button>
            <Button size="sm" className="w-full bg-rose-500 hover:bg-rose-600 text-white mt-2">Descargar dossier</Button>
          </div>
        )}
      </header>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* HERO - SNAP SECTION */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <section id="hero" className="h-screen snap-start flex items-center bg-gradient-to-b from-gray-50 via-white to-gray-50 pt-14">
        <div className="max-w-4xl mx-auto px-4 py-6 w-full">
          
          {/* Badge + Título */}
          <div className="text-center mb-6">
            <Badge className="bg-red-500 text-white text-xs px-4 py-1 mb-3 animate-pulse">
              URGENCIA: 92% del sueldo a alquiler vs 20% media UE
            </Badge>
            <h1 className="text-2xl md:text-4xl font-bold text-gray-900 mb-2">
              Plan Nacional de <span className="text-rose-500">Vivienda Asequible</span>
            </h1>
            <p className="text-sm md:text-base text-gray-600">Estudios 38m² y Apartamentos 64m². Hogares con 1-2 SMI.</p>
          </div>

          {/* 4 datos clave */}
          <div className="grid grid-cols-4 gap-2 md:gap-3 mb-6 text-center">
            <div className="bg-white rounded-lg p-2 md:p-3 shadow-sm border border-gray-100">
              <div className="text-lg md:text-2xl font-bold text-red-500">92%</div>
              <div className="text-[9px] md:text-xs text-gray-500">Esfuerzo joven</div>
            </div>
            <div className="bg-white rounded-lg p-2 md:p-3 shadow-sm border border-gray-100">
              <div className="text-lg md:text-2xl font-bold text-red-500">2,5%</div>
              <div className="text-[9px] md:text-xs text-gray-500">Vivienda social</div>
            </div>
            <div className="bg-white rounded-lg p-2 md:p-3 shadow-sm border border-gray-100">
              <div className="text-lg md:text-2xl font-bold text-gray-700">1.221€</div>
              <div className="text-[9px] md:text-xs text-gray-500">SMI 2026</div>
            </div>
            <div className="bg-white rounded-lg p-2 md:p-3 shadow-sm border border-gray-100">
              <div className="text-lg md:text-2xl font-bold text-gray-700">44,5%</div>
              <div className="text-[9px] md:text-xs text-gray-500">Jóvenes emancipados</div>
            </div>
          </div>

          {/* Solución compacta */}
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 md:p-6 mb-6">
            <div className="grid grid-cols-3 gap-3 md:gap-4 text-center">
              <div>
                <div className="text-xl md:text-2xl font-bold text-rose-500">350€/mes</div>
                <div className="text-[10px] md:text-xs text-gray-500">Alquiler asequible</div>
              </div>
              <div>
                <div className="text-xl md:text-2xl font-bold text-gray-900">28.000€</div>
                <div className="text-[10px] md:text-xs text-gray-500">Coste unidad</div>
              </div>
              <div>
                <div className="text-xl md:text-2xl font-bold text-gray-900">10 sem</div>
                <div className="text-[10px] md:text-xs text-gray-500">Ejecución</div>
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="flex justify-center gap-3">
            <Button 
              className="bg-rose-500 hover:bg-rose-600 text-white px-6"
              onClick={() => scrollToSection('calculadora')}
            >
              Calcular <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
            <Button 
              variant="outline"
              onClick={() => scrollToSection('problema')}
            >
              Ver datos
            </Button>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* PROBLEMA - SNAP SECTION */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <section id="problema" className="min-h-screen snap-start flex items-center bg-gray-50 py-14 pt-20">
        <div className="max-w-4xl mx-auto px-4 w-full">
          <div className="text-center mb-4">
            <h2 className="text-xl md:text-2xl font-bold text-gray-900">La crisis de vivienda en datos</h2>
          </div>

          {/* Pestañas */}
          <div className="flex gap-1 mb-4 justify-center flex-wrap">
            {[
              { id: 'esfuerzo', label: 'Esfuerzo salarial' },
              { id: 'social', label: 'Vivienda social' },
              { id: 'habitaciones', label: 'Hab. compartidas' }
            ].map(t => (
              <button
                key={t.id}
                onClick={() => setTabProblema(t.id)}
                className={`px-4 py-2 rounded-lg text-xs md:text-sm font-medium transition-all ${
                  tabProblema === t.id 
                    ? 'bg-gray-900 text-white' 
                    : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Contenido */}
          <div className="bg-white border border-gray-200 rounded-xl p-4 md:p-6">
            {tabProblema === 'esfuerzo' && (
              <div className="space-y-4">
                <p className="text-xs md:text-sm text-gray-600 text-center">
                  Mientras la UE recomienda ≤30% del ingreso para vivienda, en España un joven destina el <strong className="text-red-600">92%</strong>.
                </p>
                
                <div className="grid grid-cols-2 gap-3 md:gap-4">
                  <div className="bg-red-50 border border-red-100 rounded-lg p-3 md:p-4 text-center">
                    <div className="text-2xl md:text-3xl font-bold text-red-500">92%</div>
                    <div className="text-xs md:text-sm text-gray-600">España (joven solo)</div>
                    <div className="text-[9px] md:text-[10px] text-gray-400">CJE 2024</div>
                  </div>
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 md:p-4 text-center">
                    <div className="text-2xl md:text-3xl font-bold text-emerald-600">20,3%</div>
                    <div className="text-xs md:text-sm text-gray-600">Media UE (joven)</div>
                    <div className="text-[9px] md:text-[10px] text-gray-400">Eurostat</div>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="text-[10px] md:text-xs text-gray-500 mb-2">Ratio Hogar (UE recomienda ≤30%):</div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="bg-red-50 border border-red-100 rounded p-2 md:p-3 text-center">
                      <div className="text-lg md:text-xl font-bold text-red-500">35,2%</div>
                      <div className="text-[9px] md:text-[10px] text-gray-600">España</div>
                    </div>
                    <div className="bg-gray-50 border rounded p-2 md:p-3 text-center">
                      <div className="text-lg md:text-xl font-bold text-gray-700">22,5%</div>
                      <div className="text-[9px] md:text-[10px] text-gray-600">Media UE</div>
                    </div>
                    <div className="bg-emerald-50 border border-emerald-200 rounded p-2 md:p-3 text-center">
                      <div className="text-lg md:text-xl font-bold text-emerald-600">19,2%</div>
                      <div className="text-[9px] md:text-[10px] text-gray-600">Holanda</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tabProblema === 'social' && (
              <div className="space-y-4">
                <p className="text-xs md:text-sm text-gray-600 text-center">
                  España tiene el <strong className="text-red-600">parque de vivienda social más bajo de la UE</strong>.
                </p>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                  <div className="bg-red-50 border border-red-100 rounded-lg p-3 text-center">
                    <div className="text-xl md:text-2xl font-bold text-red-500">2,5%</div>
                    <div className="text-[10px] md:text-xs text-gray-600">España</div>
                  </div>
                  <div className="bg-gray-50 border rounded-lg p-3 text-center">
                    <div className="text-xl md:text-2xl font-bold text-gray-700">9,5%</div>
                    <div className="text-[10px] md:text-xs text-gray-600">Media UE</div>
                  </div>
                  <div className="bg-gray-50 border rounded-lg p-3 text-center">
                    <div className="text-xl md:text-2xl font-bold text-gray-700">17%</div>
                    <div className="text-[10px] md:text-xs text-gray-600">Francia</div>
                  </div>
                  <div className="bg-gray-50 border rounded-lg p-3 text-center">
                    <div className="text-xl md:text-2xl font-bold text-gray-700">24%</div>
                    <div className="text-[10px] md:text-xs text-gray-600">Austria</div>
                  </div>
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-center col-span-2 md:col-span-1">
                    <div className="text-xl md:text-2xl font-bold text-emerald-600">30%</div>
                    <div className="text-[10px] md:text-xs text-gray-600">Holanda</div>
                  </div>
                </div>
              </div>
            )}

            {tabProblema === 'habitaciones' && (
              <div className="space-y-4">
                <p className="text-xs md:text-sm text-gray-600 text-center">
                  Ante la imposibilidad de acceder a un piso, muchos optan por <strong>compartir habitación</strong>.
                </p>
                <div className="grid grid-cols-2 gap-3 md:gap-4">
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 md:p-4 text-center">
                    <div className="text-xl md:text-2xl font-bold text-amber-600">350-500€</div>
                    <div className="text-xs md:text-sm text-gray-600">España</div>
                    <div className="text-[9px] md:text-[10px] text-gray-400">hab. compartida/mes</div>
                  </div>
                  <div className="bg-gray-50 border rounded-lg p-3 md:p-4 text-center">
                    <div className="text-xl md:text-2xl font-bold text-gray-700">150-250€</div>
                    <div className="text-xs md:text-sm text-gray-600">Alemania/Francia</div>
                    <div className="text-[9px] md:text-[10px] text-gray-400">hab. compartida/mes</div>
                  </div>
                </div>
                <p className="text-[10px] md:text-xs text-gray-500 text-center">
                  El plan ofrece <strong>vivienda independiente</strong> por el mismo precio que compartir habitación en España.
                </p>
              </div>
            )}
          </div>

          <div className="text-center mt-3">
            <a href="https://ec.europa.eu/eurostat/databrowser/product/page/ilc_lvho07e" target="_blank" rel="noopener noreferrer" className="text-[10px] md:text-xs text-rose-500 hover:underline">
              Fuente: Eurostat ilc_lvho07e
            </a>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* SOLUCIÓN - SNAP SECTION */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <section id="solucion" className="min-h-screen snap-start flex items-center bg-white py-14 pt-20">
        <div className="max-w-5xl mx-auto px-4 w-full">
          <div className="text-center mb-6">
            <Badge className="bg-rose-50 text-rose-600 mb-2 text-xs">CIM Modular</Badge>
            <h2 className="text-xl md:text-2xl font-bold text-gray-900">Estudios y Apartamentos</h2>
            <p className="text-xs md:text-sm text-gray-600">Vivienda Pública de Transición. Estudios de 38m² y apartamentos de 64m².</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-6 items-start">
            
            {/* Imagen principal */}
            <div className="relative rounded-2xl overflow-hidden shadow-lg border border-gray-200">
              <img src="/images/fachada-edificio.jpg" alt="Edificio de alquiler social" className="w-full" />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3 md:p-4">
                <div className="flex justify-between items-center text-white">
                  <div>
                    <div className="font-bold text-sm md:text-base">48 unidades (estudios y apartamentos)</div>
                    <div className="text-[10px] md:text-xs text-gray-300">2.800m² terreno • 6 plantas • 10 semanas</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm md:text-lg font-bold text-rose-400">Inversión: 1,3M€</div>
                    <div className="text-[10px] md:text-xs text-gray-300">Alquiler desde 350€</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Detalles */}
            <div className="space-y-4">
              <div className="rounded-xl overflow-hidden shadow border border-gray-200">
                <img src="/images/interior-render.jpg" alt="Interior Vivienda de Transición" className="w-full" />
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <div className="flex items-center gap-2 bg-gray-50 rounded-lg p-3 border border-gray-100">
                  <Clock className="w-4 h-4 text-rose-500" />
                  <span className="text-xs text-gray-700">10 semanas ejecución</span>
                </div>
                <div className="flex items-center gap-2 bg-gray-50 rounded-lg p-3 border border-gray-100">
                  <TreePine className="w-4 h-4 text-rose-500" />
                  <span className="text-xs text-gray-700">Bajo impacto ambiental</span>
                </div>
                <div className="flex items-center gap-2 bg-gray-50 rounded-lg p-3 border border-gray-100">
                  <Building2 className="w-4 h-4 text-rose-500" />
                  <span className="text-xs text-gray-700">Obra civil mínima</span>
                </div>
                <div className="flex items-center gap-2 bg-gray-50 rounded-lg p-3 border border-gray-100">
                  <Sparkles className="w-4 h-4 text-rose-500" />
                  <span className="text-xs text-gray-700">Certificación A+++</span>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                <h3 className="font-medium text-sm text-gray-900 mb-2">Calidades estándar incluidas</h3>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-gray-600">
                  <span>• Suelo tarima AC5</span>
                  <span>• Ventanas PVC térmicas</span>
                  <span>• Cocina equipada A+++</span>
                  <span>• Calefacción A+++</span>
                  <span>• Mobiliario modular</span>
                  <span>• Certificación energética A</span>
                </div>
              </div>

              {/* Tipologías */}
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-rose-50 border border-rose-200 rounded-lg p-3 text-center">
                  <div className="text-sm font-bold text-rose-600">Estudio</div>
                  <div className="text-[10px] text-gray-600">28m² + 6m² trastero + 4m² terraza</div>
                  <div className="text-[9px] text-gray-400">= 38m² totales</div>
                </div>
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-center">
                  <div className="text-sm font-bold text-emerald-600">Apartamento</div>
                  <div className="text-[10px] text-gray-600">50m² + 8m² trastero + 6m² terraza</div>
                  <div className="text-[9px] text-gray-400">= 64m² totales</div>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-gray-100 rounded-lg p-2 text-center">
                  <div className="text-xs font-bold text-gray-700">A+++</div>
                  <div className="text-[9px] text-gray-500">Cert. energética</div>
                </div>
                <div className="bg-gray-100 rounded-lg p-2 text-center">
                  <div className="text-xs font-bold text-gray-700">10 años</div>
                  <div className="text-[9px] text-gray-500">Garantía</div>
                </div>
                <div className="bg-gray-100 rounded-lg p-2 text-center">
                  <div className="text-xs font-bold text-gray-700">CTE</div>
                  <div className="text-[9px] text-gray-500">Cumple normativa</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* COMPARATIVA TÉCNICA - SNAP SECTION */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <section className="min-h-screen snap-start flex items-center bg-gray-50 py-14 pt-20">
        <div className="max-w-5xl mx-auto px-4 w-full">
          <div className="text-center mb-4">
            <Badge className="bg-gray-100 text-gray-700 mb-2 text-xs">Comparativa Técnica</Badge>
          </div>

          {/* Tabla comparativa */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden mb-4">
            <div className="grid grid-cols-3 gap-0 text-xs md:text-sm">
              <div className="bg-gray-100 p-2 md:p-3 font-medium text-gray-700 border-b border-gray-200">Característica</div>
              <div className="bg-gray-100 p-2 md:p-3 font-medium text-gray-700 border-b border-gray-200 text-center">CIM Modular</div>
              <div className="bg-gray-100 p-2 md:p-3 font-medium text-gray-700 border-b border-gray-200 text-center">Construcción tradicional</div>
              
              <div className="p-2 md:p-3 border-b border-gray-100 font-medium text-gray-700 bg-gray-50">Estructura</div>
              <div className="p-2 md:p-3 border-b border-gray-100 text-center text-gray-600">Contenedor marino certificado</div>
              <div className="p-2 md:p-3 border-b border-gray-100 text-center text-gray-600">Hormigón armado / Bloque</div>
              
              <div className="p-2 md:p-3 border-b border-gray-100">Aislamiento térmico</div>
              <div className="p-2 md:p-3 border-b border-gray-100 text-center text-gray-600">Poliuretano 100mm (R=5,2)</div>
              <div className="p-2 md:p-3 border-b border-gray-100 text-center text-gray-600">Ladrillo + EPS (R=3,5)</div>
              
              <div className="p-2 md:p-3 border-b border-gray-100">Certificación energética</div>
              <div className="p-2 md:p-3 border-b border-gray-100 text-center text-gray-600">A+++ (máximo)</div>
              <div className="p-2 md:p-3 border-b border-gray-100 text-center text-gray-600">B-C (habitual)</div>
              
              <div className="p-2 md:p-3 border-b border-gray-100">Aislamiento acústico</div>
              <div className="p-2 md:p-3 border-b border-gray-100 text-center text-gray-600">42 dB (paredes)</div>
              <div className="p-2 md:p-3 border-b border-gray-100 text-center text-gray-600">35-40 dB</div>
              
              <div className="p-2 md:p-3 border-b border-gray-100">Vida útil certificada</div>
              <div className="p-2 md:p-3 border-b border-gray-100 text-center text-gray-600">50 años</div>
              <div className="p-2 md:p-3 border-b border-gray-100 text-center text-gray-600">50 años</div>
              
              <div className="p-2 md:p-3 border-b border-gray-100">Tiempo ejecución</div>
              <div className="p-2 md:p-3 border-b border-gray-100 text-center text-gray-600">10 semanas</div>
              <div className="p-2 md:p-3 border-b border-gray-100 text-center text-gray-600">18-24 meses</div>
              
              <div className="p-2 md:p-3 border-b border-gray-100">Coste por m²</div>
              <div className="p-2 md:p-3 border-b border-gray-100 text-center text-gray-600">~1.000€/m²</div>
              <div className="p-2 md:p-3 border-b border-gray-100 text-center text-gray-600">~1.500-2.000€/m²</div>
              
              <div className="p-2 md:p-3">Garantía legal</div>
              <div className="p-2 md:p-3 text-center text-gray-600">10 años + 3 años</div>
              <div className="p-2 md:p-3 text-center text-gray-600">10 años + 3 años</div>
            </div>
          </div>

          {/* Certificaciones */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            <div className="bg-white border border-gray-200 rounded-lg p-2 md:p-3 text-center">
              <div className="text-[10px] md:text-xs font-medium text-gray-900 mb-1">Certificación ISO</div>
              <div className="text-[9px] md:text-[10px] text-gray-500">ISO 9001, 14001, 45001</div>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-2 md:p-3 text-center">
              <div className="text-[10px] md:text-xs font-medium text-gray-900 mb-1">Marcado CE</div>
              <div className="text-[9px] md:text-[10px] text-gray-500">UNE-EN 1090-1, 1090-2</div>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-2 md:p-3 text-center">
              <div className="text-[10px] md:text-xs font-medium text-gray-900 mb-1">Código Técnico</div>
              <div className="text-[9px] md:text-[10px] text-gray-500">CTE DB-HE, HR, HS</div>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-2 md:p-3 text-center">
              <div className="text-[10px] md:text-xs font-medium text-gray-900 mb-1">Ensayos</div>
              <div className="text-[9px] md:text-[10px] text-gray-500">Laboratorio acreditado ENAC</div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* SUELO - SNAP SECTION */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <section id="suelo" className="min-h-screen snap-start flex items-center bg-emerald-50 py-14 pt-20">
        <div className="max-w-5xl mx-auto px-4 w-full">
          <div className="text-center mb-6">
            <Badge className="bg-emerald-100 text-emerald-700 mb-2 text-xs">Derecho de Superficie</Badge>
            <h2 className="text-xl md:text-2xl font-bold text-gray-900">Movilización de Suelo Público sin Privatizar</h2>
          </div>

          <div className="bg-white border border-emerald-200 rounded-xl p-4 md:p-6 mb-6">
            <p className="text-sm md:text-base text-gray-700 text-center leading-relaxed">
              El modelo no requiere la compra de terrenos, lo que hace viable el coste de <strong className="text-emerald-600">28.000€ por vivienda</strong>. 
              Se basa en la figura legal del <strong className="text-gray-900">Derecho de Superficie</strong>. 
              El Estado o los Ayuntamientos ceden parcelas dotacionales o suelos de SEPES/Defensa por un periodo de 50 años. 
              <strong className="text-emerald-700"> El patrimonio público no se vende; se activa para dar servicio y revierte al Estado al final del ciclo.</strong>
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl p-4 border border-emerald-200 text-center">
              <div className="text-2xl md:text-3xl font-bold text-emerald-600">0€</div>
              <div className="text-xs md:text-sm text-gray-600">Coste del suelo</div>
              <div className="text-[10px] text-gray-400">Mediante cesión pública</div>
            </div>
            <div className="bg-white rounded-xl p-4 border border-emerald-200 text-center">
              <div className="text-2xl md:text-3xl font-bold text-emerald-600">50 años</div>
              <div className="text-xs md:text-sm text-gray-600">Derecho de Superficie</div>
              <div className="text-[10px] text-gray-400">Revierte al Estado</div>
            </div>
            <div className="bg-white rounded-xl p-4 border border-emerald-200 text-center">
              <div className="text-2xl md:text-3xl font-bold text-emerald-600">100%</div>
              <div className="text-xs md:text-sm text-gray-600">Patrimonio público</div>
              <div className="text-[10px] text-gray-400">Sin privatización</div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* BENEFICIARIOS - SNAP SECTION */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <section className="min-h-screen snap-start flex items-center bg-white py-14 pt-20">
        <div className="max-w-5xl mx-auto px-4 w-full">
          <div className="text-center mb-6">
            <Badge className="bg-gray-100 text-gray-700 mb-2 text-xs">Perfil del Beneficiario</Badge>
            <h2 className="text-xl font-bold text-gray-900">¿A quién va dirigido?</h2>
            <p className="text-xs text-gray-500 mt-1">Criterios de acceso por tipología de unidad</p>
          </div>

          {/* Tipologías de unidad */}
          <div className="grid md:grid-cols-2 gap-4 mb-6">
            {/* Estudio 28m² - 1 SMI */}
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 md:p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-gray-900 text-sm">Estudio 28m²</h3>
                <Badge className="bg-rose-100 text-rose-600 text-[10px]">1 salario mínimo</Badge>
              </div>
              <div className="bg-white rounded-lg p-2 mb-3 text-center">
                <span className="text-xs text-gray-600">28m² útiles + 6m² trastero + 4m² terraza = <strong className="text-gray-900">38m² totales</strong></span>
              </div>
              <div className="space-y-2 text-xs text-gray-600">
                <div className="flex items-start gap-2">
                  <span className="text-rose-500 mt-0.5">•</span>
                  <span><strong className="text-gray-700">Ingresos:</strong> hasta 1,5x IPREM (≈1.200€/mes)</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-rose-500 mt-0.5">•</span>
                  <span><strong className="text-gray-700">Ocupantes máx:</strong> 2 personas (según CTE DB-HS)</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-rose-500 mt-0.5">•</span>
                  <span><strong className="text-gray-700">Colectivos:</strong> jóvenes, personas solas, familias monoparentales con 1 hijo</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-rose-500 mt-0.5">•</span>
                  <span><strong className="text-gray-700">Alquiler orientativo:</strong> 300-400€/mes</span>
                </div>
              </div>
            </div>

            {/* Apartamento 50m² - 2 SMI */}
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 md:p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-gray-900 text-sm">Apartamento 50m²</h3>
                <Badge className="bg-emerald-100 text-emerald-600 text-[10px]">hasta 2 salarios mínimos</Badge>
              </div>
              <div className="bg-white rounded-lg p-2 mb-3 text-center">
                <span className="text-xs text-gray-600">50m² útiles + 8m² trastero + 6m² terraza = <strong className="text-gray-900">64m² totales</strong></span>
              </div>
              <div className="space-y-2 text-xs text-gray-600">
                <div className="flex items-start gap-2">
                  <span className="text-emerald-500 mt-0.5">•</span>
                  <span><strong className="text-gray-700">Ingresos:</strong> hasta 2,5x IPREM (≈2.000€/mes)</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-emerald-500 mt-0.5">•</span>
                  <span><strong className="text-gray-700">Ocupantes máx:</strong> 4 personas (según CTE DB-HS)</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-emerald-500 mt-0.5">•</span>
                  <span><strong className="text-gray-700">Colectivos:</strong> familias monoparentales, parejas con hijos, hogares vulnerables</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-emerald-500 mt-0.5">•</span>
                  <span><strong className="text-gray-700">Alquiler orientativo:</strong> 500-600€/mes</span>
                </div>
              </div>
            </div>
          </div>

          {/* Nota legal habitabilidad y excepcionalidad */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 md:p-5 mb-4">
            <h3 className="font-medium text-gray-900 mb-3 text-sm">Habitabilidad y excepcionalidad</h3>
            <div className="space-y-3 text-xs text-blue-700">
              <div>
                <strong>CTE DB-HS (mínimos legales):</strong> El Código Técnico establece superficies mínimas por ocupante. 
                Los 38m² del estudio se consideran para 2 ocupantes; los 64m² del apartamento para hasta 4.
              </div>
              <div className="border-t border-blue-200 pt-3">
                <strong>Excepcionalidad por vulnerabilidad:</strong> En casos de familias con más miembros que la capacidad teórica, se pueden aplicar criterios de excepcionalidad:
              </div>
              <div className="pl-3 space-y-1 text-[11px]">
                <div>• <strong>Familia monoparental con 1 SMI y 2-3 hijos:</strong> Acceso al apartamento de 64m² por necesidad habitacional.</div>
                <div>• <strong>Familia con 3+ hijos y vulnerabilidad acreditada:</strong> Prioridad en lista de espera.</div>
                <div>• <strong>Emergencia social:</strong> Los servicios sociales pueden autorizar ocupaciones temporales superiores.</div>
              </div>
            </div>
          </div>

          {/* Requisitos generales */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 md:p-5">
            <h3 className="font-medium text-gray-900 mb-3 text-sm">Requisitos generales</h3>
            <div className="grid md:grid-cols-2 gap-4 text-xs text-gray-600">
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <span className="text-gray-400 mt-0.5">•</span>
                  <span><strong className="text-gray-700">Empadronamiento:</strong> mínimo 1 año en el municipio</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-gray-400 mt-0.5">•</span>
                  <span><strong className="text-gray-700">No titularidad:</strong> no ser titular de otra vivienda</span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <span className="text-gray-400 mt-0.5">•</span>
                  <span><strong className="text-gray-700">Ingresos acreditados:</strong> declaración IRPF o certificado empresa</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-gray-400 mt-0.5">•</span>
                  <span><strong className="text-gray-700">Compromiso:</strong> permanencia mínima 1 año</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* CALCULADORA - SNAP SECTION */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <section id="calculadora" className="min-h-screen snap-start flex items-center bg-gray-50 py-14 pt-20">
        <div className="max-w-4xl mx-auto px-4 w-full">
          <div className="text-center mb-4">
            <Badge className="bg-rose-100 text-rose-600 text-xs">Simulador</Badge>
            <h2 className="text-xl md:text-2xl font-bold text-gray-900">Calculadora de Impacto</h2>
          </div>

          {/* Sliders */}
          <div className="bg-white border border-gray-200 rounded-xl p-4 md:p-6 mb-4">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="text-xs text-gray-500 mb-2 block">Inversión (millones €)</label>
                <Slider value={[inversion]} onValueChange={([v]) => setInversion(v)} min={50} max={500} step={10} className="my-3" />
                <div className="flex justify-between text-xs text-gray-600">
                  <span>50M€</span>
                  <span className="font-bold text-gray-900">{inversion}M€</span>
                  <span>500M€</span>
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-2 block">Alquiler mensual (€)</label>
                <Slider value={[alquiler]} onValueChange={([v]) => setAlquiler(v)} min={250} max={720} step={10} className="my-3" />
                <div className="flex justify-between text-xs text-gray-600">
                  <span>250€</span>
                  <span className="font-bold text-gray-900">{alquiler}€</span>
                  <span>720€</span>
                </div>
              </div>
            </div>
            
            {/* Ratio Individual vs Hogar - DATOS IMPORTANTES */}
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="text-xs text-gray-500 mb-2 text-center">
                Ratio de esfuerzo en vivienda (SMI 2026: {DATOS_REALES.smi2026}€/mes)
              </div>
              <div className="grid grid-cols-2 gap-3">
                {/* Ratio Individual */}
                <div className={`rounded-lg p-3 text-center ${
                  cumpleUEIndividual 
                    ? 'bg-emerald-50 border border-emerald-200' 
                    : 'bg-amber-50 border border-amber-200'
                }`}>
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Users className="w-3 h-3 text-gray-400" />
                    <span className="text-[10px] text-gray-500">Ratio Individual (1 SMI)</span>
                  </div>
                  <div className={`text-xl font-bold ${cumpleUEIndividual ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {ratioIndividual}%
                  </div>
                  <div className="text-[10px] text-gray-500">
                    Límite UE: ≤{DATOS_REALES.limiteUEIndividual}%
                  </div>
                  <div className={`text-[9px] mt-1 ${cumpleUEIndividual ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {cumpleUEIndividual ? '✓ Cumple UE' : '⚠ Excede límite individual'}
                  </div>
                </div>
                
                {/* Ratio Hogar */}
                <div className={`rounded-lg p-3 text-center ${
                  cumpleUEHogar 
                    ? 'bg-emerald-50 border border-emerald-200' 
                    : 'bg-amber-50 border border-amber-200'
                }`}>
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Home className="w-3 h-3 text-gray-400" />
                    <span className="text-[10px] text-gray-500">Ratio Hogar (2 SMI)</span>
                  </div>
                  <div className={`text-xl font-bold ${cumpleUEHogar ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {ratioHogar2SMI}%
                  </div>
                  <div className="text-[10px] text-gray-500">
                    Límite UE: ≤{DATOS_REALES.limiteUEHogar}%
                  </div>
                  <div className={`text-[9px] mt-1 ${cumpleUEHogar ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {cumpleUEHogar ? '✓ Cumple UE' : '⚠ Excede límite hogar'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Pestañas resultados */}
          <div className="flex gap-1 mb-3 justify-center flex-wrap">
            {[
              { id: 'inversion', label: 'Inversión' },
              { id: 'amortizacion', label: 'Retorno' },
              { id: 'plan', label: 'Plan' },
              { id: 'impacto', label: 'Impacto' },
              { id: 'zonas', label: 'Zonas' }
            ].map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-3 md:px-4 py-2 rounded-lg text-xs font-medium transition-all ${
                  tab === t.id 
                    ? 'bg-rose-500 text-white' 
                    : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Contenido resultados */}
          <div className="bg-white border border-gray-200 rounded-xl p-4 md:p-6">
            {tab === 'inversion' && (
              <div className="space-y-4">
                <div className="text-xs text-gray-500 uppercase tracking-wider mb-3">Resultados de la inversión</div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                  <div className="bg-gray-50 rounded-lg p-3 text-center">
                    <div className="text-xl md:text-2xl font-bold text-gray-900">{viviendas.toLocaleString('es-ES')}</div>
                    <div className="text-[10px] md:text-xs text-gray-500">viviendas</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 text-center">
                    <div className="text-xl md:text-2xl font-bold text-gray-900">{bloques}</div>
                    <div className="text-[10px] md:text-xs text-gray-500">bloques</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 text-center">
                    <div className="text-xl md:text-2xl font-bold text-gray-900">{empleos}</div>
                    <div className="text-[10px] md:text-xs text-gray-500">empleos</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 text-center">
                    <div className="text-xl md:text-2xl font-bold text-gray-900">{personas.toLocaleString('es-ES')}</div>
                    <div className="text-[10px] md:text-xs text-gray-500">personas</div>
                  </div>
                </div>
                
                <div className="text-xs text-gray-500 uppercase tracking-wider mb-3">Ahorro vs construcción tradicional (~100.000€/vivienda)</div>
                <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-4 mb-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-emerald-600">{(ahorroTotal / 1000000).toFixed(0)}M€</div>
                    <div className="text-xs text-gray-600">de ahorro en costes de construcción</div>
                  </div>
                </div>
                
                {/* Item dinámico: hospitales o colegios */}
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 relative overflow-hidden">
                  <div className="text-[10px] text-gray-400 uppercase mb-2">Con ese ahorro se podría financiar</div>
                  <div className="relative h-14">
                    <div className={`absolute inset-0 flex items-center gap-3 transition-all duration-500 ${itemDinamico === 0 ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-8'}`}>
                      <Stethoscope className="w-6 h-6 md:w-8 md:h-8 text-rose-500" />
                      <div>
                        <div className="text-lg md:text-xl font-bold text-gray-900">{Math.floor(ahorroTotal / 200000000).toLocaleString('es-ES')} hospitales nuevos</div>
                        <div className="text-xs text-gray-500">a 200M€ cada uno</div>
                      </div>
                    </div>
                    <div className={`absolute inset-0 flex items-center gap-3 transition-all duration-500 ${itemDinamico === 1 ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8'}`}>
                      <GraduationCap className="w-6 h-6 md:w-8 md:h-8 text-rose-500" />
                      <div>
                        <div className="text-lg md:text-xl font-bold text-gray-900">{Math.floor(ahorroTotal / 15000000).toLocaleString('es-ES')} colegios públicos</div>
                        <div className="text-xs text-gray-500">a 15M€ cada uno (400 alumnos)</div>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-center gap-2 mt-2">
                    <div className={`w-2 h-2 rounded-full transition-all ${itemDinamico === 0 ? 'bg-rose-500' : 'bg-gray-300'}`} />
                    <div className={`w-2 h-2 rounded-full transition-all ${itemDinamico === 1 ? 'bg-rose-500' : 'bg-gray-300'}`} />
                  </div>
                </div>
                
                {/* Y ADEMÁS: consumo inyectado */}
                <div className="bg-rose-50 border border-rose-100 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <ShoppingBag className="w-4 h-4 text-rose-500" />
                    <span className="text-xs font-medium text-rose-600">Y ADEMÁS, se inyecta en la economía:</span>
                  </div>
                  <div className="text-center">
                    <div className="text-xl md:text-2xl font-bold text-gray-900">{(comparaciones.ahorroFamiliasAnual / 1000000).toFixed(0)}M€/año</div>
                    <div className="text-xs text-gray-600">en consumo por el ahorro de las familias en alquiler</div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'amortizacion' && (
              <div>
                <div className="text-xs text-gray-500 uppercase tracking-wider mb-3">Recuperación de la inversión</div>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-gray-50 rounded-lg p-3 md:p-4 text-center">
                    <div className="text-2xl md:text-3xl font-bold text-gray-900">{anosAmort.toFixed(1)} años</div>
                    <div className="text-xs text-gray-500">de amortización</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 md:p-4 text-center">
                    <div className="text-2xl md:text-3xl font-bold text-gray-900">{(ingresosAnuales / 1000000).toFixed(1)}M€</div>
                    <div className="text-xs text-gray-500">ingresos anuales</div>
                  </div>
                </div>
                
                <div className="bg-rose-50 border border-rose-100 rounded-xl p-4 mb-4">
                  <div className="text-center">
                    <div className="text-xs text-rose-600 font-medium mb-1">Ingresos puros tras amortización</div>
                    <div className="text-2xl md:text-3xl font-bold text-gray-900 mb-1">{(ingresosAnuales / 1000000).toFixed(1)}M€/año</div>
                    <div className="text-xs text-gray-500">
                      = {viviendas.toLocaleString('es-ES')} viviendas × {alquiler}€ × 12 meses
                    </div>
                    <div className="mt-3 pt-3 border-t border-rose-200">
                      <div className="text-sm text-gray-700">
                        Total vida útil ({VIDA_UTIL} años): <strong className="text-gray-900">{comparaciones.ingresosPurosTotales}MM€</strong>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                    <div className="text-sm text-gray-700">
                      <strong className="text-gray-900">Activo permanente:</strong> las viviendas siguen siendo públicas para siempre
                    </div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                    <div className="text-sm text-gray-700">
                      <strong className="text-gray-900">No es subsidio:</strong> inversión que se recupera y genera plusvalía
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'plan' && (
              <div>
                <div className="text-xs text-gray-500 uppercase tracking-wider mb-3">Plan de ejecución</div>
                <div className="space-y-2 mb-4">
                  {fases.map((f, i) => (
                    <div key={i} className={`rounded-lg p-3 ${i === 0 ? 'bg-rose-50 border border-rose-100' : 'bg-gray-50 border border-gray-100'}`}>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-medium ${i === 0 ? 'text-rose-600' : 'text-gray-700'}`}>{f.nombre}</span>
                          <span className="text-xs text-gray-400">{f.periodo}</span>
                        </div>
                        <div className="flex gap-4 text-xs">
                          <span><strong className="text-gray-900">{f.viv.toLocaleString('es-ES')}</strong> viv</span>
                          <span><strong className="text-gray-900">{f.prov}</strong> prov</span>
                        </div>
                      </div>
                      <div className="text-[10px] text-gray-500">{f.desc}</div>
                    </div>
                  ))}
                </div>
                
                <div className="bg-gray-50 rounded-lg p-3 border border-gray-100 text-xs text-gray-600 mb-4">
                  <strong>CIM Piloto:</strong> 1 bloque de 48 viviendas para validación normativa y técnica.
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 rounded-lg p-3 text-center border border-gray-100">
                    <div className="text-xl font-bold text-gray-900">{viviendas.toLocaleString('es-ES')}</div>
                    <div className="text-xs text-gray-500">viviendas totales</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 text-center border border-gray-100">
                    <div className="text-xl font-bold text-gray-900">48 meses</div>
                    <div className="text-xs text-gray-500">ejecución completa</div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'impacto' && (
              <div>
                <div className="text-xs text-gray-500 uppercase tracking-wider mb-3">Inyección Directa a la Economía Real</div>
                <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 mb-4">
                  <p className="text-sm text-gray-700 mb-3">
                    Bajar el alquiler de 800€ a 350€ no solo soluciona un problema habitacional, sino que <strong className="text-emerald-700">transforma la economía del país</strong>. 
                    Pasamos de un modelo rentista a un modelo productivo.
                  </p>
                  <div className="bg-white rounded-lg p-3 border border-emerald-200 text-center">
                    <div className="text-2xl md:text-3xl font-bold text-emerald-600">+475M€/año</div>
                    <div className="text-xs text-gray-600">Dinero que las familias dejarán de pagar en alquileres abusivos y inyectarán en comercio local, hostelería y servicios</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-gray-50 rounded-lg p-3 md:p-4 text-center border border-gray-100">
                    <Users className="w-5 h-5 text-rose-500 mx-auto mb-1" />
                    <div className="text-xl font-bold text-gray-900">{empleos}</div>
                    <div className="text-xs text-gray-500">empleos directos</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 md:p-4 text-center border border-gray-100">
                    <Heart className="w-5 h-5 text-rose-500 mx-auto mb-1" />
                    <div className="text-xl font-bold text-gray-900">{personas.toLocaleString('es-ES')}</div>
                    <div className="text-xs text-gray-500">personas alojadas</div>
                  </div>
                </div>

                <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <ShoppingBag className="w-4 h-4 text-emerald-600" />
                    <span className="text-sm font-medium text-gray-900">Impacto en la economía real</span>
                  </div>
                  <div className="text-sm text-gray-700 mb-2">
                    Las {viviendas.toLocaleString('es-ES')} familias que ahorran en alquiler inyectarán 
                    <strong className="text-emerald-700"> {(comparaciones.ahorroFamiliasAnual / 1000000).toFixed(0)}M€/año</strong> en consumo.
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="bg-white rounded p-2 text-center border border-gray-200">
                      <div className="font-medium text-gray-900">Comercio local</div>
                    </div>
                    <div className="bg-white rounded p-2 text-center border border-gray-200">
                      <div className="font-medium text-gray-900">Hostelería</div>
                    </div>
                    <div className="bg-white rounded p-2 text-center border border-gray-200">
                      <div className="font-medium text-gray-900">Servicios</div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                    <div className="text-sm text-gray-700">
                      Atiende al <strong className="text-gray-900">{comparaciones.porcentajeDemanda}%</strong> de los 3,1M hogares que gastan +40% en vivienda
                    </div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                    <div className="text-sm text-gray-700">
                      Parque social +<strong className="text-gray-900">{comparaciones.aumentoParqueSocial}%</strong>
                      <span className="text-gray-500"> (actual 2,5% vs 9,5% UE vs 30% Holanda)</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'zonas' && (
              <div>
                <div className="text-xs text-gray-500 uppercase tracking-wider mb-3">Provincias con mayor crisis de alquiler</div>
                
                <div className="flex gap-1 mb-4 overflow-x-auto pb-1 flex-wrap justify-center">
                  {distribucionProvincias.map((p, i) => (
                    <button
                      key={i}
                      onClick={() => setProvinciaSelect(i)}
                      className={`px-3 py-1.5 rounded text-xs whitespace-nowrap transition-all ${
                        provinciaSelect === i 
                          ? 'bg-rose-500 text-white' 
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {p.nombre}
                    </button>
                  ))}
                </div>

                <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 mb-4">
                  <div className="flex items-center gap-2 mb-3">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span className="font-medium text-gray-900">{distribucionProvincias[provinciaSelect].nombre}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <div className="bg-white rounded p-2 md:p-3 text-center border border-gray-200">
                      <div className="text-lg md:text-xl font-bold text-gray-900">{distribucionProvincias[provinciaSelect].alquilerEuros}€</div>
                      <div className="text-[10px] md:text-xs text-gray-500">alquiler medio/mes (70m²)</div>
                    </div>
                    <div className="bg-white rounded p-2 md:p-3 text-center border border-gray-200">
                      <div className="text-lg md:text-xl font-bold text-red-500">+{distribucionProvincias[provinciaSelect].subida}%</div>
                      <div className="text-[10px] md:text-xs text-gray-500">subida últimos años</div>
                    </div>
                  </div>
                  
                  <div className="bg-emerald-50 rounded-lg p-3 border border-emerald-100 mb-3">
                    <div className="text-xs text-emerald-700 font-medium mb-1">Impacto económico local</div>
                    <div className="text-sm text-gray-700">
                      <strong className="text-gray-900">{distribucionProvincias[provinciaSelect].familias.toLocaleString('es-ES')} familias</strong> con alquiler asequible
                    </div>
                    <div className="text-sm text-gray-700">
                      <strong className="text-emerald-600">{(distribucionProvincias[provinciaSelect].inyeccionLocal / 1000000).toFixed(1)}M€/año</strong> inyectados en la economía local
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="bg-white rounded p-2 border border-gray-200">
                      <div className="text-lg font-bold text-gray-900">{distribucionProvincias[provinciaSelect].personas.toLocaleString('es-ES')}</div>
                      <div className="text-[10px] text-gray-500">personas</div>
                    </div>
                    <div className="bg-white rounded p-2 border border-gray-200">
                      <div className="text-lg font-bold text-gray-900">{distribucionProvincias[provinciaSelect].families.toLocaleString('es-ES')}</div>
                      <div className="text-[10px] text-gray-500">familias</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* FUENTES - SNAP SECTION */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <section id="fuentes" className="min-h-screen snap-start flex items-center bg-white py-14 pt-20">
        <div className="max-w-3xl mx-auto px-4 w-full">
          <h2 className="text-lg md:text-xl font-bold text-gray-900 mb-4">Fuentes de datos oficiales</h2>
          
          <div className="space-y-3 text-xs text-gray-600">
            <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
              <div className="font-medium text-gray-900 mb-1">Eurostat - Housing cost overburden rate</div>
              <ul className="space-y-1 list-disc list-inside">
                <li>% personas/hogares que gastan &gt;40% renta en vivienda</li>
                <li>Por país, año, tipo de hogar (incluye jóvenes)</li>
                <li>Dataset: <span className="text-gray-500 font-mono">ilc_lvho07e</span></li>
              </ul>
              <a href="https://ec.europa.eu/eurostat/databrowser/product/page/ilc_lvho07e" target="_blank" rel="noopener noreferrer" className="text-rose-500 hover:underline mt-1 inline-block">ec.europa.eu/eurostat/databrowser/ilc_lvho07e</a>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
              <div className="font-medium text-gray-900 mb-1">Eurostat - Salarios Mínimos (SMI) UE</div>
              <ul className="space-y-1 list-disc list-inside">
                <li>Salarios mínimos mensuales por país en €</li>
                <li>Dataset: <span className="text-gray-500 font-mono">earn_mw_cur</span></li>
              </ul>
              <a href="https://ec.europa.eu/eurostat/databrowser/view/earn_mw_cur/default/table?lang=en" target="_blank" rel="noopener noreferrer" className="text-rose-500 hover:underline mt-1 inline-block">ec.europa.eu/eurostat/databrowser/earn_mw_cur</a>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
              <div className="font-medium text-gray-900 mb-1">INE - Instituto Nacional de Estadística</div>
              <ul className="space-y-1 list-disc list-inside">
                <li>Encuesta de Condiciones de Vida 2024</li>
                <li>Jóvenes emancipados (EPA)</li>
              </ul>
              <a href="https://www.ine.es" target="_blank" rel="noopener noreferrer" className="text-rose-500 hover:underline mt-1 inline-block">www.ine.es</a>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
              <div className="font-medium text-gray-900 mb-1">BOE - SMI España 2026</div>
              <ul className="space-y-1 list-disc list-inside">
                <li>SMI 2025: 1.184€/mes</li>
                <li>SMI 2026: 1.221€/mes (desde enero)</li>
              </ul>
              <a href="https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-3815" target="_blank" rel="noopener noreferrer" className="text-rose-500 hover:underline mt-1 inline-block">BOE-A-2026-3815</a>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
              <div className="font-medium text-gray-900 mb-1">Idealista (Q1 2025)</div>
              <ul className="space-y-1 list-disc list-inside">
                <li>Precio medio alquiler €/m² por provincia</li>
                <li>Evolución precios alquiler últimos años</li>
              </ul>
              <a href="https://www.idealista.com/informes-precio-vivienda" target="_blank" rel="noopener noreferrer" className="text-rose-500 hover:underline mt-1 inline-block">idealista.com/informes-precio-vivienda</a>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
              <div className="font-medium text-gray-900 mb-1">Banco de España</div>
              <ul className="space-y-1 list-disc list-inside">
                <li>Informe mercado vivienda 2024</li>
                <li>Evolución precios inmobiliarios</li>
              </ul>
              <a href="https://www.bde.es" target="_blank" rel="noopener noreferrer" className="text-rose-500 hover:underline mt-1 inline-block">www.bde.es</a>
            </div>
          </div>
          
          <p className="text-[10px] text-gray-400 mt-4">
            Todos los datasets de Eurostat pueden exportarse en CSV/TSV/JSON desde la pestaña "Download". 
            Datos actualizados a 2024-2026.
          </p>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* CTA - SNAP SECTION */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <section className="min-h-screen snap-start flex items-center bg-rose-500 text-white py-14 pt-20">
        <div className="max-w-3xl mx-auto px-4 text-center w-full">
          <h2 className="text-2xl md:text-3xl font-bold mb-3">Alquiler social con retorno perpetuo</h2>
          <p className="text-sm md:text-base text-rose-100 mb-6">Inversión que combate la especulación y ofrece hogar a familias trabajadoras.</p>
          <div className="flex justify-center gap-3 flex-wrap">
            <Button size="lg" className="bg-white text-rose-600 hover:bg-gray-100 px-6">Descargar dossier</Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 px-6">
              <Phone className="w-4 h-4 mr-2" /> Solicitar reunión
            </Button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-gray-900 text-white py-6 snap-start">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="w-6 h-6 bg-rose-500 rounded flex items-center justify-center">
              <Home className="w-3 h-3" />
            </div>
            <span className="font-medium">Plan Nacional de Vivienda Asequible</span>
          </div>
          <div className="text-xs text-gray-500">
            Vivienda pública en alquiler • Inversión con retorno • Combate a la especulación
          </div>
        </div>
      </footer>
    </div>
  )
}
