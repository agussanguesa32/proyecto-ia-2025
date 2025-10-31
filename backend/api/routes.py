"""
API routes for the Travel Planner backend.
"""
from fastapi import APIRouter, HTTPException
from api.models import (
    ItineraryRequest,
    ItineraryResponse,
    ErrorResponse,
    VuelosData,
    VueloInfo,
    ItinerarioData
)
from services.gemini_service import GeminiService
from services.flight_service import FlightService
from config.settings import settings
import traceback

router = APIRouter()


@router.post("/generate-itinerary", response_model=ItineraryResponse)
async def generate_itinerary(request: ItineraryRequest):
    """
    Generate a complete travel itinerary with flights and daily activities.

    Args:
        request: ItineraryRequest with trip details

    Returns:
        ItineraryResponse with flights and itinerary data
    """
    try:
        # Validate API key
        settings.validate()

        # Initialize services
        flight_service = FlightService()
        gemini_service = GeminiService()

        # Step 1: Search for flights
        vuelos_data = flight_service.buscar_vuelos(
            request.origen,
            request.destino,
            request.fecha_ida,
            request.fecha_vuelta,
            request.num_personas
        )

        # Step 2: Generate itinerary with AI
        itinerario_data = gemini_service.generar_itinerario(
            request.origen,
            request.destino,
            request.fecha_ida,
            request.fecha_vuelta,
            request.num_personas,
            vuelos_data
        )

        # Convert to Pydantic models
        vuelos = VuelosData(
            ida=VueloInfo(**vuelos_data['ida']),
            vuelta=VueloInfo(**vuelos_data['vuelta']),
            precio_total=vuelos_data.get('precio_total',
                vuelos_data['ida']['precio'] + vuelos_data['vuelta']['precio'])
        )

        # Parse itinerario data
        itinerario = ItinerarioData(**itinerario_data)

        return ItineraryResponse(
            success=True,
            message="Itinerary generated successfully",
            data={
                "origen": request.origen,
                "destino": request.destino,
                "fecha_ida": request.fecha_ida,
                "fecha_vuelta": request.fecha_vuelta,
                "num_personas": request.num_personas
            },
            vuelos=vuelos,
            itinerario=itinerario
        )

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        error_detail = str(e)
        if settings.DEBUG:
            error_detail += f"\n\nTraceback:\n{traceback.format_exc()}"
        raise HTTPException(status_code=500, detail=error_detail)


@router.get("/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "service": "Travel Planner API",
        "version": "1.0.0"
    }
