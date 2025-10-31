"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plane, Calendar, Users } from "lucide-react";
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
  });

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

  // Set default dates (today and 7 days from now)
  const today = new Date().toISOString().split("T")[0];
  const weekFromNow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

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
              <Label htmlFor="fecha_ida" className="text-base font-semibold flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Fecha de Ida
              </Label>
              <Input
                id="fecha_ida"
                type="date"
                value={formData.fecha_ida}
                onChange={(e) => handleChange("fecha_ida", e.target.value)}
                disabled={isLoading}
                min={today}
                className={`h-11 ${errors.fecha_ida ? "border-red-500" : ""}`}
              />
              {errors.fecha_ida && (
                <p className="text-sm text-red-500">{errors.fecha_ida}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="fecha_vuelta" className="text-base font-semibold flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Fecha de Vuelta
              </Label>
              <Input
                id="fecha_vuelta"
                type="date"
                value={formData.fecha_vuelta}
                onChange={(e) => handleChange("fecha_vuelta", e.target.value)}
                disabled={isLoading}
                min={formData.fecha_ida || today}
                className={`h-11 ${errors.fecha_vuelta ? "border-red-500" : ""}`}
              />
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
