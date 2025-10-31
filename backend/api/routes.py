"""
API routes for the Travel Planner backend.
"""
from fastapi import APIRouter, HTTPException, BackgroundTasks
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
from services.progress_service import progress_service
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
            request.num_personas,
            request.currency
        )

        # Step 2: Generate itinerary with AI
        itinerario_data = gemini_service.generar_itinerario(
            request.origen,
            request.destino,
            request.fecha_ida,
            request.fecha_vuelta,
            request.num_personas,
            vuelos_data,
            request.budget_level,
            None,
            request.currency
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
                "num_personas": request.num_personas,
                "budget_level": request.budget_level,
                "currency": request.currency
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


@router.post("/generate-itinerary-async")
async def generate_itinerary_async(request: ItineraryRequest, background_tasks: BackgroundTasks):
    """
    Inicia un job asíncrono para generar un itinerario y devuelve un job_id.
    Permite trackear progreso vía /progress/{job_id} y resultado vía /result/{job_id}.
    """
    try:
        settings.validate()
        job_id = progress_service.create_job()

        def run_job():
            try:
                progress_service.update(job_id, status="running", step="Buscando vuelos", progress=5)
                flight_service = FlightService()
                gemini_service = GeminiService()

                vuelos_data = flight_service.buscar_vuelos(
                    request.origen,
                    request.destino,
                    request.fecha_ida,
                    request.fecha_vuelta,
                    request.num_personas,
                    request.currency
                )

                def cb(pct: int, step: str):
                    progress_service.update(job_id, progress=pct, step=step)

                progress_service.update(job_id, step="Generando itinerario con IA", progress=15)
                itinerario_data = gemini_service.generar_itinerario(
                    request.origen,
                    request.destino,
                    request.fecha_ida,
                    request.fecha_vuelta,
                    request.num_personas,
                    vuelos_data,
                    request.budget_level,
                    progress_cb=cb,
                    currency=request.currency
                )

                # Convertir a modelos Pydantic
                vuelos = VuelosData(
                    ida=VueloInfo(**vuelos_data['ida']),
                    vuelta=VueloInfo(**vuelos_data['vuelta']),
                    precio_total=vuelos_data.get('precio_total',
                        vuelos_data['ida']['precio'] + vuelos_data['vuelta']['precio'])
                )
                itinerario = ItinerarioData(**itinerario_data)

                response = ItineraryResponse(
                    success=True,
                    message="Itinerary generated successfully",
                    data={
                        "origen": request.origen,
                        "destino": request.destino,
                        "fecha_ida": request.fecha_ida,
                        "fecha_vuelta": request.fecha_vuelta,
                        "num_personas": request.num_personas,
                        "budget_level": request.budget_level,
                        "currency": request.currency
                    },
                    vuelos=vuelos,
                    itinerario=itinerario
                )

                progress_service.update(job_id, progress=100, step="Completado", status="completed", result=response.model_dump())
            except Exception as e:
                detail = str(e)
                if settings.DEBUG:
                    detail += f"\n\nTraceback:\n{traceback.format_exc()}"
                progress_service.update(job_id, status="failed", error=detail, step="Error")

        background_tasks.add_task(run_job)
        return {"job_id": job_id}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        error_detail = str(e)
        if settings.DEBUG:
            error_detail += f"\n\nTraceback:\n{traceback.format_exc()}"
        raise HTTPException(status_code=500, detail=error_detail)


@router.get("/progress/{job_id}")
async def get_progress(job_id: str):
    job = progress_service.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job no encontrado")
    # No devolver resultado aquí para no cargar mucho la respuesta
    return {
        "status": job["status"],
        "progress": job["progress"],
        "step": job["step"],
        "error": job["error"],
    }


@router.get("/result/{job_id}")
async def get_result(job_id: str):
    job = progress_service.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job no encontrado")
    if job["status"] != "completed":
        return {
            "status": job["status"],
            "progress": job["progress"],
            "step": job["step"],
            "error": job["error"],
        }
    return job["result"]
