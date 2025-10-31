"use client";

import { useEffect, useState, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Plane, Hotel, Calendar, Sparkles, MapPin, DollarSign, Check } from "lucide-react";
import SplitText from "@/components/SplitText";
import { getJobProgress, getJobResult } from "@/lib/api/client";
import type { ItineraryResponse } from "@/lib/api/types";

interface LoadingStep {
  id: number;
  icon: React.ReactNode;
  text: string;
  subtext: string;
  status: 'pending' | 'active' | 'completed';
}

interface Props {
  jobId?: string;
  onComplete?: (data: ItineraryResponse) => void;
  onError?: (message: string) => void;
}

export function LoadingState({ jobId, onComplete, onError }: Props) {
  const [steps, setSteps] = useState<LoadingStep[]>([
    {
      id: 1,
      icon: <Plane className="h-6 w-6" />,
      text: "Buscando vuelos",
      subtext: "Comparando aerolíneas y horarios...",
      status: 'active'
    },
    {
      id: 2,
      icon: <Hotel className="h-6 w-6" />,
      text: "Seleccionando alojamiento",
      subtext: "Encontrando el mejor hotel para tu presupuesto...",
      status: 'pending'
    },
    {
      id: 3,
      icon: <Calendar className="h-6 w-6" />,
      text: "Generando itinerario",
      subtext: "IA organizando actividades día a día...",
      status: 'pending'
    },
    {
      id: 4,
      icon: <MapPin className="h-6 w-6" />,
      text: "Optimizando rutas",
      subtext: "Agrupando lugares por proximidad...",
      status: 'pending'
    },
    {
      id: 5,
      icon: <DollarSign className="h-6 w-6" />,
      text: "Calculando presupuesto",
      subtext: "Desglosando todos los costos...",
      status: 'pending'
    }
  ]);

  const [progress, setProgress] = useState(0);

  // Polling real del backend si hay jobId
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!jobId) return;
    // Limpieza previa
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
    }

    const updateStepsByBackendStep = (backendStep: string) => {
      const mapOrder = [
        { key: "Buscando vuelos", id: 1 },
        { key: "Alojamiento", id: 2 },
        { key: "Generando", id: 3 },
        { key: "rutas", id: 4 },
        { key: "Presupuesto", id: 5 },
      ];
      // Encontrar el índice activo basado en texto aproximado
      const activeIdx = mapOrder.findIndex(m => backendStep.toLowerCase().includes(m.key.toLowerCase()));
      setSteps(prev => prev.map((s, i) => {
        if (activeIdx === -1) return s; // no cambiar si no se reconoce
        if (i < activeIdx) return { ...s, status: 'completed' };
        if (i === activeIdx) return { ...s, status: 'active' };
        return { ...s, status: 'pending' };
      }));
    };

    const poll = async () => {
      try {
        const p = await getJobProgress(jobId);
        setProgress(Math.max(0, Math.min(100, p.progress)));
        if (p.step) updateStepsByBackendStep(p.step);

        if (p.status === 'failed') {
          if (onError) onError(p.error || 'Error en el job');
          if (pollingRef.current) clearInterval(pollingRef.current);
        }
        if (p.status === 'completed') {
          const res = await getJobResult(jobId);
          if ((res as any).success) {
            if (onComplete) onComplete(res as ItineraryResponse);
          } else if ((res as any).status && (res as any).status !== 'completed') {
            // aún no listo, continuar
          }
          if (pollingRef.current) clearInterval(pollingRef.current);
        }
      } catch (e: any) {
        if (onError) onError(e?.message || 'Error al consultar progreso');
        if (pollingRef.current) clearInterval(pollingRef.current);
      }
    };

    // primer tick rápido
    poll();
    pollingRef.current = setInterval(poll, 1200);
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [jobId, onComplete, onError]);

  // Si no hay jobId, mantener fallback de simulación
  useEffect(() => {
    if (jobId) return;
    const stepDuration = 3000;
    const totalSteps = steps.length;
    const interval = setInterval(() => {
      setSteps(prevSteps => {
        const activeIndex = prevSteps.findIndex(s => s.status === 'active');
        if (activeIndex === -1 || activeIndex >= totalSteps - 1) return prevSteps;
        const newSteps = [...prevSteps];
        newSteps[activeIndex].status = 'completed';
        newSteps[activeIndex + 1].status = 'active';
        return newSteps;
      });
      setProgress(prev => {
        const newProgress = prev + (100 / totalSteps);
        return newProgress >= 100 ? 100 : newProgress;
      });
    }, stepDuration);
    return () => clearInterval(interval);
  }, [jobId, steps.length]);

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8 animate-in fade-in duration-700">
      {/* Main Card */}
      <Card className="border-2 border-primary/30 overflow-hidden relative shadow-[0_0_60px_-20px_rgba(59,130,246,0.5)]">
        {/* Animated background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-purple-500/5 to-blue-500/5 animate-pulse" />
        <div className="absolute -inset-1 bg-[conic-gradient(from_0deg,rgba(59,130,246,0.2),rgba(168,85,247,0.2),rgba(59,130,246,0.2))] blur-2xl opacity-40 animate-spin" style={{ animationDuration: '10s' }} />

        {/* Progress bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-muted overflow-hidden">
          <div
            className="h-full relative transition-all duration-700 ease-out"
            style={{ width: `${progress}%`, backgroundImage: 'linear-gradient(90deg, rgba(59,130,246,0.9), rgba(168,85,247,0.9), rgba(236,72,153,0.9))' }}
          >
            <div className="absolute inset-0 opacity-40" style={{
              backgroundImage: 'repeating-linear-gradient(45deg, rgba(255,255,255,0.3) 0, rgba(255,255,255,0.3) 10px, transparent 10px, transparent 20px)'
            }} />
          </div>
        </div>

        <CardContent className="p-12 relative z-10">
          <div className="flex flex-col items-center justify-center space-y-8">
            {/* Animated central icon */}
            <div className="relative">
              {/* Outer rotating ring */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="h-32 w-32 rounded-full border-4 border-primary/20 border-t-primary animate-spin"
                     style={{ animationDuration: '3s' }} />
              </div>

              {/* Middle pulsing ring */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="h-24 w-24 rounded-full border-2 border-purple-500/30 animate-ping"
                     style={{ animationDuration: '2s' }} />
              </div>

              {/* Central icon */}
              <div className="relative h-32 w-32 flex items-center justify-center">
                <div className="p-6 rounded-full bg-gradient-to-br from-primary/20 to-purple-500/20 backdrop-blur-sm">
                  <Sparkles className="h-12 w-12 text-primary animate-pulse" />
                </div>
              </div>
            </div>

            {/* Main title with SplitText */}
            <div className="text-center space-y-3">
              <SplitText
                text="Creando tu viaje perfecto"
                tag="h2"
                splitType="words"
                delay={100}
                duration={0.8}
                className="text-4xl font-bold bg-gradient-to-r from-primary via-purple-500 to-blue-500 bg-clip-text text-transparent"
                threshold={0}
              />
              <SplitText
                text="Nuestro modelo de IA está trabajando en cada detalle..."
                tag="p"
                splitType="chars"
                delay={30}
                duration={0.5}
                className="text-muted-foreground text-lg"
                threshold={0}
              />
            </div>

            {/* Progress percentage */}
            <div className="text-center">
              <div className="text-5xl font-bold text-primary tabular-nums">
                {Math.round(progress)}%
              </div>
              <p className="text-sm text-muted-foreground mt-1">Completado</p>
            </div>

            {/* Loading steps */}
            <div className="w-full max-w-2xl space-y-3 pt-4">
              {steps.map((step, index) => (
                <LoadingStepItem
                  key={step.id}
                  step={step}
                  index={index}
                />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Fun facts card */}
      <Card className="border-2 border-muted">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 text-primary">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-medium mb-1">💡 ¿Sabías que?</p>
              <p className="text-sm text-muted-foreground">
                Nuestro modelo de IA analiza miles de datos para crear el itinerario perfecto: precios históricos,
                reseñas de viajeros, distancias, horarios y tu presupuesto seleccionado.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function LoadingStepItem({ step, index }: { step: LoadingStep; index: number }) {
  const getStatusStyles = () => {
    switch (step.status) {
      case 'completed':
        return 'bg-primary/10 border-primary/50';
      case 'active':
        return 'bg-gradient-to-r from-primary/10 via-purple-500/10 to-blue-500/10 border-primary animate-pulse';
      case 'pending':
        return 'bg-muted/30 border-muted';
    }
  };

  const getIconStyles = () => {
    switch (step.status) {
      case 'completed':
        return 'bg-primary text-primary-foreground';
      case 'active':
        return 'bg-gradient-to-br from-primary to-purple-500 text-white';
      case 'pending':
        return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div
      className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all duration-500 ${getStatusStyles()}`}
      style={{
        animationDelay: `${index * 100}ms`,
        transform: step.status === 'active' ? 'scale(1.02)' : 'scale(1)'
      }}
    >
      {/* Icon */}
      <div className={`flex-shrink-0 p-3 rounded-xl transition-all duration-500 ${getIconStyles()}`}>
        {step.status === 'completed' ? (
          <Check className="h-6 w-6" />
        ) : (
          step.icon
        )}
      </div>

      {/* Text content */}
      <div className="flex-1 min-w-0">
        <p className={`font-semibold transition-colors ${
          step.status === 'active' ? 'text-primary' :
          step.status === 'completed' ? 'text-foreground' :
          'text-muted-foreground'
        }`}>
          {step.text}
        </p>
        <p className={`text-sm transition-all duration-300 ${
          step.status === 'active'
            ? 'text-muted-foreground opacity-100'
            : 'opacity-0 h-0 overflow-hidden'
        }`}>
          {step.subtext}
        </p>
      </div>

      {/* Status indicator */}
      <div className="flex-shrink-0">
        {step.status === 'active' && (
          <div className="flex gap-1">
            <div className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        )}
        {step.status === 'completed' && (
          <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
            <Check className="h-4 w-4 text-primary" />
          </div>
        )}
      </div>
    </div>
  );
}
