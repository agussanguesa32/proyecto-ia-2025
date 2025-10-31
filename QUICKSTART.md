# Quick Start Guide 🚀

Guía rápida para poner en marcha Travel Planner AI en minutos.

## Paso 1: API Key de Gemini (2 minutos)

1. Ve a https://aistudio.google.com/
2. Inicia sesión con tu cuenta de Google
3. Haz clic en "Get API Key" o "Create API Key"
4. Copia la key generada

## Paso 2: Configurar Backend (1 minuto)

```bash
cd backend

# Instalar dependencias
pip install -r requirements.txt

# Editar .env y agregar tu API key
nano .env
# o
code .env
```

En el archivo `.env`, reemplaza:
```env
GEMINI_API_KEY=your_api_key_here
```

por:
```env
GEMINI_API_KEY=tu_key_real_aqui
```

## Paso 3: Iniciar Backend (30 segundos)

```bash
python main.py
```

Deberías ver:
```
==========================================
Travel Planner API - API Server
==========================================

Starting server...
API Documentation: http://localhost:8000/docs
==========================================
```

✅ Backend listo en http://localhost:8000

## Paso 4: Configurar Frontend (1 minuto)

Abre **otra terminal** (deja la del backend corriendo):

```bash
cd frontend

# Instalar dependencias
npm install
```

## Paso 5: Iniciar Frontend (30 segundos)

```bash
npm run dev
```

Deberías ver:
```
  ▲ Next.js 15.x.x
  - Local:        http://localhost:3000
  - Ready in 2.5s
```

✅ Frontend listo en http://localhost:3000

## Paso 6: Probar la Aplicación

1. Abre http://localhost:3000 en tu navegador
2. Completa el formulario:
   - **Origen**: Buenos Aires, Argentina
   - **Destino**: Miami, USA
   - **Fecha Ida**: Cualquier fecha futura
   - **Fecha Vuelta**: 7 días después
   - **Personas**: 2
3. Haz clic en "Generar Itinerario"
4. Espera 10-30 segundos mientras la IA trabaja
5. ¡Disfruta de tu itinerario completo!

## Verificación Rápida

### Backend está funcionando?
Abre: http://localhost:8000/docs

Deberías ver la documentación interactiva de Swagger.

### Frontend está funcionando?
Abre: http://localhost:3000

Deberías ver el formulario de Travel Planner AI.

## Comandos Resumen

```bash
# Terminal 1 - Backend
cd backend
pip install -r requirements.txt
# Configurar .env con tu GEMINI_API_KEY
python main.py

# Terminal 2 - Frontend
cd frontend
npm install
npm run dev
```

## Problemas Comunes

### "GEMINI_API_KEY not configured"
➜ Verifica que editaste `backend/.env` con tu key real

### "Cannot connect to API"
➜ Verifica que el backend esté corriendo en otra terminal

### "Module not found"
```bash
# Backend
pip install -r requirements.txt

# Frontend
npm install
```

## Siguiente Paso

Lee el [README.md](README.md) completo para entender la arquitectura y personalizar la aplicación.

---

¿Todo funcionando? ¡Excelente! Ahora puedes planificar tus viajes con IA 🌍✈️
