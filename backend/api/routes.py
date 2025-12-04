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
    ItinerarioData,
    SaveItineraryRequest,
    SaveItineraryResponse,
    ListItinerariesResponse,
    DeleteItineraryResponse,
    UpdateTitleRequest,
    SavedItineraryMetadata,
    SavedItineraryFull,
    ItineraryPreview
)
from services.gemini_service import GeminiService
from services.flight_service import FlightService
from services.progress_service import progress_service
from services.storage_service import storage_service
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
            request.currency,
            request.preferencias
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
                    currency=request.currency,
                    preferencias=request.preferencias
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


# ==================== Saved Itineraries Endpoints ====================

@router.post("/itineraries/save", response_model=SaveItineraryResponse)
async def save_itinerary(request: SaveItineraryRequest):
    """
    Save an itinerary to the storage.

    Args:
        request: SaveItineraryRequest with itinerary data and optional title

    Returns:
        SaveItineraryResponse with saved itinerary metadata
    """
    try:
        saved = storage_service.save_itinerary(
            itinerary_data=request.itinerary_data,
            title=request.title
        )

        # Convert to response model
        metadata = SavedItineraryMetadata(
            id=saved["id"],
            title=saved["title"],
            saved_at=saved["saved_at"],
            preview=ItineraryPreview(**saved["data"].get("data", {}))
        )

        return SaveItineraryResponse(
            success=True,
            message="Itinerario guardado exitosamente",
            itinerary=metadata
        )
    except Exception as e:
        error_detail = str(e)
        if settings.DEBUG:
            error_detail += f"\n\nTraceback:\n{traceback.format_exc()}"
        raise HTTPException(status_code=500, detail=error_detail)


@router.get("/itineraries", response_model=ListItinerariesResponse)
async def list_itineraries(limit: int = None):
    """
    Get all saved itineraries (metadata only).

    Args:
        limit: Optional limit of results

    Returns:
        ListItinerariesResponse with list of saved itineraries
    """
    try:
        itineraries_data = storage_service.get_all_itineraries(limit=limit)

        # Convert to response models
        itineraries = [
            SavedItineraryMetadata(
                id=itin["id"],
                title=itin["title"],
                saved_at=itin["saved_at"],
                preview=ItineraryPreview(**itin["preview"])
            )
            for itin in itineraries_data
        ]

        return ListItinerariesResponse(
            success=True,
            count=len(itineraries),
            itineraries=itineraries
        )
    except Exception as e:
        error_detail = str(e)
        if settings.DEBUG:
            error_detail += f"\n\nTraceback:\n{traceback.format_exc()}"
        raise HTTPException(status_code=500, detail=error_detail)


@router.get("/itineraries/{itinerary_id}", response_model=SavedItineraryFull)
async def get_itinerary(itinerary_id: str):
    """
    Get a specific saved itinerary by ID (full data).

    Args:
        itinerary_id: The itinerary ID

    Returns:
        Full saved itinerary data
    """
    try:
        itinerary = storage_service.get_itinerary_by_id(itinerary_id)

        if not itinerary:
            raise HTTPException(status_code=404, detail="Itinerario no encontrado")

        return SavedItineraryFull(**itinerary)
    except HTTPException:
        raise
    except Exception as e:
        error_detail = str(e)
        if settings.DEBUG:
            error_detail += f"\n\nTraceback:\n{traceback.format_exc()}"
        raise HTTPException(status_code=500, detail=error_detail)


@router.delete("/itineraries/{itinerary_id}", response_model=DeleteItineraryResponse)
async def delete_itinerary(itinerary_id: str):
    """
    Delete a saved itinerary by ID.

    Args:
        itinerary_id: The itinerary ID to delete

    Returns:
        DeleteItineraryResponse with success status
    """
    try:
        deleted = storage_service.delete_itinerary(itinerary_id)

        if not deleted:
            raise HTTPException(status_code=404, detail="Itinerario no encontrado")

        return DeleteItineraryResponse(
            success=True,
            message="Itinerario eliminado exitosamente"
        )
    except HTTPException:
        raise
    except Exception as e:
        error_detail = str(e)
        if settings.DEBUG:
            error_detail += f"\n\nTraceback:\n{traceback.format_exc()}"
        raise HTTPException(status_code=500, detail=error_detail)


@router.patch("/itineraries/{itinerary_id}/title")
async def update_itinerary_title(itinerary_id: str, request: UpdateTitleRequest):
    """
    Update the title of a saved itinerary.

    Args:
        itinerary_id: The itinerary ID
        request: UpdateTitleRequest with new title

    Returns:
        Success response
    """
    try:
        updated = storage_service.update_title(itinerary_id, request.title)

        if not updated:
            raise HTTPException(status_code=404, detail="Itinerario no encontrado")

        return {
            "success": True,
            "message": "Título actualizado exitosamente"
        }
    except HTTPException:
        raise
    except Exception as e:
        error_detail = str(e)
        if settings.DEBUG:
            error_detail += f"\n\nTraceback:\n{traceback.format_exc()}"
        raise HTTPException(status_code=500, detail=error_detail)
