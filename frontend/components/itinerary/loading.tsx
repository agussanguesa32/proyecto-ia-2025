"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Plane, Sparkles, MapPin, DollarSign } from "lucide-react";

export function LoadingState() {
  return (
    <div className="w-full max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <Card className="border-2 border-primary/20">
        <CardContent className="p-12">
          <div className="flex flex-col items-center justify-center space-y-6">
            {/* Animated icons */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center justify-center">
                <Plane className="h-12 w-12 text-primary animate-bounce" />
              </div>
              <div className="h-24 w-24 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
            </div>

            {/* Loading text */}
            <div className="text-center space-y-2">
              <h3 className="text-2xl font-bold text-primary">
                Generando tu itinerario perfecto
              </h3>
              <p className="text-muted-foreground">
                Esto puede tomar unos segundos...
              </p>
            </div>

            {/* Loading steps */}
            <div className="w-full max-w-md space-y-4 pt-8">
              <LoadingStep
                icon={<Plane className="h-5 w-5" />}
                text="Buscando los mejores vuelos"
                delay={0}
              />
              <LoadingStep
                icon={<Sparkles className="h-5 w-5" />}
                text="Generando actividades con IA"
                delay={1}
              />
              <LoadingStep
                icon={<MapPin className="h-5 w-5" />}
                text="Organizando itinerario día a día"
                delay={2}
              />
              <LoadingStep
                icon={<DollarSign className="h-5 w-5" />}
                text="Calculando presupuesto detallado"
                delay={3}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function LoadingStep({
  icon,
  text,
  delay,
}: {
  icon: React.ReactNode;
  text: string;
  delay: number;
}) {
  return (
    <div
      className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 animate-in fade-in slide-in-from-left duration-500"
      style={{ animationDelay: `${delay * 200}ms` }}
    >
      <div className="flex-shrink-0 text-primary">{icon}</div>
      <div className="flex-1">
        <p className="text-sm font-medium">{text}</p>
      </div>
      <div className="flex gap-1">
        <div
          className="h-2 w-2 rounded-full bg-primary animate-pulse"
          style={{ animationDelay: "0ms" }}
        />
        <div
          className="h-2 w-2 rounded-full bg-primary animate-pulse"
          style={{ animationDelay: "150ms" }}
        />
        <div
          className="h-2 w-2 rounded-full bg-primary animate-pulse"
          style={{ animationDelay: "300ms" }}
        />
      </div>
    </div>
  );
}
