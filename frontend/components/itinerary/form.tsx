"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Plane, Calendar, Users, Wallet } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import type { ItineraryRequest } from "@/lib/api/types";

interface ItineraryFormProps {
  onSubmit: (data: ItineraryRequest) => void;
  isLoading: boolean;
}

export function ItineraryForm({ onSubmit, isLoading }: ItineraryFormProps) {
  const [formData, setFormData] = useState<ItineraryRequest>({
    origen: "",
    destino: "",
    fecha_ida: "",
    fecha_vuelta: "",
    num_personas: 1,
    budget_level: "intermedio",
    currency: 'USD',
    preferencias: "",
  });

  const [fechaIdaDate, setFechaIdaDate] = useState<Date>();
  const [fechaVueltaDate, setFechaVueltaDate] = useState<Date>();

  const [errors, setErrors] = useState<Partial<Record<keyof ItineraryRequest, string>>>({});

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof ItineraryRequest, string>> = {};

    if (!formData.origen.trim()) {
      newErrors.origen = "El origen es requerido";
    }

    if (!formData.destino.trim()) {
      newErrors.destino = "El destino es requerido";
    }

    if (!formData.fecha_ida) {
      newErrors.fecha_ida = "La fecha de ida es requerida";
    }

    if (!formData.fecha_vuelta) {
      newErrors.fecha_vuelta = "La fecha de vuelta es requerida";
    }

    if (formData.fecha_ida && formData.fecha_vuelta) {
      const ida = new Date(formData.fecha_ida);
      const vuelta = new Date(formData.fecha_vuelta);
      if (vuelta <= ida) {
        newErrors.fecha_vuelta = "La fecha de vuelta debe ser posterior a la fecha de ida";
      }
    }

    if (formData.num_personas < 1) {
      newErrors.num_personas = "Debe haber al menos 1 persona";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const handleChange = (field: keyof ItineraryRequest, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <Card className="w-full max-w-4xl mx-auto shadow-2xl border-2">
      <CardHeader className="space-y-4 pb-8">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
            <Plane className="h-6 w-6 text-primary" />
          </div>
          <div>
            <CardTitle className="text-3xl font-bold">Travel Planner AI</CardTitle>
            <CardDescription className="text-base mt-1">
              Genera tu itinerario de viaje perfecto con inteligencia artificial
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Origen y Destino */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="origen" className="text-base font-semibold">
                Origen
              </Label>
              <div className="relative">
                <Input
                  id="origen"
                  placeholder="Ej: Buenos Aires, Argentina"
                  value={formData.origen}
                  onChange={(e) => handleChange("origen", e.target.value)}
                  disabled={isLoading}
                  className={`h-11 ${errors.origen ? "border-red-500" : ""}`}
                />
              </div>
              {errors.origen && (
                <p className="text-sm text-red-500">{errors.origen}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="destino" className="text-base font-semibold">
                Destino
              </Label>
              <Input
                id="destino"
                placeholder="Ej: Miami, USA"
                value={formData.destino}
                onChange={(e) => handleChange("destino", e.target.value)}
                disabled={isLoading}
                className={`h-11 ${errors.destino ? "border-red-500" : ""}`}
              />
              {errors.destino && (
                <p className="text-sm text-red-500">{errors.destino}</p>
              )}
            </div>
          </div>

          {/* Fechas */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-base font-semibold flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Fecha de Ida
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    disabled={isLoading}
                    className={cn(
                      "w-full h-11 justify-start text-left font-normal",
                      !fechaIdaDate && "text-muted-foreground",
                      errors.fecha_ida && "border-red-500"
                    )}
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    {fechaIdaDate ? format(fechaIdaDate, "PPP", { locale: es }) : "Selecciona una fecha"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={fechaIdaDate}
                    onSelect={(date) => {
                      setFechaIdaDate(date);
                      if (date) {
                        handleChange("fecha_ida", format(date, "yyyy-MM-dd"));
                      }
                    }}
                    disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              {errors.fecha_ida && (
                <p className="text-sm text-red-500">{errors.fecha_ida}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-base font-semibold flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Fecha de Vuelta
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    disabled={isLoading}
                    className={cn(
                      "w-full h-11 justify-start text-left font-normal",
                      !fechaVueltaDate && "text-muted-foreground",
                      errors.fecha_vuelta && "border-red-500"
                    )}
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    {fechaVueltaDate ? format(fechaVueltaDate, "PPP", { locale: es }) : "Selecciona una fecha"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={fechaVueltaDate}
                    onSelect={(date) => {
                      setFechaVueltaDate(date);
                      if (date) {
                        handleChange("fecha_vuelta", format(date, "yyyy-MM-dd"));
                      }
                    }}
                    disabled={(date) => {
                      const minDate = fechaIdaDate || new Date(new Date().setHours(0, 0, 0, 0));
                      return date <= minDate;
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              {errors.fecha_vuelta && (
                <p className="text-sm text-red-500">{errors.fecha_vuelta}</p>
              )}
            </div>
          </div>

          {/* Número de Personas */}
          <div className="space-y-2">
            <Label htmlFor="num_personas" className="text-base font-semibold flex items-center gap-2">
              <Users className="h-4 w-4" />
              Número de Personas
            </Label>
            <Input
              id="num_personas"
              type="number"
              min="1"
              max="20"
              value={formData.num_personas}
              onChange={(e) => handleChange("num_personas", parseInt(e.target.value) || 1)}
              disabled={isLoading}
              className={`h-11 max-w-xs ${errors.num_personas ? "border-red-500" : ""}`}
            />
            {errors.num_personas && (
              <p className="text-sm text-red-500">{errors.num_personas}</p>
            )}
          </div>

          {/* Nivel de Presupuesto */}
          <div className="space-y-3">
            <Label className="text-base font-semibold flex items-center gap-2">
              <Wallet className="h-4 w-4" />
              Nivel de Presupuesto
            </Label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => handleChange("budget_level", "economico")}
                disabled={isLoading}
                className={`p-4 rounded-lg border-2 transition-all ${
                  formData.budget_level === "economico"
                    ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                    : "border-gray-200 hover:border-primary/50"
                } disabled:opacity-50`}
              >
                <div className="text-left space-y-2">
                  <div className="font-semibold text-lg">💰 Económico</div>
                  <div className="text-sm text-muted-foreground">
                    Hostales, comidas locales, actividades gratuitas
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleChange("budget_level", "intermedio")}
                disabled={isLoading}
                className={`p-4 rounded-lg border-2 transition-all ${
                  formData.budget_level === "intermedio"
                    ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                    : "border-gray-200 hover:border-primary/50"
                } disabled:opacity-50`}
              >
                <div className="text-left space-y-2">
                  <div className="font-semibold text-lg">💎 Intermedio</div>
                  <div className="text-sm text-muted-foreground">
                    Hoteles 3*, restaurantes mid-range, tours organizados
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleChange("budget_level", "costoso")}
                disabled={isLoading}
                className={`p-4 rounded-lg border-2 transition-all ${
                  formData.budget_level === "costoso"
                    ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                    : "border-gray-200 hover:border-primary/50"
                } disabled:opacity-50`}
              >
                <div className="text-left space-y-2">
                  <div className="font-semibold text-lg">👑 Costoso</div>
                  <div className="text-sm text-muted-foreground">
                    Hoteles 4-5*, experiencias premium, restaurantes gourmet
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Moneda */}
          <div className="space-y-2">
            <Label className="text-base font-semibold">Moneda</Label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => handleChange("currency", 'USD')}
                disabled={isLoading}
                className={`px-4 py-2 rounded-lg border-2 transition-all ${
                  formData.currency === 'USD'
                    ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                    : "border-gray-200 hover:border-primary/50"
                } disabled:opacity-50`}
              >
                USD
              </button>
              <button
                type="button"
                onClick={() => handleChange("currency", 'ARS')}
                disabled={isLoading}
                className={`px-4 py-2 rounded-lg border-2 transition-all ${
                  formData.currency === 'ARS'
                    ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                    : "border-gray-200 hover:border-primary/50"
                } disabled:opacity-50`}
              >
                ARS
              </button>
            </div>
          </div>

          {/* Preferencias */}
          <div className="space-y-2">
            <Label htmlFor="preferencias" className="text-base font-semibold">
              Preferencias (Opcional)
            </Label>
            <textarea
              id="preferencias"
              placeholder="Ej: Comida vegetariana, actividades culturales, sin caminatas largas..."
              value={formData.preferencias}
              onChange={(e) => handleChange("preferencias", e.target.value)}
              disabled={isLoading}
              rows={3}
              className="w-full px-3 py-2 border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 bg-background"
              maxLength={500}
            />
            <p className="text-xs text-muted-foreground">
              Describe requisitos especiales o preferencias para tu viaje
            </p>
          </div>

          {/* Submit Button */}
          <div className="pt-4">
            <Button
              type="submit"
              size="lg"
              disabled={isLoading}
              className="w-full h-12 text-base font-semibold"
            >
              {isLoading ? (
                <>
                  <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Generando itinerario...
                </>
              ) : (
                <>
                  <Plane className="h-5 w-5 mr-2" />
                  Generar Itinerario
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
