"""
Gemini AI service for generating travel itineraries.
"""
import json
import os
from datetime import datetime, timedelta
from typing import List, Dict, Any
from google import genai
from config.settings import settings
from .url_utils import build_google_maps_search, build_booking_search, build_booking_search_with_dates, build_google_hotels_search, validate_url_head


class GeminiService:
    """Service for interacting with Google's Gemini AI API."""

    def __init__(self):
        """Initialize the Gemini service."""
        if not settings.GEMINI_API_KEY:
            raise ValueError("Gemini API key not configured")

        # Set API key as environment variable for the client
        os.environ['GEMINI_API_KEY'] = settings.GEMINI_API_KEY

        # Initialize the new Gemini client
        self.client = genai.Client(api_key=settings.GEMINI_API_KEY)
        self.model_name = settings.GEMINI_MODEL

    def generar_itinerario(self, origen, destino, fecha_ida, fecha_vuelta, num_personas, vuelos_info, budget_level="intermedio", progress_cb=None, currency: str = "USD", preferencias: str = None):
        """
        Generate a detailed travel itinerary using Gemini AI.

        Args:
            origen (str): Origin city
            destino (str): Destination city
            fecha_ida (str): Departure date
            fecha_vuelta (str): Return date
            num_personas (int): Number of travelers
            vuelos_info (dict): Flight information
            budget_level (str): Budget level (economico, intermedio, costoso)

        Returns:
            dict: Generated itinerary with activities, prices, and recommendations
        """
        # Si está activado el modo chunked, generamos por partes para mejorar robustez y reducir tokens
        if getattr(settings, 'GEMINI_CHUNKED', True):
            try:
                return self._generar_itinerario_chunked(
                    origen, destino, fecha_ida, fecha_vuelta, num_personas, vuelos_info, budget_level, progress_cb, currency, preferencias
                )
            except Exception as e:
                raise Exception(f"Error generating itinerary (chunked): {str(e)}")

        # Modo monolítico (compatibilidad)
        prompt = self._crear_prompt_itinerario(
            origen, destino, fecha_ida, fecha_vuelta, num_personas, vuelos_info, budget_level, preferencias
        )

        try:
            text = self._call_model(prompt)
            return self._procesar_respuesta(text)
        except Exception as e:
            raise Exception(f"Error generating itinerary: {str(e)}")

    def _crear_prompt_itinerario(self, origen, destino, fecha_ida, fecha_vuelta, num_personas, vuelos_info, budget_level="intermedio", preferencias=None):
        """Create the prompt for itinerary generation."""

        # Budget level descriptions with strict star ratings
        budget_descriptions = {
            "economico": {
                "alojamiento": "hostales, albergues o hoteles MÁXIMO 2 estrellas (NO más de 2 estrellas)",
                "alojamiento_precio": "$15-35 por noche",
                "comidas": "restaurantes locales económicos, mercados, comedores populares, comida callejera auténtica",
                "comidas_precio": "$3-12 por comida",
                "actividades": "priorizando actividades GRATUITAS (parques, playas públicas, miradores), museos en días gratuitos, caminatas autoguiadas",
                "actividades_precio": "$0-15 por actividad",
                "transporte": "SOLO transporte público (bus, metro, colectivo), caminar"
            },
            "intermedio": {
                "alojamiento": "hoteles MÁXIMO 3 estrellas con buena ubicación céntrica (NO 4 estrellas, SOLO hasta 3)",
                "alojamiento_precio": "$50-100 por noche",
                "comidas": "restaurantes mid-range, mezcla de locales y turísticos, cadenas reconocidas",
                "comidas_precio": "$15-35 por comida",
                "actividades": "balance entre actividades gratuitas y pagas, tours organizados en grupo, entradas a atracciones principales",
                "actividades_precio": "$10-40 por actividad",
                "transporte": "transporte público principalmente, ocasionalmente taxi/uber para distancias largas"
            },
            "costoso": {
                "alojamiento": "hoteles 4-5 estrellas de lujo, boutique o cadenas premium reconocidas",
                "alojamiento_precio": "$150-350+ por noche",
                "comidas": "restaurantes gourmet, fine dining, establecimientos con reconocimiento internacional o estrellas Michelin",
                "comidas_precio": "$50-120+ por comida",
                "actividades": "experiencias premium y exclusivas, tours privados con guía, acceso VIP, actividades únicas y memorables",
                "actividades_precio": "$60-200+ por actividad",
                "transporte": "taxis, uber, transfers privados, servicio de chofer"
            }
        }

        budget_info = budget_descriptions[budget_level]

        vuelo_ida_info = f"""
        Vuelo de ida:
        - Aerolínea: {vuelos_info['ida']['aerolinea']}
        - Salida: {vuelos_info['ida']['hora_salida']}
        - Llegada: {vuelos_info['ida']['hora_llegada']}
        - Duración: {vuelos_info['ida']['duracion']}
        - Precio: ${vuelos_info['ida']['precio']} por persona
        """

        vuelo_vuelta_info = f"""
        Vuelo de vuelta:
        - Aerolínea: {vuelos_info['vuelta']['aerolinea']}
        - Salida: {vuelos_info['vuelta']['hora_salida']}
        - Llegada: {vuelos_info['vuelta']['hora_llegada']}
        - Duración: {vuelos_info['vuelta']['duracion']}
        - Precio: ${vuelos_info['vuelta']['precio']} por persona
        """

        prompt = f"""
Eres un experto planificador de viajes profesional. Genera un itinerario detallado, realista y completamente accionable para el siguiente viaje:

INFORMACIÓN DEL VIAJE:
- Origen: {origen}
- Destino: {destino}
- Fecha de ida: {fecha_ida}
- Fecha de vuelta: {fecha_vuelta}
- Número de personas: {num_personas}
- Nivel de presupuesto: {budget_level.upper()}

VUELOS SELECCIONADOS:
{vuelo_ida_info}
{vuelo_vuelta_info}

REQUISITOS DE PRESUPUESTO ({budget_level.upper()}):
- Alojamiento: {budget_info['alojamiento']} → Rango de precio: {budget_info['alojamiento_precio']}
- Comidas: {budget_info['comidas']} → Rango de precio: {budget_info['comidas_precio']}
- Actividades: {budget_info['actividades']} → Rango de precio: {budget_info['actividades_precio']}
- Transporte: {budget_info['transporte']}

{f'''PREFERENCIAS DEL USUARIO:
{preferencias}

IMPORTANTE: Debes cumplir con TODAS las preferencias del usuario al generar el itinerario. Si el usuario indica restricciones dietéticas, tipos de actividades específicas, limitaciones físicas, o cualquier otra preferencia, el itinerario debe reflejar completamente estas necesidades.
''' if preferencias else ''}
INSTRUCCIONES CRÍTICAS - LÉELAS CUIDADOSAMENTE:

1. VALIDACIÓN DE ESTRELLAS DEL HOTEL (CRÍTICO):
   - Económico: MÁXIMO 2 estrellas (1★ o 2★ solamente, NO 3★)
   - Intermedio: MÁXIMO 3 estrellas (1★, 2★ o 3★ solamente, NUNCA 4★)
   - Costoso: 4★ o 5★ solamente
   VERIFICA DOS VECES que las estrellas cumplan con el nivel de presupuesto.

2. PRECIOS REALISTAS Y DENTRO DEL RANGO:
   - Usa los rangos de precio especificados arriba para cada categoría
   - NO inventes precios fuera del rango del nivel de presupuesto
   - Los precios deben reflejar el mercado actual de {destino}
   - Si un destino es más caro/barato, ajusta dentro del rango pero mantén la coherencia

3. ALOJAMIENTO ESPECÍFICO Y REAL:
   - DEBE ser un hotel/hostal REAL que exista en {destino}
   - Incluir el NOMBRE COMPLETO del establecimiento
   - Verificar que el tipo y estrellas coincidan con el presupuesto
   - Incluir servicios reales que ese tipo de alojamiento ofrecería

4. ACTIVIDADES POR PROXIMIDAD GEOGRÁFICA:
   - Agrupar actividades del mismo día por ZONA/BARRIO
   - Evitar cruzar la ciudad múltiples veces en un día
   - Incluir tiempos de traslado realistas entre ubicaciones
   - Orden lógico: mañana → mediodía → tarde → noche

5. HORARIOS Y TIEMPOS REALISTAS:
   - Especificar horarios de apertura/cierre de atracciones
   - Duraciones realistas para cada actividad
   - Tiempo para comer (mínimo 1-1.5 horas)
   - NO sobrecargar el itinerario (máximo 3-4 actividades principales por día)

6. TRANSPORTE SEGÚN PRESUPUESTO:
   - Económico: SOLO transporte público (bus, metro), incluir rutas específicas
   - Intermedio: mayormente transporte público, taxi/uber solo para casos específicos
   - Costoso: taxis, uber, servicios privados

7. URLS FUNCIONALES Y REALES:
   - Booking.com, Google Hotels, Expedia para hoteles
   - Google Maps para todas las ubicaciones
   - Sitios oficiales de atracciones cuando sea posible
   - NO inventar URLs, usar formatos estándar

8. DÍA 1 y ÚLTIMO DÍA:
   - Día 1: NO incluir precio de vuelo en presupuesto diario
   - Día 1: considerar hora de llegada, tiempo de check-in, descanso si es vuelo largo
   - Último día: mínimo 3 horas antes de vuelo internacional
   - Último día: considerar check-out del hotel (11:00-12:00)

IMPORTANTE - CÁLCULO DE PRECIOS PARA {num_personas} PERSONA(S):
- Los precios de ACTIVIDADES deben ser POR PERSONA (si la entrada cuesta $20, pon $20, NO $20 × {num_personas})
- Los precios de COMIDAS deben ser POR PERSONA (precio de un plato promedio, NO el total de la mesa)
- El precio de ALOJAMIENTO debe considerar {num_personas} persona(s):
  * Si son 1-2 personas: habitación doble (precio por noche para la habitación)
  * Si son 3-4 personas: 2 habitaciones o habitación familiar (precio total por noche)
  * Si son 5+ personas: múltiples habitaciones (precio total por noche para todas las habitaciones necesarias)
- El sistema calculará automáticamente los totales multiplicando por {num_personas} donde corresponda

Genera un itinerario completo en formato JSON con la siguiente estructura:

{{
    "resumen": {{
        "destino": "{destino}",
        "duracion_dias": [número de días],
        "presupuesto_total_estimado": [presupuesto en USD para {num_personas} persona(s)]
    }},
    "alojamiento": {{
        "nombre": "Nombre REAL del hotel/hostal",
        "tipo": "Hotel/Hostal/Apartamento",
        "estrellas": [1-5, null si no aplica],
        "ubicacion": "Barrio o zona específica de {destino}",
        "precio_por_noche": [precio realista según {budget_level} para {num_personas} persona(s) - ver regla de habitaciones arriba],
        "noches": [total de noches],
        "precio_total": [precio_por_noche * noches],
        "descripcion": "Descripción breve del alojamiento y sus características",
        "servicios": ["WiFi", "Desayuno", "etc"],
        "url_reserva": "https://www.booking.com/hotel/[código].html o URL similar REAL",
        "url_maps": "https://www.google.com/maps/place/[coordenadas o nombre] URL REAL de Google Maps"
    }},
    "itinerario_diario": [
        {{
            "dia": 1,
            "fecha": "{fecha_ida}",
            "titulo": "Llegada a {destino}",
            "actividades": [
                {{
                    "hora": "15:45",
                    "actividad": "Llegada al aeropuerto",
                    "descripcion": "Descripción considerando hora de llegada del vuelo",
                    "precio_estimado": 0,
                    "duracion": "1 hora",
                    "url_info": null,
                    "url_maps": "https://www.google.com/maps/place/[aeropuerto]",
                    "url_reserva": null
                }},
                {{
                    "hora": "16:45",
                    "actividad": "Traslado al hotel",
                    "descripcion": "Medio de transporte según nivel de presupuesto para {num_personas} persona(s)",
                    "precio_estimado": [precio POR PERSONA según budget_level - el sistema multiplicará por {num_personas}],
                    "duracion": "30-60 min",
                    "url_info": null,
                    "url_maps": null,
                    "url_reserva": null
                }}
            ],
            "comidas_recomendadas": [
                {{
                    "tipo": "cena",
                    "restaurante": "Nombre REAL del restaurante",
                    "precio_estimado": [precio POR PERSONA realista según {budget_level} - NO multipliques por {num_personas}],
                    "descripcion": "Tipo de comida y especialidades",
                    "url_maps": "https://www.google.com/maps/place/[restaurante] URL REAL",
                    "url_reserva": "URL de OpenTable, sitio oficial, o null"
                }}
            ],
            "presupuesto_dia": [suma de (precio_estimado × {num_personas}) de todas las actividades y comidas del día, SIN incluir vuelo]
        }}
    ],
    "recomendaciones": {{
        "que_llevar": ["item1", "item2", "etc"],
        "clima": "Descripción detallada del clima esperado en {destino} para las fechas del viaje",
        "moneda_local": "Moneda y tipo de cambio aproximado actual",
        "idioma": "Idioma(s) hablado(s) y nivel de inglés de la población",
        "consejos_importantes": [
            "Consejos de seguridad específicos",
            "Horarios de negocios locales",
            "Costumbres culturales importantes",
            "Propinas y etiqueta local",
            "etc"
        ],
        "apps_utiles": [
            "Google Maps (navegación)",
            "Apps de transporte local específicas de {destino}",
            "Apps de comida/reservas populares en {destino}",
            "etc"
        ]
    }},
    "presupuesto_detallado": {{
        "vuelos_total": {vuelos_info['ida']['precio'] + vuelos_info['vuelta']['precio']} (ya multiplicado por {num_personas} personas),
        "alojamiento_estimado": [precio_total del alojamiento - ya incluye todas las habitaciones necesarias para {num_personas} personas],
        "actividades_total": [suma de precio_estimado de todas las actividades × {num_personas}],
        "comidas_total": [suma de precio_estimado de todas las comidas × {num_personas}],
        "transporte_local": [estimado de transporte por día × días × {num_personas} según {budget_level}],
        "total_por_persona": [suma total dividido por {num_personas}],
        "total_general": [suma de vuelos_total + alojamiento_estimado + actividades_total + comidas_total + transporte_local]
    }}
}}

REQUISITOS CRÍTICOS ADICIONALES:
- Todos los lugares deben ser REALES y verificables (restaurantes, hoteles, atracciones existentes)
- Las URLs deben ser FUNCIONALES (no inventes URLs, usa formatos estándar de Google Maps, Booking, etc)
- Para Google Maps: usa formato https://www.google.com/maps/search/?api=1&query=[nombre+ciudad]
- Los precios deben reflejar EXACTAMENTE el nivel de presupuesto {budget_level}:
  * Económico: hostales $15-30/noche, comidas $5-15, transporte público
  * Intermedio: hoteles 3* $60-120/noche, comidas $20-40, mix transporte
  * Costoso: hoteles 4-5* $150-300+/noche, comidas $50-100+, taxis/privado
- El itinerario debe ser EJECUTABLE: horarios realistas, distancias consideradas, tiempos de traslado incluidos
- NO incluir el costo del vuelo en el presupuesto del día 1 (ya está separado en "vuelos_total")
- El último día debe considerar check-out del hotel (usualmente 11:00-12:00) y traslado al aeropuerto CON TIEMPO SUFICIENTE
- Agrupar actividades por ZONA GEOGRÁFICA en el mismo día para minimizar desplazamientos
- Responde ÚNICAMENTE con el JSON válido, sin texto adicional antes o después
"""
        return prompt

    def _procesar_respuesta(self, respuesta_texto):
        """Procesa la respuesta del modelo y extrae JSON robustamente."""
        try:
            json_str = self._extract_json_block(respuesta_texto)
            json_str = self._clean_json_string(json_str)
            return json.loads(json_str)
        except json.JSONDecodeError as e:
            # Segundo intento con saneo adicional para casos comunes
            try:
                fixed = self._aggressive_json_fixes(json_str)
                return json.loads(fixed)
            except Exception:
                pass
            # Guardar para depurar
            try:
                with open('/tmp/gemini_error_response.json', 'w', encoding='utf-8') as f:
                    f.write(json_str if 'json_str' in locals() else respuesta_texto)
            except Exception:
                pass
            raise Exception(f"Error parsing AI response as JSON: {str(e)}")

    def _extract_json_block(self, respuesta_texto: str) -> str:
        """Extrae el bloque JSON de la respuesta, priorizando bloques con ```json ...```.

        Si no hay bloque con fences, busca desde el primer '{' al último '}'.
        """
        import re

        # Bloque con ```json ... ```
        fence_json = re.findall(r"```json\s*([\s\S]*?)\s*```", respuesta_texto, flags=re.IGNORECASE)
        if fence_json:
            return fence_json[0]

        # Bloque con ``` ... ``` genérico
        fence_any = re.findall(r"```\s*([\s\S]*?)\s*```", respuesta_texto)
        if fence_any:
            return fence_any[0]

        # Fallback: primer '{' al último '}'
        inicio = respuesta_texto.find('{')
        fin = respuesta_texto.rfind('}') + 1
        if inicio == -1 or fin == 0:
            raise ValueError("No JSON found in response")
        return respuesta_texto[inicio:fin]

    def _clean_json_string(self, json_str: str) -> str:
        """Limpia problemas típicos de formateo JSON sin romper URLs ni cadenas."""
        import re

        s = json_str.strip()

        # Eliminar fences de markdown si quedaron
        s = re.sub(r'^```json\s*', '', s, flags=re.IGNORECASE)
        s = re.sub(r'^```\s*', '', s)
        s = re.sub(r'\s*```\s*$', '', s)

        # NO eliminar '//' para no romper URLs (https://, http://)
        # Tampoco remover /* ... */ porque el modelo suele no usarlo y podría aparecer dentro de cadenas

        # Reemplazar comillas tipográficas por comillas normales
        s = s.replace('\u201c', '"').replace('\u201d', '"').replace('\u2018', "'").replace('\u2019', "'")
        s = s.replace('“', '"').replace('”', '"').replace('’', "'").replace('‘', "'")

        # Reemplazar valores de Python por JSON
        s = re.sub(r'\bNone\b', 'null', s)
        s = re.sub(r'\bTrue\b', 'true', s)
        s = re.sub(r'\bFalse\b', 'false', s)

        # Comas colgantes antes de cierre de objeto/array
        s = re.sub(r',\s*(?=[}\]])', '', s)

        # Escapar saltos de línea/tabs dentro de cadenas (evita Invalid control character)
        s = self._escape_control_chars_in_strings(s)

        # Eliminar caracteres de control no válidos fuera de cadenas
        # (el método anterior preserva \n/\t/\r dentro de cadenas como \n/\t/\r escapados)
        s = ''.join(ch for ch in s if ch == '\t' or ch == '\n' or ch == '\r' or ord(ch) >= 32)

        return s

    def _escape_control_chars_in_strings(self, s: str) -> str:
        """Escapa \n, \r, \t, y retrocesos dentro de cadenas JSON.

        Implementa un escáner simple de JSON para detectar contexto de cadena.
        """
        result_chars = []
        in_string = False
        escape = False
        for ch in s:
            if in_string:
                if escape:
                    # Mantener secuencia de escape tal cual
                    result_chars.append(ch)
                    escape = False
                    continue
                if ch == '\\':
                    result_chars.append(ch)
                    escape = True
                    continue
                if ch == '"':
                    result_chars.append(ch)
                    in_string = False
                    continue
                # Dentro de cadena: escapar controles
                if ch == '\n':
                    result_chars.append('\\n')
                elif ch == '\r':
                    result_chars.append('\\r')
                elif ch == '\t':
                    result_chars.append('\\t')
                elif ord(ch) < 32:
                    # Escapar como unicode
                    result_chars.append('\\u%04x' % ord(ch))
                else:
                    result_chars.append(ch)
            else:
                if ch == '"':
                    result_chars.append(ch)
                    in_string = True
                else:
                    result_chars.append(ch)
        return ''.join(result_chars)

    def _aggressive_json_fixes(self, s: str) -> str:
        """Aplicar fixes más agresivos para casos límite (último recurso)."""
        import re
        fixed = s
        # Insertar coma entre objetos adyacentes dentro de arrays: `}{` -> `},{`
        fixed = re.sub(r'}\s*{', '},{', fixed)
        # Asegurar que las claves estén entre comillas dobles si parecen no comilladas (heurística limitada)
        fixed = re.sub(r'(\{|,)(\s*)([A-Za-z_][A-Za-z0-9_\-]*)\s*:', r'\1\2"\3":', fixed)
        return fixed

    # =============== Modo chunked ===============
    def _generar_itinerario_chunked(self, origen: str, destino: str, fecha_ida: str, fecha_vuelta: str,
                                    num_personas: int, vuelos_info: Dict[str, Any], budget_level: str, progress_cb=None, currency: str = "USD", preferencias: str = None) -> Dict[str, Any]:
        """Genera el itinerario en varias llamadas: resumen+recomendaciones, alojamiento, días por lote, y presupuesto."""
        from concurrent.futures import ThreadPoolExecutor, as_completed

        max_workers = max(2, int(getattr(settings, 'GEMINI_MAX_WORKERS', 3)))

        # Paso 1: Resumen, Recomendaciones y Alojamiento en paralelo
        if progress_cb:
            progress_cb(5, "Preparando prompts iniciales")

        with ThreadPoolExecutor(max_workers=3) as executor:
            fut_resumen = executor.submit(self._generar_resumen, origen, destino, fecha_ida, fecha_vuelta, num_personas, budget_level, currency)
            fut_recom = executor.submit(self._generar_recomendaciones, destino, fecha_ida, fecha_vuelta, currency)
            fut_aloj = executor.submit(self._generar_alojamiento, destino, fecha_ida, fecha_vuelta, num_personas, budget_level, currency)
            resumen = fut_resumen.result()
            recomendaciones = fut_recom.result()
            if progress_cb:
                progress_cb(20, "Resumen y recomendaciones listos")
            alojamiento = fut_aloj.result()
            if progress_cb:
                progress_cb(30, "Alojamiento seleccionado")

        dias = self._generar_itinerario_diario(
            destino, fecha_ida, fecha_vuelta, num_personas, budget_level, alojamiento, progress_cb, max_workers, currency, preferencias
        )

        presupuesto_detallado = self._calcular_presupuesto(
            vuelos_info, alojamiento, dias, num_personas, budget_level
        )

        if progress_cb:
            progress_cb(95, "Presupuesto calculado")

        return {
            "resumen": {
                "destino": resumen.get("destino", destino),
                "duracion_dias": resumen.get("duracion_dias", self._calcular_duracion(fecha_ida, fecha_vuelta)),
                "presupuesto_total_estimado": presupuesto_detallado.get("total_general", 0.0)
            },
            "alojamiento": self._normalizar_alojamiento_urls(alojamiento, destino, fecha_ida, fecha_vuelta, num_personas),
            "itinerario_diario": self._normalizar_itinerario_urls(dias, destino),
            "recomendaciones": recomendaciones,
            "presupuesto_detallado": presupuesto_detallado
        }

    def _generar_resumen(self, origen: str, destino: str, fecha_ida: str, fecha_vuelta: str,
                         num_personas: int, budget_level: str, currency: str = "USD"):
        prompt = f"""
Respond ONLY with valid JSON. Output fields and values in Spanish.
{{
  "resumen": {{
    "destino": "{destino}",
    "duracion_dias": {self._calcular_duracion(fecha_ida, fecha_vuelta)}
  }}
}}

Context:
- Origin: {origen}
- Destination: {destino}
- Dates: {fecha_ida} to {fecha_vuelta}
- Travelers: {num_personas}
- Budget level: {budget_level}
- Currency selected by user: {currency}
"""
        text = self._call_model(prompt)
        data = self._procesar_respuesta(text)
        return data.get("resumen", {})

    def _generar_recomendaciones(self, destino: str, fecha_ida: str, fecha_vuelta: str, currency: str = "USD"):
        prompt = f"""
Respond ONLY with valid JSON. Output in Spanish. Fill with useful, realistic content.
{{
  "recomendaciones": {{
    "que_llevar": [""],
    "clima": "",
    "moneda_local": "",
    "idioma": "",
    "consejos_importantes": [""],
    "apps_utiles": ["Google Maps", "Uber", "Booking"]
  }}
}}

Context:
- Destination: {destino}
- Dates: {fecha_ida} to {fecha_vuelta}
- Currency selected by user: {currency} (but describe the real local currency of the destination in the "moneda_local" field)
Rules: Do not leave empty lists. Provide concise, practical tips.
"""
        text = self._call_model(prompt)
        data = self._procesar_respuesta(text)
        rec = data.get("recomendaciones", {})
        if not rec or not rec.get("que_llevar"):
            rec.setdefault("que_llevar", ["Adaptador de enchufe", "Impermeable ligero", "Seguro de viaje"])
        return rec

    def _generar_alojamiento(self, destino: str, fecha_ida: str, fecha_vuelta: str, num_personas: int, budget_level: str, currency: str = "USD"):
        # Strict star rating rules
        star_rules = {
            "economico": "MÁXIMO 2 estrellas (1 o 2 SOLAMENTE, NO 3). Hostales y albergues también válidos.",
            "intermedio": "MÁXIMO 3 estrellas (1, 2 o 3 SOLAMENTE, NUNCA 4). Hoteles céntricos y bien ubicados.",
            "costoso": "SOLO 4 o 5 estrellas. Hoteles de lujo, boutique o cadenas premium reconocidas."
        }

        price_ranges = {
            "economico": "$15-35 per night",
            "intermedio": "$50-100 per night",
            "costoso": "$150-350+ per night"
        }

        prompt = f"""
Respond ONLY with valid JSON. Output in Spanish. Use currency {currency} for price fields.
{{
  "nombre": "",
  "tipo": "",
  "estrellas": null,
  "ubicacion": "",
  "precio_por_noche": 0,
  "noches": {self._calcular_noches(fecha_ida, fecha_vuelta)},
  "precio_total": 0,
  "descripcion": "",
  "servicios": [],
  "url_reserva": null,
  "url_maps": null
}}

Context:
- Destination: {destino}
- Travelers: {num_personas} person(s)
- Budget level: {budget_level}
- Currency: {currency}

CRITICAL - STAR RATING VALIDATION FOR {budget_level.upper()}:
{star_rules[budget_level]}
Expected price range: {price_ranges[budget_level]}

IMPORTANT - The hotel MUST be a REAL establishment that exists in {destino}:
- Use the FULL NAME of a real hotel/hostel
- Verify the star rating matches the budget level
- Include real services that type of accommodation would offer
- Provide accurate location (specific neighborhood/area)

IMPORTANT - Accommodation pricing for {num_personas} person(s):
- If 1-2 people: double room (price per night for the room)
- If 3-4 people: 2 rooms or family room (total price per night for all rooms)
- If 5+ people: multiple rooms (total price per night for all rooms needed)
- The "precio_por_noche" should be the TOTAL per night for all necessary rooms
- Calculate "precio_total" as: precio_por_noche × noches (do NOT multiply by num_personas again)
- Ensure prices are realistic for {destino} and within the expected range

DOUBLE CHECK before responding:
✓ Star rating is correct for {budget_level}?
✓ Hotel name is real and specific?
✓ Price is within the expected range?
✓ Services match the star rating?
"""
        text = self._call_model(prompt)
        alojamiento = self._procesar_respuesta(text)
        # Normalizar totales si faltan
        try:
            if alojamiento.get("precio_total", 0) in (0, None):
                precio_noche = float(alojamiento.get("precio_por_noche", 0) or 0)
                noches = int(alojamiento.get("noches", 0) or 0)
                # precio_por_noche ya incluye todas las habitaciones necesarias
                alojamiento["precio_total"] = round(precio_noche * noches, 2)
        except Exception:
            pass
        return alojamiento

    def _generar_itinerario_diario(self, destino: str, fecha_ida: str, fecha_vuelta: str, num_personas: int,
                                   budget_level: str, alojamiento: Dict[str, Any], progress_cb=None, max_workers: int = 3, currency: str = "USD", preferencias: str = None) -> List[Dict[str, Any]]:
        from concurrent.futures import ThreadPoolExecutor, as_completed
        fechas = self._rango_fechas(fecha_ida, fecha_vuelta)
        dias_por_llamada = max(1, int(getattr(settings, 'GEMINI_DAYS_PER_CALL', 2)))
        resultado: List[Dict[str, Any]] = []

        lotes = [fechas[i:i + dias_por_llamada] for i in range(0, len(fechas), dias_por_llamada)]
        total_lotes = len(lotes)
        if progress_cb:
            progress_cb(35, f"Generando {total_lotes} lote(s) de días")

        def procesar_lote(lote):
            prompt = self._prompt_itinerario_lote(destino, lote, num_personas, budget_level, alojamiento, fecha_ida, currency, preferencias)
            text = self._call_model(prompt)
            data = self._procesar_respuesta(text)
            dias_local = data.get("itinerario_diario", data)
            if isinstance(dias_local, list):
                return dias_local
            return []

        completados = 0
        with ThreadPoolExecutor(max_workers=max_workers) as executor:
            futures = [executor.submit(procesar_lote, lote) for lote in lotes]
            for fut in as_completed(futures):
                dias_lote = fut.result()
                resultado.extend(dias_lote)
                completados += 1
                if progress_cb:
                    # 35% -> 90% distribuido en lotes
                    base = 35
                    span = 55
                    pct = base + int(span * (completados / max(total_lotes, 1)))
                    progress_cb(pct, f"Lote {completados}/{total_lotes} generado")
        # Recalcular presupuesto_dia y normalizar días: desduplicar por fecha y reindexar
        dias_por_fecha: Dict[str, Dict[str, Any]] = {}
        for d in resultado:
            if "presupuesto_dia" not in d or d.get("presupuesto_dia") in (None, 0):
                d["presupuesto_dia"] = self._sumar_presupuesto_dia(d, num_personas)
            if d.get("fecha"):
                dias_por_fecha[d["fecha"]] = d
        ordenadas = [dias_por_fecha[f] for f in sorted(dias_por_fecha.keys())]
        for i, d in enumerate(ordenadas, start=1):
            d["dia"] = i
        return ordenadas

    def _prompt_itinerario_lote(self, destino: str, lote_fechas: List[str], num_personas: int, budget_level: str,
                                 alojamiento: Dict[str, Any], fecha_inicio: str, currency: str = "USD", preferencias: str = None) -> str:
        base = datetime.strptime(fecha_inicio, "%Y-%m-%d").date()
        mapping = []
        for f in lote_fechas:
            d = datetime.strptime(f, "%Y-%m-%d").date()
            num = (d - base).days + 1
            mapping.append((num, f))
        dias_str = "\n".join([f"- Day {num}: {fecha}" for num, fecha in mapping])
        return f"""
Respond ONLY with valid JSON. Output in Spanish. Use currency {currency} for all price fields.
{{
  "itinerario_diario": [
    {{
      "dia": numero_de_dia_absoluto,
      "fecha": "YYYY-MM-DD",
      "titulo": "",
      "actividades": [{{"hora": "", "actividad": "", "descripcion": "", "precio_estimado": 0, "duracion": "", "url_info": null, "url_maps": null, "url_reserva": null}}],
      "comidas_recomendadas": [{{"tipo": "", "restaurante": "", "precio_estimado": 0, "descripcion": "", "url_maps": null, "url_reserva": null}}],
      "presupuesto_dia": 0
    }}
  ]
}}

Context:
- Destination: {destino}
- Lot dates:
{dias_str}
- Travelers: {num_personas}
- Budget level: {budget_level}
- Lodging area: {alojamiento.get('ubicacion', '')}
{f'- User preferences: {preferencias}' if preferencias else ''}

{f'''IMPORTANT: Respect ALL user preferences when generating activities and meals. If the user specifies dietary restrictions, activity types, physical limitations, or any other preferences, the itinerary MUST fully reflect these requirements.
''' if preferencias else ''}
CRITICAL - Pricing rules for {num_personas} person(s):
- Activity "precio_estimado": price PER PERSON (if entry is $20, put 20, NOT 20 × {num_personas})
- Meal "precio_estimado": price PER PERSON (average dish price, NOT the total table bill)
- Day budget "presupuesto_dia": sum of (each activity price × {num_personas}) + (each meal price × {num_personas})
- The system will automatically calculate daily budget, but you can provide it if you want
- Set precio_estimado to 0 ONLY if the activity/meal is genuinely free

CRITICAL RULES - Follow these strictly:
1. GENERATE EXACTLY ONE ENTRY PER DATE listed above (no duplicates, no missing days)
2. Use the EXACT day numbers provided above (dia: 1, 2, 3, etc.)

ACTIVITY AND MEAL GUIDELINES:
- Activities must be GEOGRAPHICALLY GROUPED by neighborhood/zone
- Maximum 3-4 main activities per day (don't overcrowd the schedule)
- Include realistic durations and opening hours for attractions
- Order activities logically: morning → midday → afternoon → evening
- Leave time for meals (1-1.5 hours each)
- Include specific transport information between locations

PRICING RULES for {budget_level.upper()} budget:
- Económico: Activities $0-15, Meals $3-12 (prioritize FREE activities)
- Intermedio: Activities $10-40, Meals $15-35
- Costoso: Activities $60-200+, Meals $50-120+
Prices must be realistic for {destino} and consistent with the budget level.

MEAL RECOMMENDATIONS:
- Include REAL restaurant names that exist in {destino}
- Vary meal types: local cuisine, international, street food (according to budget)
- Specify the TYPE of cuisine/specialty of each restaurant
- Prices are PER PERSON (not total for the group)

QUALITY CONTROL - Check before generating:
✓ All dates from the list above are included?
✓ Activities are grouped by geographical area?
✓ Prices match the budget level?
✓ Schedule is realistic and not overcrowded?
✓ Restaurants are varied and match budget level?

Respond only with valid JSON in Spanish.
"""

    def _normalizar_alojamiento_urls(self, alojamiento: Dict[str, Any], destino: str, fecha_checkin: str, fecha_checkout: str, adultos: int) -> Dict[str, Any]:
        if not alojamiento:
            return alojamiento
        nombre = alojamiento.get('nombre') or destino
        # Google Maps: siempre construir búsqueda válida
        alojamiento['url_maps'] = build_google_maps_search(nombre, destino)
        # Reserva: validar o fallback a Booking search
        url_r = alojamiento.get('url_reserva')
        if not url_r or not validate_url_head(url_r):
            # Preferir Google Hotels; si falla, Booking con fechas
            gh = build_google_hotels_search(destino, fecha_checkin, fecha_checkout, nombre)
            alojamiento['url_reserva'] = gh or build_booking_search_with_dates(nombre, destino, fecha_checkin, fecha_checkout, adultos)
        return alojamiento

    def _normalizar_itinerario_urls(self, dias: List[Dict[str, Any]], destino: str) -> List[Dict[str, Any]]:
        for d in dias:
            for a in d.get('actividades', []) or []:
                if not a.get('url_maps'):
                    a['url_maps'] = build_google_maps_search(a.get('actividad', destino), destino)
            for c in d.get('comidas_recomendadas', []) or []:
                if not c.get('url_maps'):
                    c['url_maps'] = build_google_maps_search(c.get('restaurante', destino), destino)
        return dias

    def _calcular_presupuesto(self, vuelos_info: Dict[str, Any], alojamiento: Dict[str, Any], dias: List[Dict[str, Any]],
                              num_personas: int, budget_level: str) -> Dict[str, Any]:
        # Vuelos: ya vienen multiplicados por num_personas del servicio de vuelos
        vuelos_total = float(vuelos_info['ida']['precio'] + vuelos_info['vuelta']['precio'])

        # Alojamiento: ya incluye todas las habitaciones necesarias
        alojamiento_estimado = float(alojamiento.get('precio_total', 0) or 0)

        # Actividades y comidas: precios son POR PERSONA, debemos multiplicar
        actividades_total = 0.0
        comidas_total = 0.0
        for d in dias:
            for a in d.get('actividades', []):
                try:
                    precio_por_persona = float(a.get('precio_estimado', 0) or 0)
                    actividades_total += precio_por_persona * num_personas
                except Exception:
                    pass
            for c in d.get('comidas_recomendadas', []):
                try:
                    precio_por_persona = float(c.get('precio_estimado', 0) or 0)
                    comidas_total += precio_por_persona * num_personas
                except Exception:
                    pass

        # Estimar transporte local por día según presupuesto
        duracion_dias = len(dias)
        transporte_por_persona_dia = {
            'economico': 8,
            'intermedio': 20,
            'costoso': 45,
        }.get(budget_level, 20)
        transporte_local = round(transporte_por_persona_dia * duracion_dias * num_personas, 2)

        total_general = round(vuelos_total + alojamiento_estimado + actividades_total + comidas_total + transporte_local, 2)
        total_por_persona = round(total_general / max(num_personas, 1), 2)

        return {
            "vuelos_total": round(vuelos_total, 2),
            "alojamiento_estimado": round(alojamiento_estimado, 2),
            "actividades_total": round(actividades_total, 2),
            "comidas_total": round(comidas_total, 2),
            "transporte_local": round(transporte_local, 2),
            "total_por_persona": total_por_persona,
            "total_general": total_general,
        }

    def _sumar_presupuesto_dia(self, d: Dict[str, Any], num_personas: int = 1) -> float:
        """Calcula el presupuesto del día multiplicando por el número de personas."""
        total = 0.0
        for a in d.get('actividades', []):
            try:
                precio_por_persona = float(a.get('precio_estimado', 0) or 0)
                total += precio_por_persona * num_personas
            except Exception:
                pass
        for c in d.get('comidas_recomendadas', []):
            try:
                precio_por_persona = float(c.get('precio_estimado', 0) or 0)
                total += precio_por_persona * num_personas
            except Exception:
                pass
        return round(total, 2)

    def _rango_fechas(self, fecha_ida: str, fecha_vuelta: str) -> List[str]:
        d0 = datetime.strptime(fecha_ida, "%Y-%m-%d").date()
        d1 = datetime.strptime(fecha_vuelta, "%Y-%m-%d").date()
        dias = (d1 - d0).days + 1
        return [(d0 + timedelta(days=i)).isoformat() for i in range(max(dias, 1))]

    def _calcular_duracion(self, fecha_ida: str, fecha_vuelta: str) -> int:
        return len(self._rango_fechas(fecha_ida, fecha_vuelta))

    def _calcular_noches(self, fecha_ida: str, fecha_vuelta: str) -> int:
        d0 = datetime.strptime(fecha_ida, "%Y-%m-%d").date()
        d1 = datetime.strptime(fecha_vuelta, "%Y-%m-%d").date()
        return max((d1 - d0).days, 0)

    def _call_model(self, prompt: str) -> str:
        """Llama al modelo creando un cliente local (seguro para hilos) y devuelve el texto."""
        # Evita compartir cliente entre hilos
        local_client = genai.Client(api_key=settings.GEMINI_API_KEY)
        response = local_client.models.generate_content(
            model=self.model_name,
            contents=prompt
        )
        return response.text

    def optimizar_itinerario(self, itinerario_actual, preferencias_usuario):
        """
        Optimize an existing itinerary based on user preferences.

        Args:
            itinerario_actual (dict): Current itinerary
            preferencias_usuario (str): User preferences for optimization

        Returns:
            dict: Optimized itinerary
        """
        prompt = f"""
Tienes el siguiente itinerario de viaje:
{json.dumps(itinerario_actual, indent=2, ensure_ascii=False)}

El usuario solicita la siguiente optimización:
{preferencias_usuario}

Genera una versión mejorada del itinerario manteniendo el mismo formato JSON pero aplicando las optimizaciones solicitadas.
Responde SOLO con el JSON actualizado.
"""

        try:
            response = self.client.models.generate_content(
                model=self.model_name,
                contents=prompt
            )
            return self._procesar_respuesta(response.text)
        except Exception as e:
            raise Exception(f"Error optimizing itinerary: {str(e)}")
