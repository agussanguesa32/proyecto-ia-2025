# Travel Planner AI - Frontend

Frontend moderno desarrollado con Next.js 15, TypeScript, Tailwind CSS y shadcn/ui.

## Características

- ⚡ **Next.js 15**: Framework React de última generación
- 🎨 **Tailwind CSS 4**: Estilos modernos y responsivos
- 🧩 **shadcn/ui**: Componentes UI elegantes y accesibles
- 🔷 **TypeScript**: Type-safety completo
- 🎭 **Animaciones**: Transiciones fluidas y atractivas
- 📱 **Responsive**: Diseñado para todos los dispositivos

## Instalación y Ejecución

```bash
# Instalar dependencias
npm install

# Ejecutar en desarrollo
npm run dev

# La aplicación estará en: http://localhost:3000
```

## Configuración

El archivo `.env.local` ya está configurado con la URL del backend:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Estructura

```
frontend/
├── app/                   # App Router de Next.js
│   ├── page.tsx          # Página principal
│   ├── layout.tsx        # Layout global
│   └── globals.css       # Estilos globales
├── components/
│   ├── ui/               # Componentes base (shadcn)
│   └── itinerary/        # Componentes específicos
│       ├── form.tsx      # Formulario de búsqueda
│       ├── loading.tsx   # Estado de carga
│       └── results.tsx   # Visualización de resultados
└── lib/
    ├── api/              # Cliente y tipos de API
    └── utils.ts          # Utilidades
```

## Scripts

```bash
npm run dev    # Desarrollo
npm run build  # Build producción
npm start      # Ejecutar producción
npm run lint   # Linting
```

---

**Powered by Next.js and Google Gemini AI** 🚀
