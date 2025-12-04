"use client";

import { useState } from "react";
import { ItineraryForm } from "@/components/itinerary/form";
import { LoadingState } from "@/components/itinerary/loading";
import { Results } from "@/components/itinerary/results";
import { SavedList } from "@/components/itinerary/saved-list";
import { generateItinerary, ApiError, startItineraryJob } from "@/lib/api/client";
import type { ItineraryRequest, ItineraryResponse } from "@/lib/api/types";
import { BookmarkIcon } from "lucide-react";

type AppState = "form" | "loading" | "results" | "error" | "saved";

export default function Home() {
  const [state, setState] = useState<AppState>("form");
  const [result, setResult] = useState<ItineraryResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);

  const handleSubmit = async (data: ItineraryRequest) => {
    setState("loading");
    setError(null);
    setJobId(null);

    try {
      const start = await startItineraryJob(data);
      setJobId(start.job_id);
    } catch (err) {
      // Fallback al endpoint directo si el async falla
      try {
        const response = await generateItinerary(data);
        setResult(response);
        setState("results");
      } catch (err2) {
        if (err2 instanceof ApiError) {
          setError(err2.message);
        } else {
          setError("Ocurrió un error inesperado. Por favor, intenta nuevamente.");
        }
        setState("error");
      }
    }
  };

  const handleNewSearch = () => {
    setState("form");
    setResult(null);
    setError(null);
    setJobId(null);
  };

  const handleViewSaved = () => {
    setState("saved");
  };

  const handleSelectSavedItinerary = (itinerary: ItineraryResponse) => {
    setResult(itinerary);
    setState("results");
  };

  const handleBackToForm = () => {
    setState("form");
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto px-4 py-8 md:py-16">
        {/* Header */}
        {state !== "results" && (
          <div className="text-center mb-12 animate-in fade-in duration-500">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Travel Planner AI
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Planifica tu próximo viaje con inteligencia artificial. Obtén vuelos, itinerarios detallados y recomendaciones personalizadas al instante.
            </p>
            {state === "form" && (
              <button
                onClick={handleViewSaved}
                className="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground hover:bg-secondary/80 rounded-md transition-colors"
              >
                <BookmarkIcon className="h-4 w-4" />
                Ver Itinerarios Guardados
              </button>
            )}
          </div>
        )}

        {/* Form State */}
        {state === "form" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <ItineraryForm onSubmit={handleSubmit} isLoading={false} />
          </div>
        )}

        {/* Loading State */}
        {state === "loading" && (
          <LoadingState
            jobId={jobId ?? undefined}
            onComplete={(data) => {
              setResult(data);
              setState("results");
            }}
            onError={(msg) => {
              setError(msg);
              setState("error");
            }}
          />
        )}

        {/* Results State */}
        {state === "results" && result && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Results data={result} onNewSearch={handleNewSearch} />
          </div>
        )}

        {/* Error State */}
        {state === "error" && (
          <div className="w-full max-w-2xl mx-auto animate-in fade-in duration-500">
            <div className="bg-red-50 dark:bg-red-950/20 border-2 border-red-200 dark:border-red-900 rounded-xl p-8 text-center">
              <div className="h-16 w-16 rounded-full bg-red-100 dark:bg-red-900/50 flex items-center justify-center mx-auto mb-4">
                <svg
                  className="h-8 w-8 text-red-600 dark:text-red-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-red-900 dark:text-red-100 mb-2">
                Error al Generar el Itinerario
              </h3>
              <p className="text-red-700 dark:text-red-300 mb-6">{error}</p>
              <button
                onClick={handleNewSearch}
                className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
              >
                Intentar Nuevamente
              </button>
            </div>
          </div>
        )}

        {/* Saved Itineraries State */}
        {state === "saved" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <SavedList
              onSelectItinerary={handleSelectSavedItinerary}
              onBack={handleBackToForm}
            />
          </div>
        )}

      </div>
    </main>
  );
}
