"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Plane,
  Hotel,
  Calendar,
  Clock,
  DollarSign,
  MapPin,
  Utensils,
  Luggage,
  Cloud,
  CreditCard,
  Languages,
  Lightbulb,
  Smartphone,
  ExternalLink,
  Map,
  Star,
  Wifi,
  Coffee,
  Save,
  Check,
} from "lucide-react";
import type { ItineraryResponse } from "@/lib/api/types";
import { saveItinerary } from "@/lib/api/client";
import { PackingChecklist } from "./packing-checklist";
import { pdf } from "@react-pdf/renderer";
import { ItineraryPDFDocument } from "./pdf-document";
import { Download } from "lucide-react";

interface ResultsProps {
  data: ItineraryResponse;
  onNewSearch: () => void;
}

// Helper component for external links
function ExternalLinkButton({ href, children, icon = true }: { href?: string | null; children: React.ReactNode; icon?: boolean }) {
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-primary hover:bg-primary/10 rounded-md transition-colors border border-primary/20 hover:border-primary/40"
    >
      {children}
      {icon && <ExternalLink className="h-3.5 w-3.5" />}
    </a>
  );
}

export function Results({ data, onNewSearch }: ResultsProps) {
  const { vuelos, itinerario } = data;
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isDownloadingPDF, setIsDownloadingPDF] = useState(false);

  if (!vuelos || !itinerario) {
    return null;
  }

  const handleSave = async () => {
    setIsSaving(true);
    setSaveError(null);

    try {
      await saveItinerary(data);
      setIsSaved(true);
      // Reset saved state after 3 seconds
      setTimeout(() => setIsSaved(false), 3000);
    } catch (error) {
      console.error('Error saving itinerary:', error);
      setSaveError('Error al guardar el itinerario');
      setTimeout(() => setSaveError(null), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownloadPDF = async () => {
    try {
      setIsDownloadingPDF(true);

      // Generate PDF document
      const blob = await pdf(<ItineraryPDFDocument data={data} />).toBlob();

      // Create download link
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;

      // Generate filename
      const destino = data.data?.destino?.replace(/[^a-z0-9]/gi, '-').toLowerCase() || 'itinerario';
      const fecha = data.data?.fecha_ida?.replace(/\//g, '-') || '';
      link.download = `itinerario-${destino}-${fecha}.pdf`;

      // Trigger download
      document.body.appendChild(link);
      link.click();

      // Cleanup
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error al generar el PDF. Por favor intenta nuevamente.');
    } finally {
      setIsDownloadingPDF(false);
    }
  };

  const { resumen, alojamiento, itinerario_diario, recomendaciones, presupuesto_detallado } = itinerario;
  const currency = data.data?.currency === 'ARS' ? 'ARS' : 'USD';
  const symbol = currency === 'ARS' ? 'ARS$' : 'US$';
  const fmt = (n: number) => `${symbol} ${n.toLocaleString()}`;

  const getSourceNameFromUrl = (url?: string | null): string => {
    if (!url) return "—";
    try {
      const u = new URL(url);
      const host = u.hostname;
      if (host.includes("google.com")) {
        if (u.pathname.includes("/travel/flights")) return "Google Flights";
        if (u.pathname.includes("/travel/hotels")) return "Google Hotels";
        return "Google";
      }
      if (host.includes("booking.com")) return "Booking";
      if (host.includes("turismocity")) return "Turismocity";
    } catch {}
    return "—";
  };

  // Generate unique ID for this itinerary for localStorage
  const itineraryId = `${data.data?.destino?.replace(/\s+/g, '-')}-${data.data?.fecha_ida}`;

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-gradient-to-r from-primary/10 to-primary/5 rounded-xl border-2 border-primary/20">
        <div>
          <h2 className="text-3xl font-bold">🎉 Tu Itinerario Está Listo</h2>
          <p className="text-muted-foreground mt-2 text-lg">
            {resumen.duracion_dias} días en {resumen.destino}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Fechas: {data.data?.fecha_ida} → {data.data?.fecha_vuelta}
          </p>
        </div>
        <div className="flex flex-col items-start md:items-end gap-2">
          <div className="text-3xl font-bold text-primary">
            {fmt(presupuesto_detallado.total_general)}
          </div>
          <p className="text-sm text-muted-foreground">
            {fmt(presupuesto_detallado.total_por_persona)} por persona
          </p>
          <div className="flex flex-wrap gap-2 mt-2">
            <button
              onClick={handleDownloadPDF}
              disabled={isDownloadingPDF}
              className="px-4 py-2 text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 rounded-md transition-colors flex items-center gap-2 disabled:opacity-70"
            >
              {isDownloadingPDF ? (
                <>
                  <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Generando PDF...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  Descargar PDF
                </>
              )}
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving || isSaved}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors flex items-center gap-2 ${
                isSaved
                  ? 'bg-green-600 text-white'
                  : saveError
                  ? 'bg-red-600 text-white'
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              } disabled:opacity-70`}
            >
              {isSaving ? (
                <>
                  <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  Guardando...
                </>
              ) : isSaved ? (
                <>
                  <Check className="h-4 w-4" />
                  Guardado
                </>
              ) : saveError ? (
                <>Error</>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Guardar
                </>
              )}
            </button>
            <button
              onClick={onNewSearch}
              className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 rounded-md transition-colors"
            >
              Nueva búsqueda
            </button>
          </div>
        </div>
      </div>

      {/* Flights Section */}
      <section className="space-y-4">
        <h3 className="text-2xl font-bold flex items-center gap-2">
          <Plane className="h-6 w-6 text-primary" />
          Vuelos
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Outbound Flight */}
          <Card className="border-2 hover:border-primary/40 transition-colors">
            <CardHeader className="bg-gradient-to-r from-blue-500/10 to-transparent">
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Plane className="h-5 w-5 text-primary" />
                  Vuelo de Ida
                </span>
                <Badge variant="secondary">{vuelos.ida.numero_vuelo}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="space-y-3">
                <div className="text-xl font-semibold">{vuelos.ida.aerolinea}</div>
                <div className="text-sm text-muted-foreground">Fecha: {data.data?.fecha_ida}</div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Salida</p>
                    <p className="font-bold text-xl">{vuelos.ida.hora_salida}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Llegada</p>
                    <p className="font-bold text-xl">{vuelos.ida.hora_llegada}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-4 pt-2 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4" />
                    {vuelos.ida.duracion}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" />
                    {vuelos.ida.escalas === 0 ? "Directo" : `${vuelos.ida.escalas} escala(s)`}
                  </span>
                  <Badge>{vuelos.ida.clase}</Badge>
                </div>
                <div className="pt-3 border-t flex items-center justify-between">
                  <div>
                  <span className="text-2xl font-bold text-primary">
                    {fmt(vuelos.ida.precio)}
                  </span>
                    <span className="text-sm text-muted-foreground ml-2">por persona</span>
                  </div>
                  <span className="text-xs text-muted-foreground">Fuente: {getSourceNameFromUrl(vuelos.ida.url_reserva)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Return Flight */}
          <Card className="border-2 hover:border-primary/40 transition-colors">
            <CardHeader className="bg-gradient-to-r from-green-500/10 to-transparent">
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Plane className="h-5 w-5 text-primary rotate-180" />
                  Vuelo de Vuelta
                </span>
                <Badge variant="secondary">{vuelos.vuelta.numero_vuelo}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="space-y-3">
                <div className="text-xl font-semibold">{vuelos.vuelta.aerolinea}</div>
                <div className="text-sm text-muted-foreground">Fecha: {data.data?.fecha_vuelta}</div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Salida</p>
                    <p className="font-bold text-xl">{vuelos.vuelta.hora_salida}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Llegada</p>
                    <p className="font-bold text-xl">{vuelos.vuelta.hora_llegada}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-4 pt-2 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4" />
                    {vuelos.vuelta.duracion}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" />
                    {vuelos.vuelta.escalas === 0 ? "Directo" : `${vuelos.vuelta.escalas} escala(s)`}
                  </span>
                  <Badge>{vuelos.vuelta.clase}</Badge>
                </div>
                <div className="pt-3 border-t flex items-center justify-between">
                  <div>
                  <span className="text-2xl font-bold text-primary">
                    {fmt(vuelos.vuelta.precio)}
                  </span>
                    <span className="text-sm text-muted-foreground ml-2">por persona</span>
                  </div>
                  <span className="text-xs text-muted-foreground">Fuente: {getSourceNameFromUrl(vuelos.vuelta.url_reserva)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        <Card className="border-2 border-primary/30 bg-primary/5">
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Total Vuelos:</span>
              <div className="text-right">
                <span className="text-2xl font-bold text-primary">
                  {fmt(vuelos.precio_total)}
                </span>
                <p className="text-xs text-muted-foreground mt-1">
                  {data.data?.num_personas > 1 ? `para ${data.data?.num_personas} personas` : ''}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Accommodation Section */}
      <section className="space-y-4">
        <h3 className="text-2xl font-bold flex items-center gap-2">
          <Hotel className="h-6 w-6 text-primary" />
          Alojamiento
        </h3>
        <Card className="border-2 hover:border-primary/40 transition-colors">
          <CardHeader className="bg-gradient-to-r from-purple-500/10 to-transparent">
            <CardTitle className="flex items-center justify-between">
              <span className="text-2xl">{alojamiento.nombre}</span>
              {alojamiento.estrellas && (
                <div className="flex items-center gap-1">
                  {Array.from({ length: alojamiento.estrellas }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
              )}
            </CardTitle>
            <CardDescription className="flex items-center gap-2 text-base">
              <MapPin className="h-4 w-4" />
              {alojamiento.ubicacion}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-6">
            <div className="space-y-2">
              <Badge variant="secondary" className="text-sm">{alojamiento.tipo}</Badge>
              <p className="text-muted-foreground">{alojamiento.descripcion}</p>
            </div>

            {alojamiento.servicios && alojamiento.servicios.length > 0 && (
              <div className="space-y-2">
                <p className="font-semibold text-sm">Servicios:</p>
                <div className="flex flex-wrap gap-2">
                  {alojamiento.servicios.map((servicio, idx) => (
                    <Badge key={idx} variant="outline" className="gap-1.5">
                      {servicio.toLowerCase().includes('wifi') && <Wifi className="h-3 w-3" />}
                      {servicio.toLowerCase().includes('desayuno') && <Coffee className="h-3 w-3" />}
                      {servicio}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Por Noche</p>
                <p className="font-bold text-lg">{fmt(alojamiento.precio_por_noche)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Noches</p>
                <p className="font-bold text-lg">{alojamiento.noches}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Total</p>
                <p className="font-bold text-lg text-primary">{fmt(alojamiento.precio_total)}</p>
              </div>
              <div className="flex flex-col gap-2">
                <div className="text-xs text-muted-foreground">Fuente: {getSourceNameFromUrl(alojamiento.url_reserva)}</div>
                <ExternalLinkButton href={alojamiento.url_maps}>
                  <Map className="h-3.5 w-3.5" />
                  Mapa
                </ExternalLinkButton>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Daily Itinerary Section */}
      <section className="space-y-4">
        <h3 className="text-2xl font-bold flex items-center gap-2">
          <Calendar className="h-6 w-6 text-primary" />
          Itinerario Día a Día
        </h3>
        <div className="space-y-6">
          {itinerario_diario.map((dia, idx) => (
            <Card key={idx} className="border-2 hover:border-primary/40 transition-colors">
              <CardHeader className="bg-gradient-to-r from-orange-500/10 to-transparent">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-xl">
                      Día {dia.dia}: {dia.titulo}
                    </CardTitle>
                    <CardDescription className="text-base mt-1">
                      {dia.fecha}
                    </CardDescription>
                  </div>
                    <div className="text-right">
                      <Badge variant="secondary" className="text-base px-3 py-1">
                        {fmt(dia.presupuesto_dia)}
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-1">total del día</p>
                    </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6 pt-6">
                {/* Activities */}
                {dia.actividades && dia.actividades.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                      Actividades
                    </h4>
                    <div className="space-y-4">
                      {dia.actividades.map((actividad, actIdx) => (
                        <div key={actIdx} className="flex gap-4 p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                          <div className="flex-shrink-0">
                            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary font-bold">
                              {actividad.hora}
                            </div>
                          </div>
                          <div className="flex-1 space-y-2">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                <h5 className="font-semibold text-lg">{actividad.actividad}</h5>
                                <p className="text-sm text-muted-foreground mt-1">
                                  {actividad.descripcion}
                                </p>
                              </div>
                              <div className="text-right flex-shrink-0">
                                <p className="font-bold text-primary">{fmt(actividad.precio_estimado)}</p>
                                <p className="text-xs text-muted-foreground">por persona</p>
                                <p className="text-xs text-muted-foreground">{actividad.duracion}</p>
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <ExternalLinkButton href={actividad.url_maps}>
                                <Map className="h-3 w-3" />
                                Mapa
                              </ExternalLinkButton>
                              <ExternalLinkButton href={actividad.url_info}>
                                Info
                              </ExternalLinkButton>
                              {/* Mantener posibles reservas para actividades si existen */}
                              {actividad.url_reserva && (
                                <ExternalLinkButton href={actividad.url_reserva}>
                                  Reservar
                                </ExternalLinkButton>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Restaurants */}
                {dia.comidas_recomendadas && dia.comidas_recomendadas.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                      <Utensils className="h-4 w-4" />
                      Restaurantes Recomendados
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {dia.comidas_recomendadas.map((comida, comIdx) => (
                        <div key={comIdx} className="p-4 rounded-lg border-2 border-border hover:border-primary/40 transition-colors">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div className="flex-1">
                              <Badge variant="outline" className="mb-2">{comida.tipo}</Badge>
                              <h5 className="font-semibold">{comida.restaurante}</h5>
                              <p className="text-sm text-muted-foreground mt-1">
                                {comida.descripcion}
                              </p>
                            </div>
                            <div className="text-right flex-shrink-0">
                              <p className="font-bold text-primary">{fmt(comida.precio_estimado)}</p>
                              <p className="text-xs text-muted-foreground">por persona</p>
                            </div>
                          </div>
                          <div className="flex gap-2 mt-3">
                            <ExternalLinkButton href={comida.url_maps}>
                              <Map className="h-3 w-3" />
                              Mapa
                            </ExternalLinkButton>
                            {comida.url_reserva && (
                              <ExternalLinkButton href={comida.url_reserva}>
                                Reservar
                              </ExternalLinkButton>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Budget Breakdown */}
      <section className="space-y-4">
        <h3 className="text-2xl font-bold flex items-center gap-2">
          <CreditCard className="h-6 w-6 text-primary" />
          Presupuesto Detallado
        </h3>
        {data.data?.num_personas > 1 && (
          <p className="text-sm text-muted-foreground">
            Los siguientes montos son para el grupo completo de {data.data?.num_personas} personas
          </p>
        )}
        <Card className="border-2">
          <CardContent className="pt-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2">
                <span className="flex items-center gap-2">
                  <Plane className="h-4 w-4 text-muted-foreground" />
                  Vuelos
                </span>
                <span className="font-semibold">{fmt(presupuesto_detallado.vuelos_total)}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="flex items-center gap-2">
                  <Hotel className="h-4 w-4 text-muted-foreground" />
                  Alojamiento
                </span>
                <span className="font-semibold">{fmt(presupuesto_detallado.alojamiento_estimado)}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  Actividades
                </span>
                <span className="font-semibold">{fmt(presupuesto_detallado.actividades_total)}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="flex items-center gap-2">
                  <Utensils className="h-4 w-4 text-muted-foreground" />
                  Comidas
                </span>
                <span className="font-semibold">{fmt(presupuesto_detallado.comidas_total)}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  Transporte Local
                </span>
                <span className="font-semibold">{fmt(presupuesto_detallado.transporte_local)}</span>
              </div>
              <div className="border-t-2 pt-3 mt-3">
                <div className="flex items-center justify-between text-lg">
                  <span className="font-bold">Total por Persona</span>
                  <span className="font-bold text-primary">
                    {fmt(presupuesto_detallado.total_por_persona)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xl mt-2">
                  <span className="font-bold">Total General</span>
                  <span className="font-bold text-2xl text-primary">
                    {fmt(presupuesto_detallado.total_general)}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Recommendations */}
      <section className="space-y-4">
        <h3 className="text-2xl font-bold flex items-center gap-2">
          <Lightbulb className="h-6 w-6 text-primary" />
          Recomendaciones
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <PackingChecklist
            items={recomendaciones.que_llevar}
            itineraryId={itineraryId}
          />

          <Card className="border-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Cloud className="h-5 w-5" />
                Clima
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p>{recomendaciones.clima}</p>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <DollarSign className="h-5 w-5" />
                Moneda Local
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p>{recomendaciones.moneda_local}</p>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Languages className="h-5 w-5" />
                Idioma
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p>{recomendaciones.idioma}</p>
            </CardContent>
          </Card>

          <Card className="border-2 md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Lightbulb className="h-5 w-5" />
                Consejos Importantes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {recomendaciones.consejos_importantes.map((consejo, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span>{consejo}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="border-2 md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Smartphone className="h-5 w-5" />
                Apps Útiles
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {recomendaciones.apps_utiles.map((app, idx) => (
                  <Badge key={idx} variant="secondary" className="text-sm">
                    {app}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <div className="text-center py-8">
        <button
          onClick={onNewSearch}
          className="px-6 py-3 text-base font-semibold bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg transition-colors"
        >
          Planificar Otro Viaje
        </button>
      </div>
    </div>
  );
}
