# Travel Planner AI 🌍✈️

Aplicación completa de planificación de viajes potenciada por Google Gemini AI. Genera itinerarios personalizados, encuentra los mejores vuelos y obtiene recomendaciones detalladas para tu próximo viaje.

## Características

- 🤖 **IA Avanzada**: Usa Google Gemini para generar itinerarios inteligentes
- ✈️ **Búsqueda de Vuelos**: Encuentra vuelos optimizados por precio y duración
- 📅 **Itinerarios Detallados**: Actividades organizadas día a día con horarios
- 💰 **Presupuesto Completo**: Desglose detallado de todos los costos
- 🍽️ **Restaurantes**: Recomendaciones gastronómicas por día
- 💡 **Consejos Útiles**: Tips de viaje, clima, moneda y apps recomendadas
- 🎨 **UI Moderna**: Interfaz elegante y responsive con Next.js y shadcn/ui

## Arquitectura

El proyecto está dividido en dos partes:

```
proyectoIa/
├── backend/       # API REST con FastAPI + Google Gemini
└── frontend/      # Aplicación web con Next.js 15 + TypeScript
```

### Backend (FastAPI)
- API REST con endpoints documentados
- Integración con Google Gemini AI
- Validación de datos con Pydantic
- CORS configurado para el frontend

### Frontend (Next.js 15)
- App Router de Next.js 15
- TypeScript + Tailwind CSS 4
- Componentes UI con shadcn/ui
- Estados de carga animados
- Responsive design

## Instalación Rápida

### Requisitos Previos
- Python 3.8+
- Node.js 18+
- API Key de Google Gemini (gratuita)

### 1. Clonar el repositorio

```bash
git clone <url-del-repo>
cd proyectoIa
```

### 2. Configurar Backend

```bash
cd backend

# Instalar dependencias
pip install -r requirements.txt

# Configurar API key en .env
# Edita el archivo .env y agrega tu GEMINI_API_KEY
```

Obtén tu API key gratuita en: https://aistudio.google.com/

### 3. Configurar Frontend

```bash
cd frontend

# Instalar dependencias
npm install

# El .env.local ya está configurado con la URL del backend
```

## Ejecución

### Opción A: Ejecución Manual

**Terminal 1 - Backend:**
```bash
cd backend
python main.py
```
El backend estará en: http://localhost:8000

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
El frontend estará en: http://localhost:3000

### Opción B: Scripts de Inicio Rápido

**Backend:**
```bash
cd backend
./run.sh
```

**Frontend:**
```bash
cd frontend
npm run dev
```

## Uso

1. **Abre la aplicación** en http://localhost:3000
2. **Completa el formulario:**
   - Origen: Ciudad de partida
   - Destino: Ciudad de destino
   - Fecha de ida
   - Fecha de vuelta
   - Número de personas
3. **Haz clic** en "Generar Itinerario"
4. **Espera** mientras la IA crea tu plan
5. **Revisa** el itinerario completo con vuelos, actividades y presupuesto

## API Documentation

El backend incluye documentación interactiva automática:

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

### Endpoint Principal

**POST** `/api/generate-itinerary`

```json
{
  "origen": "Buenos Aires, Argentina",
  "destino": "Miami, USA",
  "fecha_ida": "2025-12-01",
  "fecha_vuelta": "2025-12-10",
  "num_personas": 2
}
```

**Respuesta:**
```json
{
  "success": true,
  "message": "Itinerary generated successfully",
  "vuelos": {
    "ida": { ... },
    "vuelta": { ... },
    "precio_total": 1860
  },
  "itinerario": {
    "resumen": { ... },
    "itinerario_diario": [ ... ],
    "recomendaciones": { ... },
    "presupuesto_detallado": { ... }
  }
}
```

## Estructura del Proyecto

### Backend
```
backend/
├── api/
│   ├── models.py         # Modelos Pydantic
│   └── routes.py         # Endpoints REST
├── config/
│   └── settings.py       # Configuración
├── services/
│   ├── gemini_service.py # Integración con Gemini AI
│   └── flight_service.py # Búsqueda de vuelos
├── main.py              # Servidor FastAPI
└── requirements.txt     # Dependencias Python
```

### Frontend
```
frontend/
├── app/
│   ├── page.tsx          # Página principal
│   ├── layout.tsx        # Layout global
│   └── globals.css       # Estilos globales
├── components/
│   ├── ui/               # Componentes shadcn
│   └── itinerary/        # Componentes específicos
│       ├── form.tsx      # Formulario
│       ├── loading.tsx   # Loading state
│       └── results.tsx   # Resultados
├── lib/
│   ├── api/              # Cliente API
│   └── utils.ts          # Utilidades
└── package.json          # Dependencias Node
```

## Tecnologías Utilizadas

### Backend
- **FastAPI**: Framework web moderno y rápido
- **Google Gemini AI**: Modelo de IA para generación de contenido
- **Pydantic**: Validación de datos
- **Uvicorn**: Servidor ASGI
- **Python 3.8+**

### Frontend
- **Next.js 15**: Framework React con App Router
- **TypeScript**: Type safety
- **Tailwind CSS 4**: Estilos utility-first
- **shadcn/ui**: Componentes UI elegantes
- **lucide-react**: Iconos
- **Fetch API**: Peticiones HTTP

## Desarrollo

### Agregar Nuevos Endpoints (Backend)

1. Define los modelos en `backend/api/models.py`
2. Crea las rutas en `backend/api/routes.py`
3. La documentación se genera automáticamente

### Agregar Componentes (Frontend)

Puedes agregar más componentes de shadcn:

```bash
cd frontend
npx shadcn@latest add [component-name]
```

Ejemplos:
```bash
npx shadcn@latest add dialog
npx shadcn@latest add select
npx shadcn@latest add tabs
```

## Testing

### Backend

```bash
cd backend
python test_api.py
```

### Frontend

```bash
cd frontend
npm run lint
npm run build
```

## Deployment

### Backend

Puedes deployar en:
- **Railway**: Deploy automático con GitHub
- **Render**: Free tier disponible
- **Vercel**: Con funciones serverless
- **DigitalOcean**: VPS tradicional

### Frontend

Puedes deployar en:
- **Vercel**: Recomendado para Next.js (1-click deploy)
- **Netlify**: También muy fácil
- **GitHub Pages**: Con static export

## Variables de Entorno

### Backend (.env)
```env
GEMINI_API_KEY=tu_api_key_aqui
APP_NAME=Travel Planner API
DEBUG=True
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Troubleshooting

### Error: "No se pudo conectar con el servidor"
- Verifica que el backend esté corriendo en el puerto 8000
- Verifica la variable `NEXT_PUBLIC_API_URL` en el frontend

### Error: "GEMINI_API_KEY not configured"
- Asegúrate de haber configurado tu API key en `backend/.env`
- Obtén una nueva key en https://aistudio.google.com/

### Error: Dependencies installation failed
```bash
# Backend
cd backend
pip install --upgrade pip
pip install -r requirements.txt

# Frontend
cd frontend
rm -rf node_modules package-lock.json
npm install
```

## Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## Licencia

Este proyecto es de código abierto y está disponible para uso educativo y personal.

## Contacto

Para preguntas o sugerencias, abre un issue en GitHub.

---

**Powered by Google Gemini AI** 🤖 | **Built with Next.js & FastAPI** ⚡
