"""
Storage service for saving and retrieving itineraries.
Persists data in a JSON file.
"""
import json
import os
import uuid
from datetime import datetime
from typing import List, Dict, Any, Optional
import threading


class StorageService:
    """Service for persisting itineraries to JSON file."""

    def __init__(self, storage_path: str = None):
        """Initialize storage service with file path."""
        if storage_path is None:
            # Default to data/itineraries.json in backend folder
            backend_dir = os.path.dirname(os.path.dirname(__file__))
            data_dir = os.path.join(backend_dir, 'data')
            os.makedirs(data_dir, exist_ok=True)
            storage_path = os.path.join(data_dir, 'itineraries.json')

        self.storage_path = storage_path
        self._lock = threading.Lock()
        self._ensure_file_exists()

    def _ensure_file_exists(self):
        """Ensure the storage file exists."""
        if not os.path.exists(self.storage_path):
            with open(self.storage_path, 'w', encoding='utf-8') as f:
                json.dump([], f)

    def _read_all(self) -> List[Dict[str, Any]]:
        """Read all itineraries from file."""
        with self._lock:
            try:
                with open(self.storage_path, 'r', encoding='utf-8') as f:
                    return json.load(f)
            except (json.JSONDecodeError, FileNotFoundError):
                return []

    def _write_all(self, itineraries: List[Dict[str, Any]]):
        """Write all itineraries to file."""
        with self._lock:
            with open(self.storage_path, 'w', encoding='utf-8') as f:
                json.dump(itineraries, f, ensure_ascii=False, indent=2)

    def save_itinerary(self, itinerary_data: Dict[str, Any], title: str = None) -> Dict[str, Any]:
        """
        Save an itinerary with metadata.

        Args:
            itinerary_data: The complete itinerary response data
            title: Optional custom title for the itinerary

        Returns:
            Saved itinerary with id and metadata
        """
        itineraries = self._read_all()

        # Generate unique ID
        itinerary_id = str(uuid.uuid4())

        # Create title if not provided
        if not title:
            destino = itinerary_data.get('data', {}).get('destino', 'Destino')
            fecha_ida = itinerary_data.get('data', {}).get('fecha_ida', '')
            title = f"Viaje a {destino} - {fecha_ida}"

        # Create saved itinerary object
        saved_itinerary = {
            "id": itinerary_id,
            "title": title,
            "saved_at": datetime.now().isoformat(),
            "data": itinerary_data
        }

        # Add to list
        itineraries.append(saved_itinerary)

        # Write to file
        self._write_all(itineraries)

        return saved_itinerary

    def get_all_itineraries(self, limit: int = None) -> List[Dict[str, Any]]:
        """
        Get all saved itineraries (metadata only, without full data).

        Args:
            limit: Optional limit of results

        Returns:
            List of itinerary metadata
        """
        itineraries = self._read_all()

        # Sort by saved_at descending (newest first)
        itineraries.sort(key=lambda x: x.get('saved_at', ''), reverse=True)

        # Return only metadata (without full data to reduce payload)
        result = []
        for itin in itineraries:
            result.append({
                "id": itin.get("id"),
                "title": itin.get("title"),
                "saved_at": itin.get("saved_at"),
                "preview": {
                    "destino": itin.get("data", {}).get("data", {}).get("destino"),
                    "fecha_ida": itin.get("data", {}).get("data", {}).get("fecha_ida"),
                    "fecha_vuelta": itin.get("data", {}).get("data", {}).get("fecha_vuelta"),
                    "num_personas": itin.get("data", {}).get("data", {}).get("num_personas"),
                    "budget_level": itin.get("data", {}).get("data", {}).get("budget_level"),
                    "presupuesto_total": itin.get("data", {}).get("itinerario", {}).get("presupuesto_detallado", {}).get("total_general")
                }
            })

        if limit:
            result = result[:limit]

        return result

    def get_itinerary_by_id(self, itinerary_id: str) -> Optional[Dict[str, Any]]:
        """
        Get a specific itinerary by ID.

        Args:
            itinerary_id: The itinerary ID

        Returns:
            Full itinerary data or None if not found
        """
        itineraries = self._read_all()

        for itin in itineraries:
            if itin.get("id") == itinerary_id:
                return itin

        return None

    def delete_itinerary(self, itinerary_id: str) -> bool:
        """
        Delete an itinerary by ID.

        Args:
            itinerary_id: The itinerary ID to delete

        Returns:
            True if deleted, False if not found
        """
        itineraries = self._read_all()

        # Filter out the itinerary to delete
        new_itineraries = [itin for itin in itineraries if itin.get("id") != itinerary_id]

        # Check if something was deleted
        if len(new_itineraries) == len(itineraries):
            return False

        # Write updated list
        self._write_all(new_itineraries)
        return True

    def update_title(self, itinerary_id: str, new_title: str) -> bool:
        """
        Update the title of an itinerary.

        Args:
            itinerary_id: The itinerary ID
            new_title: New title

        Returns:
            True if updated, False if not found
        """
        itineraries = self._read_all()

        for itin in itineraries:
            if itin.get("id") == itinerary_id:
                itin["title"] = new_title
                self._write_all(itineraries)
                return True

        return False


# Global instance
storage_service = StorageService()
