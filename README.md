# Travel Planner AI

Travel Planner AI es una aplicacion web que genera itinerarios de viaje personalizados usando inteligencia artificial. La app busca vuelos, crea itinerarios dia por dia con actividades y restaurantes, y calcula presupuestos detallados.

## Que hace la aplicacion

La aplicacion toma tus datos de viaje (origen, destino, fechas, numero de personas, presupuesto) y genera automaticamente:

- Busqueda de vuelos optimizados (mejor precio + duracion)
- Recomendaciones de alojamiento con hoteles reales
- Itinerario diario con actividades organizadas geograficamente
- Sugerencias de restaurantes para cada comida
- Presupuesto completo desglosado por categoria
- Enlaces directos a Google Maps, Booking, Google Flights
- Recomendaciones de que llevar, clima, consejos locales

Todo esto en segundos gracias a Google Gemini AI.

## Como esta compuesta

La aplicacion tiene dos partes principales:

**Backend (FastAPI + Python)**
- API REST que recibe las peticiones del usuario
- Se conecta a Google Gemini AI para generar contenido
- Procesa y valida toda la informacion
- Devuelve datos estructurados en JSON

**Frontend (Next.js + React)**
- Interfaz web moderna y responsiva
- Formulario interactivo para ingresar datos de viaje
- Pantalla de carga con animaciones
- Visualizacion completa del itinerario generado

## Arquitectura del Backend

El backend esta construido con FastAPI (Python) y sigue esta estructura:

```
backend/
|-- api/
|   |-- models.py          # Modelos Pydantic para request/response
|   |-- routes.py          # Endpoints de la API
|-- config/
|   |-- settings.py        # Configuracion y variables de entorno
|-- services/
|   |-- gemini_service.py  # Integracion con Gemini AI
|   |-- flight_service.py  # Busqueda de vuelos
|   |-- url_utils.py       # Utilidades para URLs
|-- main.py                # Inicializacion de FastAPI con CORS
```

### Como funciona el backend

1. **Recepcion de datos**: El endpoint POST `/api/generate-itinerary` recibe los datos del formulario

2. **Busqueda de vuelos**: `FlightService` usa Gemini AI para generar opciones de vuelos realistas basadas en la ruta. Selecciona los mejores vuelos por precio y duracion.

3. **Generacion del itinerario**: `GeminiService` hace varias llamadas a Gemini AI:
   - Genera resumen del viaje
   - Busca alojamiento especifico (hoteles/hostales reales)
   - Crea itinerario dia por dia con actividades y restaurantes
   - Calcula presupuestos detallados

4. **Procesamiento en paralelo**: Para optimizar tiempo y tokens, el sistema divide la generacion en chunks y los procesa en paralelo usando ThreadPoolExecutor.

5. **Validacion y normalizacion**: Todos los datos se validan con Pydantic y las URLs se normalizan para garantizar que funcionen.

### Modelos de datos

Los modelos principales son:

- `ItineraryRequest`: Datos del usuario (origen, destino, fechas, personas, presupuesto)
- `VuelosData`: Informacion de vuelos de ida y vuelta
- `AlojamientoInfo`: Detalles del hotel/hostal
- `DiaItinerario`: Actividades y comidas de cada dia
- `PresupuestoDetallado`: Desglose completo de costos
- `ItineraryResponse`: Respuesta completa con toda la informacion

### Integracion con Gemini AI

El servicio usa el modelo `gemini-2.0-flash-exp` (configurable en `.env`). Los prompts estan cuidadosamente dise�ados para:

- Generar precios realistas segun nivel de presupuesto
- Incluir lugares y restaurantes reales
- Organizar actividades por proximidad geografica
- Calcular correctamente para grupos de multiples personas
- Devolver JSON estructurado que el frontend puede consumir

## Arquitectura del Frontend

El frontend esta construido con Next.js 15 (App Router) y sigue esta estructura:

```
frontend/
|-- app/
|   |-- page.tsx           # Pagina principal con manejo de estados
|   |-- layout.tsx         # Layout global
|   |-- globals.css        # Estilos globales + Tailwind
|-- components/
|   |-- ui/                # Componentes base de shadcn/ui
|   |-- itinerary/         # Componentes especificos
|       |-- form.tsx       # Formulario de busqueda
|       |-- loading.tsx    # Pantalla de carga animada
|       |-- results.tsx    # Visualizacion del itinerario
|-- lib/
    |-- api/
    |   |-- client.ts      # Funciones para llamar al backend
    |   |-- types.ts       # Tipos TypeScript (espejo de modelos Python)
    |-- utils.ts           # Utilidades (cn, etc)
```

### Como funciona el frontend

1. **Estado de la aplicacion**: La pagina principal maneja 4 estados:
   - `form`: Muestra el formulario inicial
   - `loading`: Muestra animacion mientras la IA genera el itinerario
   - `results`: Muestra el itinerario completo
   - `error`: Muestra errores si algo falla

