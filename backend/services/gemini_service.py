"""
Gemini AI service for generating travel itineraries.
"""
import json
import os
from google import genai
from config.settings import settings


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

    def generar_itinerario(self, origen, destino, fecha_ida, fecha_vuelta, num_personas, vuelos_info):
        """
        Generate a detailed travel itinerary using Gemini AI.

        Args:
            origen (str): Origin city
            destino (str): Destination city
            fecha_ida (str): Departure date
            fecha_vuelta (str): Return date
            num_personas (int): Number of travelers
            vuelos_info (dict): Flight information

        Returns:
            dict: Generated itinerary with activities, prices, and recommendations
        """
        prompt = self._crear_prompt_itinerario(
            origen, destino, fecha_ida, fecha_vuelta, num_personas, vuelos_info
        )

        try:
            response = self.client.models.generate_content(
                model=self.model_name,
                contents=prompt
            )
            return self._procesar_respuesta(response.text)
        except Exception as e:
            raise Exception(f"Error generating itinerary: {str(e)}")

    def _crear_prompt_itinerario(self, origen, destino, fecha_ida, fecha_vuelta, num_personas, vuelos_info):
        """Create the prompt for itinerary generation."""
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
Eres un experto planificador de viajes. Genera un itinerario detallado y realista para el siguiente viaje:

INFORMACIÓN DEL VIAJE:
- Origen: {origen}
- Destino: {destino}
- Fecha de ida: {fecha_ida}
- Fecha de vuelta: {fecha_vuelta}
- Número de personas: {num_personas}

VUELOS SELECCIONADOS:
{vuelo_ida_info}
{vuelo_vuelta_info}

INSTRUCCIONES:
Genera un itinerario completo en formato JSON con la siguiente estructura:

{{
    "resumen": {{
        "destino": "{destino}",
        "duracion_dias": [número de días],
        "presupuesto_total_estimado": [presupuesto en USD para {num_personas} persona(s)]
    }},
    "itinerario_diario": [
        {{
            "dia": 1,
            "fecha": "{fecha_ida}",
            "titulo": "Día de llegada",
            "actividades": [
                {{
                    "hora": "10:00",
                    "actividad": "Llegada al aeropuerto",
                    "descripcion": "Descripción breve",
                    "precio_estimado": 0,
                    "duracion": "30 min"
                }}
            ],
            "comidas_recomendadas": [
                {{
                    "tipo": "almuerzo/cena",
                    "restaurante": "Nombre",
                    "precio_estimado": 25,
                    "descripcion": "Tipo de comida"
                }}
            ],
            "presupuesto_dia": [total del día]
        }}
    ],
    "recomendaciones": {{
        "que_llevar": ["item1", "item2"],
        "clima": "Descripción del clima esperado",
        "moneda_local": "Moneda y tipo de cambio aproximado",
        "idioma": "Idioma(s) hablado(s)",
        "consejos_importantes": ["consejo1", "consejo2"],
        "apps_utiles": ["app1", "app2"]
    }},
    "presupuesto_detallado": {{
        "vuelos_total": {vuelos_info['ida']['precio'] + vuelos_info['vuelta']['precio']},
        "alojamiento_estimado": [precio estimado],
        "actividades_total": [suma de actividades],
        "comidas_total": [suma de comidas],
        "transporte_local": [estimado],
        "total_por_persona": [total],
        "total_general": [total para todas las personas]
    }}
}}

IMPORTANTE:
- Sé específico con lugares reales y populares de {destino}
- Los precios deben ser realistas y en USD
- Incluye actividades variadas (culturales, gastronómicas, naturaleza)
- Organiza las actividades por horario lógico
- Ten en cuenta los horarios de llegada y salida de los vuelos
- Calcula el presupuesto total para {num_personas} persona(s)
- Responde SOLO con el JSON, sin texto adicional
"""
        return prompt

    def _procesar_respuesta(self, respuesta_texto):
        """Process the AI response and extract JSON."""
        try:
            # Try to find JSON in the response
            inicio = respuesta_texto.find('{')
            fin = respuesta_texto.rfind('}') + 1

            if inicio == -1 or fin == 0:
                raise ValueError("No JSON found in response")

            json_str = respuesta_texto[inicio:fin]
            return json.loads(json_str)

        except json.JSONDecodeError as e:
            raise Exception(f"Error parsing AI response as JSON: {str(e)}")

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
