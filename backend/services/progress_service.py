"""
Simple in-memory job progress tracker.
"""
import threading
import uuid
from typing import Any, Dict, Optional


class ProgressService:
    def __init__(self):
        self._jobs: Dict[str, Dict[str, Any]] = {}
        self._lock = threading.Lock()

    def create_job(self) -> str:
        job_id = str(uuid.uuid4())
        with self._lock:
            self._jobs[job_id] = {
                "status": "pending",  # pending | running | completed | failed
                "progress": 0,
                "step": "Creando trabajo",
                "error": None,
                "result": None,
            }
        return job_id

    def update(self, job_id: str, *, progress: Optional[int] = None, step: Optional[str] = None,
               status: Optional[str] = None, error: Optional[str] = None, result: Any = None):
        with self._lock:
            job = self._jobs.get(job_id)
            if not job:
                return
            if progress is not None:
                job["progress"] = max(0, min(100, progress))
            if step is not None:
                job["step"] = step
            if status is not None:
                job["status"] = status
            if error is not None:
                job["error"] = error
            if result is not None:
                job["result"] = result

    def get(self, job_id: str) -> Optional[Dict[str, Any]]:
        with self._lock:
            return self._jobs.get(job_id)


progress_service = ProgressService()


