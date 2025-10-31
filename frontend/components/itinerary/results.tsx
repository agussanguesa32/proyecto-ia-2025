"use client";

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
  ArrowRight,
} from "lucide-react";
import type { ItineraryResponse } from "@/lib/api/types";

interface ResultsProps {
  data: ItineraryResponse;
  onNewSearch: () => void;
}

export function Results({ data, onNewSearch }: ResultsProps) {
  const { vuelos, itinerario } = data;

  if (!vuelos || !itinerario) {
    return null;
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Header with New Search Button */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Tu Itinerario Está Listo</h2>
          <p className="text-muted-foreground mt-1">
            Revisa todos los detalles de tu viaje
          </p>
        </div>
        <button
          onClick={onNewSearch}
          className="px-4 py-2 text-sm font-medium text-primary hover:bg-primary/10 rounded-md transition-colors"
        >
          Nueva búsqueda
        </button>
      </div>

      {/* Flights Section */}
      <section className="space-y-4">
        <h3 className="text-2xl font-bold flex items-center gap-2">
          <Plane className="h-6 w-6 text-primary" />
          Vuelos
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Outbound Flight */}
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plane className="h-5 w-5 text-primary" />
                Vuelo de Ida
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-lg">{vuelos.ida.aerolinea}</span>
                  <Badge variant="secondary">{vuelos.ida.numero_vuelo}</Badge>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="space-y-1">
                    <p className="text-muted-foreground">Salida</p>
                    <p className="font-semibold text-lg">{vuelos.ida.hora_salida}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-muted-foreground">Llegada</p>
                    <p className="font-semibold text-lg">{vuelos.ida.hora_llegada}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t">
                  <div className="flex items-center gap-4 text-sm">
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {vuelos.ida.duracion}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {vuelos.ida.escalas === 0 ? "Directo" : `${vuelos.ida.escalas} escala(s)`}
                    </span>
                  </div>
                </div>
                <div className="pt-2">
                  <span className="text-2xl font-bold text-primary">
                    ${vuelos.ida.precio}
                  </span>
                  <span className="text-muted-foreground text-sm ml-2">USD por persona</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Return Flight */}
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plane className="h-5 w-5 text-primary rotate-180" />
                Vuelo de Vuelta
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-lg">{vuelos.vuelta.aerolinea}</span>
                  <Badge variant="secondary">{vuelos.vuelta.numero_vuelo}</Badge>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="space-y-1">
                    <p className="text-muted-foreground">Salida</p>
                    <p className="font-semibold text-lg">{vuelos.vuelta.hora_salida}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-muted-foreground">Llegada</p>
                    <p className="font-semibold text-lg">{vuelos.vuelta.hora_llegada}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t">
                  <div className="flex items-center gap-4 text-sm">
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {vuelos.vuelta.duracion}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {vuelos.vuelta.escalas === 0 ? "Directo" : `${vuelos.vuelta.escalas} escala(s)`}
                    </span>
                  </div>
                </div>
                <div className="pt-2">
                  <span className="text-2xl font-bold text-primary">
                    ${vuelos.vuelta.precio}
                  </span>
                  <span className="text-muted-foreground text-sm ml-2">USD por persona</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Total Price */}
        <Card className="bg-primary/5 border-2 border-primary/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Precio Total de Vuelos</p>
                <p className="text-3xl font-bold text-primary">${vuelos.precio_total} USD</p>
              </div>
              <DollarSign className="h-12 w-12 text-primary/50" />
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Trip Summary */}
      <section>
        <Card className="border-2">
          <CardHeader>
            <CardTitle className="text-2xl">Resumen del Viaje</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <MapPin className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Destino</p>
                  <p className="font-semibold text-lg">{itinerario.resumen.destino}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Calendar className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Duración</p>
                  <p className="font-semibold text-lg">
                    {itinerario.resumen.duracion_dias} días
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <DollarSign className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Presupuesto Estimado</p>
                  <p className="font-semibold text-lg">
                    ${itinerario.resumen.presupuesto_total_estimado.toLocaleString()} USD
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Daily Itinerary */}
      <section className="space-y-4">
        <h3 className="text-2xl font-bold flex items-center gap-2">
          <Calendar className="h-6 w-6 text-primary" />
          Itinerario Diario
        </h3>
        <div className="space-y-6">
          {itinerario.itinerario_diario.map((dia) => (
            <Card key={dia.dia} className="border-2">
              <CardHeader className="bg-primary/5">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl">
                      Día {dia.dia}: {dia.titulo}
                    </CardTitle>
                    <CardDescription className="text-base mt-1">
                      {dia.fecha}
                    </CardDescription>
                  </div>
                  <Badge variant="secondary" className="text-sm px-3 py-1">
                    ${dia.presupuesto_dia} USD
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                {/* Activities */}
                <div className="space-y-3">
                  <h4 className="font-semibold flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Actividades
                  </h4>
                  <div className="space-y-3">
                    {dia.actividades.map((actividad, idx) => (
                      <div
                        key={idx}
                        className="flex gap-4 p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                      >
                        <div className="flex-shrink-0">
                          <Badge variant="outline" className="font-mono">
                            {actividad.hora}
                          </Badge>
                        </div>
                        <div className="flex-1 space-y-1">
                          <p className="font-semibold">{actividad.actividad}</p>
                          <p className="text-sm text-muted-foreground">
                            {actividad.descripcion}
                          </p>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {actividad.duracion}
                            </span>
                            {actividad.precio_estimado > 0 && (
                              <span className="flex items-center gap-1 font-semibold text-primary">
                                <DollarSign className="h-3 w-3" />
                                ${actividad.precio_estimado}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Restaurants */}
                {dia.comidas_recomendadas.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-semibold flex items-center gap-2">
                      <Utensils className="h-4 w-4" />
                      Restaurantes Recomendados
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {dia.comidas_recomendadas.map((comida, idx) => (
                        <div
                          key={idx}
                          className="p-4 rounded-lg border bg-card"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <Badge variant="secondary" className="mb-2">
                                {comida.tipo}
                              </Badge>
                              <p className="font-semibold">{comida.restaurante}</p>
                            </div>
                            <span className="text-sm font-semibold text-primary">
                              ${comida.precio_estimado}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {comida.descripcion}
                          </p>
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

      {/* Budget */}
      <section className="space-y-4">
        <h3 className="text-2xl font-bold flex items-center gap-2">
          <CreditCard className="h-6 w-6 text-primary" />
          Presupuesto Detallado
        </h3>
        <Card className="border-2">
          <CardContent className="p-6">
            <div className="space-y-4">
              <BudgetItem
                label="Vuelos"
                amount={itinerario.presupuesto_detallado.vuelos_total}
              />
              <BudgetItem
                label="Alojamiento"
                amount={itinerario.presupuesto_detallado.alojamiento_estimado}
              />
              <BudgetItem
                label="Actividades"
                amount={itinerario.presupuesto_detallado.actividades_total}
              />
              <BudgetItem
                label="Comidas"
                amount={itinerario.presupuesto_detallado.comidas_total}
              />
              <BudgetItem
                label="Transporte Local"
                amount={itinerario.presupuesto_detallado.transporte_local}
              />
              <div className="border-t pt-4 mt-4">
                <div className="flex items-center justify-between text-lg font-semibold">
                  <span>Total por Persona</span>
                  <span className="text-primary">
                    ${itinerario.presupuesto_detallado.total_por_persona.toLocaleString()} USD
                  </span>
                </div>
                <div className="flex items-center justify-between text-2xl font-bold mt-2">
                  <span>Total General</span>
                  <span className="text-primary">
                    ${itinerario.presupuesto_detallado.total_general.toLocaleString()} USD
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
          {/* What to Bring */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Luggage className="h-5 w-5" />
                Qué Llevar
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {itinerario.recomendaciones.que_llevar.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <ArrowRight className="h-4 w-4 text-primary mt-1 flex-shrink-0" />
                    <span className="text-sm">{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Weather */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cloud className="h-5 w-5" />
                Clima
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{itinerario.recomendaciones.clima}</p>
            </CardContent>
          </Card>

          {/* Currency */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Moneda Local
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{itinerario.recomendaciones.moneda_local}</p>
            </CardContent>
          </Card>

          {/* Language */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Languages className="h-5 w-5" />
                Idioma
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{itinerario.recomendaciones.idioma}</p>
            </CardContent>
          </Card>
        </div>

        {/* Important Tips */}
        <Card className="border-2 border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5" />
              Consejos Importantes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {itinerario.recomendaciones.consejos_importantes.map((consejo, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <ArrowRight className="h-4 w-4 text-primary mt-1 flex-shrink-0" />
                  <span className="text-sm">{consejo}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Useful Apps */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Smartphone className="h-5 w-5" />
              Apps Útiles
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {itinerario.recomendaciones.apps_utiles.map((app, idx) => (
                <Badge key={idx} variant="secondary" className="text-sm">
                  {app}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function BudgetItem({ label, amount }: { label: string; amount: number }) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold">${amount.toLocaleString()} USD</span>
    </div>
  );
}
