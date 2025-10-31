# Travel Planner API - Backend

API REST desarrollada con FastAPI para generar itinerarios de viaje personalizados usando Google Gemini AI.

## Características

- 🚀 **FastAPI**: Framework moderno y rápido
- 🤖 **Google Gemini AI**: Generación inteligente de itinerarios
- ✈️ **Búsqueda de Vuelos**: Vuelos optimizados por precio y duración
- 📊 **Respuestas JSON**: Datos estructurados listos para consumir
- 📝 **Documentación Automática**: Swagger UI y ReDoc incluidos
- 🔒 **CORS configurado**: Listo para integrar con Next.js frontend

## Estructura del Proyecto

```
backend/
├── api/
│   ├── __init__.py
│   ├── models.py          # Modelos Pydantic para request/response
│   └── routes.py          # Endpoints de la API
├── config/
│   └── settings.py        # Configuración y variables de entorno
├── services/
│   ├── gemini_service.py  # Integración con Gemini AI
│   └── flight_service.py  # Búsqueda de vuelos
├── .env                   # Variables de entorno
├── requirements.txt       # Dependencias
└── main.py               # Servidor FastAPI
```

## Instalación

### 1. Instalar dependencias

```bash
cd backend
pip install -r requirements.txt
```

### 2. Configurar API Key

Edita el archivo `.env`:

```env
GEMINI_API_KEY=tu_api_key_aqui
APP_NAME=Travel Planner API
DEBUG=True
```

## Ejecución

### Modo desarrollo (con hot-reload)

```bash
python main.py
```

O con uvicorn directamente:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Modo producción

```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
```

El servidor estará disponible en:
- **API**: http://localhost:8000
- **Documentación**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## Endpoints

### POST /api/generate-itinerary

Genera un itinerario completo de viaje.

**Request Body:**
```json
{
  "origen": "Buenos Aires, Argentina",
  "destino": "Miami, USA",
  "fecha_ida": "2025-12-01",
  "fecha_vuelta": "2025-12-10",
  "num_personas": 2
}
```

**Response:**
```json
{
  "success": true,
  "message": "Itinerary generated successfully",
  "data": {
    "origen": "Buenos Aires, Argentina",
    "destino": "Miami, USA",
    "fecha_ida": "2025-12-01",
    "fecha_vuelta": "2025-12-10",
    "num_personas": 2
  },
  "vuelos": {
    "ida": {
      "aerolinea": "LATAM",
      "numero_vuelo": "LA8001",
      "hora_salida": "08:00",
      "hora_llegada": "16:30",
      "duracion": "8h 30min",
      "escalas": 0,
      "precio": 450,
      "clase": "Economy"
    },
    "vuelta": {
      "aerolinea": "American Airlines",
      "numero_vuelo": "AA1234",
      "hora_salida": "10:00",
      "hora_llegada": "18:45",
      "duracion": "8h 45min",
      "escalas": 0,
      "precio": 480,
      "clase": "Economy"
    },
    "precio_total": 930
  },
  "itinerario": {
    "resumen": {
      "destino": "Miami, USA",
      "duracion_dias": 10,
      "presupuesto_total_estimado": 3500
    },
    "itinerario_diario": [...],
    "recomendaciones": {...},
    "presupuesto_detallado": {...}
  }
}
```

### GET /api/health

Endpoint de health check.

**Response:**
```json
{
  "status": "healthy",
  "service": "Travel Planner API",
  "version": "1.0.0"
}
```

## Probar la API

### Con curl

```bash
curl -X POST http://localhost:8000/api/generate-itinerary \
  -H "Content-Type: application/json" \
  -d '{
    "origen": "Buenos Aires, Argentina",
    "destino": "Miami, USA",
    "fecha_ida": "2025-12-01",
    "fecha_vuelta": "2025-12-10",
    "num_personas": 2
  }'
```

### Con Python

```python
import requests

response = requests.post(
    "http://localhost:8000/api/generate-itinerary",
    json={
        "origen": "Buenos Aires, Argentina",
        "destino": "Miami, USA",
        "fecha_ida": "2025-12-01",
        "fecha_vuelta": "2025-12-10",
        "num_personas": 2
    }
)

data = response.json()
print(data)
```

### Con la documentación interactiva

1. Abre http://localhost:8000/docs
2. Expande el endpoint POST /api/generate-itinerary
3. Haz clic en "Try it out"
4. Completa los campos
5. Haz clic en "Execute"

## Integración con Frontend

El backend está configurado con CORS para aceptar peticiones desde:
- `http://localhost:3000` (Next.js dev server)
- `http://localhost:3001`

Para consumir desde Next.js:

```typescript
// app/api/itinerary/route.ts o similar
const response = await fetch('http://localhost:8000/api/generate-itinerary', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    origen: 'Buenos Aires, Argentina',
    destino: 'Miami, USA',
    fecha_ida: '2025-12-01',
    fecha_vuelta: '2025-12-10',
    num_personas: 2
  })
});

const data = await response.json();
```

## Variables de Entorno

| Variable | Descripción | Requerida |
|----------|-------------|-----------|
| `GEMINI_API_KEY` | API key de Google Gemini | Sí |
| `APP_NAME` | Nombre de la aplicación | No |
| `DEBUG` | Modo debug (true/false) | No |

## Dependencias

- **fastapi**: Framework web
- **uvicorn**: Servidor ASGI
- **pydantic**: Validación de datos
- **google-genai**: Cliente de Gemini AI
- **python-dotenv**: Gestión de variables de entorno

## Desarrollo

### Agregar nuevos endpoints

1. Define los modelos en `api/models.py`
2. Crea la ruta en `api/routes.py`
3. La documentación se genera automáticamente

### Testing

```bash
# Instalar pytest
pip install pytest httpx

# Ejecutar tests
pytest
```

## Notas

- En producción, remueve `allow_origins=["*"]` y especifica solo los dominios permitidos
- El modo DEBUG debe estar en False en producción
- Considera usar gunicorn con múltiples workers para producción

## Soporte

Si encuentras problemas:
1. Verifica que la API key de Gemini esté configurada
2. Revisa los logs del servidor
3. Consulta la documentación en `/docs`

---

**Powered by Google Gemini AI** 🤖
