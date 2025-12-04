"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, DollarSign, Users, Trash2, Eye, Loader2 } from "lucide-react";
import { listItineraries, deleteItinerary, getItineraryById } from "@/lib/api/client";
import type { SavedItineraryMetadata, ItineraryResponse } from "@/lib/api/types";

interface SavedListProps {
  onSelectItinerary: (itinerary: ItineraryResponse) => void;
  onBack: () => void;
}

export function SavedList({ onSelectItinerary, onBack }: SavedListProps) {
  const [itineraries, setItineraries] = useState<SavedItineraryMetadata[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  useEffect(() => {
    loadItineraries();
  }, []);

  const loadItineraries = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await listItineraries();
      setItineraries(response.itineraries);
    } catch (err) {
      console.error('Error loading itineraries:', err);
      setError('Error al cargar los itinerarios guardados');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();

    if (!confirm('¿Estás seguro de que quieres eliminar este itinerario?')) {
      return;
    }

    try {
      setDeletingId(id);
      await deleteItinerary(id);
      setItineraries(prev => prev.filter(itin => itin.id !== id));
    } catch (err) {
      console.error('Error deleting itinerary:', err);
      alert('Error al eliminar el itinerario');
    } finally {
      setDeletingId(null);
    }
  };

  const handleView = async (id: string) => {
    try {
      setLoadingId(id);
      const saved = await getItineraryById(id);
      onSelectItinerary(saved.data);
    } catch (err) {
      console.error('Error loading itinerary:', err);
      alert('Error al cargar el itinerario');
    } finally {
      setLoadingId(null);
    }
  };

  const formatDate = (isoDate: string) => {
    try {
      const date = new Date(isoDate);
      return date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return isoDate;
    }
  };

  const getBudgetBadgeColor = (level?: string) => {
    switch (level) {
      case 'economico':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'intermedio':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'costoso':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400';
      default:
        return '';
    }
  };

  if (loading) {
    return (
      <div className="w-full max-w-4xl mx-auto">
        <Card className="border-2">
          <CardContent className="py-16 text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
            <p className="text-muted-foreground mt-4">Cargando itinerarios...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full max-w-4xl mx-auto">
        <Card className="border-2 border-red-200">
          <CardContent className="py-16 text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={onBack}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
            >
              Volver
            </button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Itinerarios Guardados</h2>
          <p className="text-muted-foreground mt-1">
            {itineraries.length} {itineraries.length === 1 ? 'itinerario' : 'itinerarios'}
          </p>
        </div>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
        >
          Volver
        </button>
      </div>

      {/* Empty state */}
      {itineraries.length === 0 && (
        <Card className="border-2">
          <CardContent className="py-16 text-center">
            <p className="text-muted-foreground text-lg">
              No tienes itinerarios guardados aún
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Cuando generes un itinerario, podrás guardarlo para verlo más tarde
            </p>
          </CardContent>
        </Card>
      )}

      {/* List of itineraries */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {itineraries.map((itin) => (
          <Card
            key={itin.id}
            className="border-2 hover:border-primary/40 transition-all cursor-pointer group relative overflow-hidden"
            onClick={() => handleView(itin.id)}
          >
            {loadingId === itin.id && (
              <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-10">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            )}

            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <CardTitle className="text-xl group-hover:text-primary transition-colors">
                    {itin.title}
                  </CardTitle>
                  <CardDescription className="text-sm mt-1">
                    Guardado el {formatDate(itin.saved_at)}
                  </CardDescription>
                </div>
                <button
                  onClick={(e) => handleDelete(itin.id, e)}
                  disabled={deletingId === itin.id}
                  className="p-2 rounded-md hover:bg-red-100 dark:hover:bg-red-900/30 text-muted-foreground hover:text-red-600 transition-colors disabled:opacity-50"
                  title="Eliminar"
                >
                  {deletingId === itin.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </button>
              </div>
            </CardHeader>

            <CardContent className="space-y-3">
              {/* Destination */}
              {itin.preview.destino && (
                <div className="text-lg font-semibold">
                  {itin.preview.destino}
                </div>
              )}

              {/* Dates */}
              {itin.preview.fecha_ida && itin.preview.fecha_vuelta && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>
                    {itin.preview.fecha_ida} → {itin.preview.fecha_vuelta}
                  </span>
                </div>
              )}

              {/* People and Budget */}
              <div className="flex items-center gap-4 flex-wrap">
                {itin.preview.num_personas && (
                  <div className="flex items-center gap-1.5 text-sm">
                    <Users className="h-4 w-4" />
                    <span>{itin.preview.num_personas} {itin.preview.num_personas === 1 ? 'persona' : 'personas'}</span>
                  </div>
                )}

                {itin.preview.budget_level && (
                  <Badge variant="secondary" className={getBudgetBadgeColor(itin.preview.budget_level)}>
                    {itin.preview.budget_level === 'economico' ? 'Económico' :
                     itin.preview.budget_level === 'intermedio' ? 'Intermedio' : 'Costoso'}
                  </Badge>
                )}
              </div>

              {/* Total price */}
              {itin.preview.presupuesto_total && (
                <div className="flex items-center gap-2 pt-2 border-t">
                  <DollarSign className="h-4 w-4 text-primary" />
                  <span className="text-lg font-bold text-primary">
                    ${itin.preview.presupuesto_total.toLocaleString()}
                  </span>
                  <span className="text-xs text-muted-foreground">total</span>
                </div>
              )}

              {/* View button */}
              <div className="pt-2">
                <div className="flex items-center gap-2 text-sm text-primary group-hover:underline">
                  <Eye className="h-4 w-4" />
                  <span>Ver itinerario completo</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
