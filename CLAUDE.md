# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Travel Planner AI is a full-stack application that generates personalized travel itineraries using Google Gemini AI. The system searches for flights, creates detailed day-by-day itineraries with activities and restaurant recommendations, and provides budget breakdowns.

**Tech Stack:**
- Backend: FastAPI (Python) + Google Gemini AI
- Frontend: Next.js 15 (App Router) + TypeScript + Tailwind CSS 4 + shadcn/ui

## Development Commands

### Backend (FastAPI)

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Run development server (with hot-reload)
python main.py

# Or with uvicorn directly
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# Run production server
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4

# Test the API
python test_api.py
```

Backend runs on http://localhost:8000
- API docs: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

### Frontend (Next.js)

```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Run production build
npm start

# Run linter
npm run lint
```

Frontend runs on http://localhost:3000

### Environment Configuration

**Backend requires `.env` file:**
```env
GEMINI_API_KEY=your_api_key_here
APP_NAME=Travel Planner API
DEBUG=True
```

**Frontend uses `.env.local` (already configured):**
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Architecture

### Request Flow

1. User fills form in frontend (`components/itinerary/form.tsx`)
2. Request sent to `POST /api/generate-itinerary` endpoint
3. Backend processes in two steps:
   - `FlightService.buscar_vuelos()`: Searches for optimized flights (price + duration)
   - `GeminiService.generar_itinerario()`: Generates AI-powered itinerary using Gemini
4. Response returns complete itinerary with flights, daily activities, restaurants, budget
5. Frontend displays results (`components/itinerary/results.tsx`)

### Backend Structure

```
backend/
├── api/
│   ├── models.py          # Pydantic models for request/response validation
│   └── routes.py          # FastAPI endpoints
├── config/
│   └── settings.py        # Configuration and environment variables
├── services/
│   ├── gemini_service.py  # Google Gemini AI integration
│   └── flight_service.py  # Flight search logic (simulated data)
└── main.py               # FastAPI app initialization with CORS
```

**Key Services:**

- **GeminiService** (`services/gemini_service.py`): Handles all Gemini AI interactions. The `generar_itinerario()` method creates a structured prompt and parses JSON responses from the AI model (gemini-2.0-flash-exp).

- **FlightService** (`services/flight_service.py`): Currently returns simulated flight data. This is where real flight API integration would be added.

### Frontend Structure

```
frontend/
├── app/
│   ├── page.tsx           # Main page with state management (form/loading/results/error)
│   ├── layout.tsx         # Global layout and metadata
│   └── globals.css        # Tailwind and global styles
├── components/
│   ├── ui/                # shadcn/ui base components
│   └── itinerary/         # Feature-specific components
│       ├── form.tsx       # User input form
│       ├── loading.tsx    # Loading animation
│       └── results.tsx    # Itinerary display
└── lib/
    ├── api/
    │   ├── client.ts      # API client functions
    │   └── types.ts       # TypeScript types matching backend models
    └── utils.ts           # Utility functions (cn, etc.)
```

**State Management:** The main page (`app/page.tsx`) uses React useState to manage four states: "form" | "loading" | "results" | "error"

**Component Pattern:** All itinerary components are client components ("use client") since they handle user interactions.

### Data Models

The backend uses Pydantic models (`api/models.py`) that define the complete data structure:

- **ItineraryRequest**: User input (origen, destino, fecha_ida, fecha_vuelta, num_personas)
- **VuelosData**: Flight information (ida, vuelta, precio_total)
- **ItinerarioData**: Complete itinerary with:
  - `resumen`: Trip overview
  - `itinerario_diario`: Array of daily activities (DiaItinerario)
  - `recomendaciones`: Travel tips, climate, currency, apps
  - `presupuesto_detallado`: Budget breakdown by category

The frontend TypeScript types (`lib/api/types.ts`) mirror these models exactly.

### AI Integration

The Gemini AI integration is centralized in `backend/services/gemini_service.py`:

- Uses `google-genai` library with the gemini-2.0-flash-exp model
- Prompt engineering creates structured JSON responses
- Response parsing extracts JSON from AI text output
- The `optimizar_itinerario()` method allows for itinerary optimization (currently unused in UI)

**Important:** The prompt is carefully structured to return ONLY JSON to avoid parsing issues.

## Key Features

### Budget Levels

The application supports three budget levels that affect all recommendations:

- **Económico**: Hostels ($15-30/night), local eateries ($5-15), public transport, free activities prioritized
- **Intermedio**: 3-star hotels ($60-120/night), mid-range restaurants ($20-40), mixed transport, balanced activities
- **Costoso**: 4-5 star hotels ($150-300+/night), gourmet restaurants ($50-100+), private transport, premium experiences

The budget level is selected in the form and passed through the entire flow, affecting:
- Accommodation recommendations (with real hotels/hostels)
- Restaurant selections
- Activity suggestions
- Transport options
- All price estimates

### Clickable Links

The UI provides clickable external links for:
- **Flights**: Direct booking URLs (e.g., airline websites, Expedia)
- **Accommodation**: Booking.com/hotel URLs + Google Maps
- **Activities**: Google Maps, info sites, booking pages
- **Restaurants**: Google Maps, reservation systems (OpenTable, etc.)

These URLs are generated by Gemini AI and displayed as interactive buttons in the Results component.

### Accommodation Details

Unlike basic itinerary generators, this app provides specific accommodation recommendations:
- Real hotel/hostel name (not generic)
- Star rating, location, description
- Services offered (WiFi, breakfast, etc.)
- Price per night, total nights, total cost
- Direct booking link and map location

## Common Development Tasks

### Adding New shadcn/ui Components

```bash
cd frontend
npx shadcn@latest add [component-name]
```

Components are automatically added to `components/ui/` with proper styling.

### Adding New API Endpoints

1. Define request/response models in `backend/api/models.py`
2. Add route handler in `backend/api/routes.py`
3. Update `backend/main.py` router if needed
4. FastAPI auto-generates documentation at `/docs`

### Modifying AI Behavior

Edit the prompt in `backend/services/gemini_service.py` → `_crear_prompt_itinerario()` method. The prompt includes:
- Budget-specific guidelines for each level (económico/intermedio/costoso)
- Requirements for real URLs (Google Maps, booking sites)
- Instructions for realistic pricing
- Geographic activity grouping to minimize travel time
- Specific time allocations (e.g., 3 hours before international flights)

**Important**: The JSON structure returned by Gemini must match the Pydantic models in `api/models.py`.

### CORS Configuration

CORS is configured in `backend/main.py` to allow requests from `localhost:3000` and `localhost:3001`. In production, remove `"*"` from `allow_origins`.

## Testing

**Backend:** Use the interactive Swagger UI at http://localhost:8000/docs to test endpoints, or run `python test_api.py`

**Frontend:** Run `npm run build` to check for TypeScript/build errors

## Important Notes

- The application requires a Google Gemini API key (free tier available at https://aistudio.google.com/)
- Flight data is currently simulated in `FlightService` - integrate real flight APIs here
- Both backend and frontend must run simultaneously for full functionality
- The Gemini model (gemini-2.0-flash-exp) is configured in `backend/config/settings.py`
- All prices are in USD