2. **Formulario**: Componente `ItineraryForm` con:
   - Campos de origen y destino
   - Calendarios para fechas (usando react-day-picker)
   - Selector de numero de personas
   - Selector de nivel de presupuesto (economico/intermedio/costoso)
   - Selector de moneda (USD/ARS)
   - Validacion en tiempo real

3. **Pantalla de carga**: Componente `LoadingState` que:
   - Hace polling al backend cada 1.2 segundos
   - Muestra progreso en tiempo real
   - Actualiza pasos completados (buscar vuelos, alojamiento, etc)
   - Animaciones con GSAP

4. **Resultados**: Componente `Results` que renderiza:
   - Resumen del viaje con fechas y presupuesto total
   - Cards de vuelos con detalles y precios
   - Informacion de alojamiento con servicios
   - Itinerario dia por dia con actividades y restaurantes
   - Presupuesto desglosado
   - Recomendaciones de viaje
   - Enlaces externos a Google Maps, Booking, etc

### Comunicacion con el backend

El cliente API (`lib/api/client.ts`) tiene tres funciones principales:

- `generateItinerary()`: POST al backend para generar itinerario
- `getJobProgress()`: GET para consultar progreso de generacion
- `getJobResult()`: GET para obtener resultado final

Los tipos TypeScript en `lib/api/types.ts` coinciden exactamente con los modelos Pydantic del backend.

## Como correrlo con Docker

El proyecto incluye Docker Compose para levantar todo con un solo comando.

### Requisitos previos

- Docker instalado (version 20.10 o superior)
- Docker Compose instalado (version 1.29 o superior)
- API Key de Google Gemini (gratis en https://aistudio.google.com/)

### Pasos para correr

1. **Configurar variables de entorno**

El proyecto usa los archivos `.env` que ya existen en cada carpeta:

- `backend/.env`: Contiene `GEMINI_API_KEY`, `GEMINI_MODEL`, `APP_NAME`, `DEBUG`
- `frontend/.env.local`: Contiene `NEXT_PUBLIC_API_URL`

Asegurate de tener tu API key de Gemini en `backend/.env`:

```env
GEMINI_API_KEY=tu_api_key_aqui
GEMINI_MODEL=gemini-2.0-flash-exp
APP_NAME=Travel Planner AI
DEBUG=True
```

2. **Levantar la aplicacion**

Desde la raiz del proyecto:

```bash
docker compose up
```

O en modo detached (segundo plano):

```bash
docker compose up -d
```

3. **Acceder a la aplicacion**

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- Documentacion API (Swagger): http://localhost:8000/docs

### Como funciona Docker Compose

El archivo `docker-compose.yml` define dos servicios:

**Backend**
- Construye la imagen desde `backend/Dockerfile`
- Monta el codigo local para hot-reload
- Lee variables de `backend/.env`
- Expone puerto 8000
- Corre con `uvicorn --reload` para desarrollo

**Frontend**
- Usa imagen `node:20-alpine`
- Monta el codigo local para hot-reload
- Lee variables de `frontend/.env.local`
- Expone puerto 3000
- Ejecuta `npm install && npm run dev`

Ambos servicios se conectan a traves de una red Docker llamada `travel-planner-network`.

### Comandos utiles

Ver logs en tiempo real:
```bash
docker compose logs -f
```

Ver logs solo del backend:
```bash
docker compose logs -f backend
```

Detener todo:
```bash
docker compose down
```

Reconstruir imagenes:
```bash
docker compose up --build
```

Limpiar todo (contenedores, imagenes, volumenes):
```bash
docker compose down --rmi all -v
```

## Estructura de archivos Docker

```
proyecto-ia-2025/
|-- backend/
|   |-- Dockerfile          # Imagen Python con FastAPI
|   |-- .dockerignore       # Archivos a ignorar
|   |-- .env                # Variables de entorno (no subir a git)
|-- frontend/
|   |-- .dockerignore       # Archivos a ignorar
|   |-- .env.local          # Variables de entorno (no subir a git)
|-- docker-compose.yml      # Orquestacion de servicios
|-- DOCKER-README.md        # Guia detallada de Docker
```

## Desarrollo sin Docker

Si preferis correr sin Docker:

**Backend:**
```bash
cd backend
pip install -r requirements.txt
python main.py
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## Tecnologias principales

- **Backend**: Python 3.11, FastAPI, Pydantic, Google Gemini AI SDK
- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS 4, shadcn/ui
- **AI**: Google Gemini 2.0 Flash
- **Deployment**: Docker, Docker Compose

## Notas importantes

- Los precios de vuelos son generados por IA basandose en datos reales de mercado
- El servicio de vuelos puede usar datos simulados si la IA falla
- Los calculos de presupuesto consideran correctamente grupos de multiples personas
- Todos los lugares, hoteles y restaurantes son reales y verificables
- Las URLs generadas son funcionales (Google Maps, Booking, Google Flights)