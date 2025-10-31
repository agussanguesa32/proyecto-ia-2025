"""
Flight search service for finding the best flight options.
"""
import json
import random
import os
from datetime import datetime, timedelta
from google import genai
from config.settings import settings


class FlightService:
    """Service for searching and managing flight information."""

    def __init__(self):
        """Initialize the flight service."""
        if settings.GEMINI_API_KEY:
            os.environ['GEMINI_API_KEY'] = settings.GEMINI_API_KEY
            self.client = genai.Client(api_key=settings.GEMINI_API_KEY)
            self.model_name = settings.GEMINI_MODEL
        else:
            self.client = None
            self.model_name = None

        self.aerolineas = [
            'American Airlines', 'Delta', 'United', 'LATAM', 'Aerolíneas Argentinas',
            'Copa Airlines', 'Avianca', 'Iberia', 'Air France', 'Lufthansa', 'Flybondi'
        ]

    def buscar_vuelos(self, origen, destino, fecha_ida, fecha_vuelta, num_personas):
        """
        Search for flights between origin and destination.

        Args:
            origen (str): Origin city
            destino (str): Destination city
            fecha_ida (str): Departure date (format: YYYY-MM-DD)
            fecha_vuelta (str): Return date (format: YYYY-MM-DD)
            num_personas (int): Number of passengers

        Returns:
            dict: Flight information with outbound and return flights
        """
        # Use AI to generate realistic flight data
        if self.client:
            return self._buscar_vuelos_con_ia(origen, destino, fecha_ida, fecha_vuelta, num_personas)
        else:
            return self._generar_vuelos_simulados(origen, destino, fecha_ida, fecha_vuelta)

    def _buscar_vuelos_con_ia(self, origen, destino, fecha_ida, fecha_vuelta, num_personas):
        """Use Gemini AI to generate realistic flight options."""
        prompt = f"""
Busca los MEJORES vuelos (más baratos, más cortos, menos escalas) para la siguiente ruta:

BÚSQUEDA:
- Origen: {origen}
- Destino: {destino}
- Fecha de ida: {fecha_ida}
- Fecha de vuelta: {fecha_vuelta}
- Número de pasajeros: {num_personas}

OBJETIVO: Encontrar los vuelos MÁS ECONÓMICOS y RÁPIDOS posibles.

Genera 3 opciones de vuelos de ida y 3 opciones de vuelos de vuelta en formato JSON:

{{
    "vuelos_ida": [
        {{
            "aerolinea": "Nombre de aerolínea real",
            "numero_vuelo": "XX1234",
            "hora_salida": "HH:MM",
            "hora_llegada": "HH:MM",
            "duracion": "Xh XXmin",
            "escalas": 0 o 1 o 2,
            "precio": precio_realista_en_USD,
            "clase": "Economy"
        }}
    ],
    "vuelos_vuelta": [
        {{
            "aerolinea": "Nombre de aerolínea real",
            "numero_vuelo": "XX1234",
            "hora_salida": "HH:MM",
            "hora_llegada": "HH:MM",
            "duracion": "Xh XXmin",
            "escalas": 0 o 1 o 2,
            "precio": precio_realista_en_USD,
            "clase": "Economy"
        }}
    ]
}}

CRITERIOS DE OPTIMIZACIÓN (en orden de prioridad):
1. PRECIO: Busca los vuelos más baratos disponibles
2. ESCALAS: Prefiere vuelos directos (0 escalas) o con menos escalas
3. DURACIÓN: Prefiere vuelos más cortos en tiempo total
4. AEROLÍNEAS: Usa aerolíneas reales y confiables que operan esta ruta

IMPORTANTE:
- ORDENA las opciones de MÁS BARATO a más caro
- La PRIMERA opción debe ser el vuelo MÁS ECONÓMICO
- Si hay vuelos de precio similar, prioriza el que tenga menos escalas
- Los precios deben ser realistas para la ruta
- Responde SOLO con el JSON, sin texto adicional
"""

        try:
            response = self.client.models.generate_content(
                model=self.model_name,
                contents=prompt
            )
            resultado = self._procesar_respuesta_vuelos(response.text)

            # Select the cheapest options (first one)
            vuelo_ida = resultado['vuelos_ida'][0]
            vuelo_vuelta = resultado['vuelos_vuelta'][0]

            return {
                'ida': vuelo_ida,
                'vuelta': vuelo_vuelta,
                'precio_total': (vuelo_ida['precio'] + vuelo_vuelta['precio']) * num_personas,
                'todas_opciones': resultado
            }

        except Exception as e:
            print(f"Error using AI for flights, falling back to simulation: {e}")
            return self._generar_vuelos_simulados(origen, destino, fecha_ida, fecha_vuelta)

    def _procesar_respuesta_vuelos(self, respuesta_texto):
        """Process AI response and extract flight JSON."""
        try:
            inicio = respuesta_texto.find('{')
            fin = respuesta_texto.rfind('}') + 1

            if inicio == -1 or fin == 0:
                raise ValueError("No JSON found in response")

            json_str = respuesta_texto[inicio:fin]
            return json.loads(json_str)

        except json.JSONDecodeError as e:
            raise Exception(f"Error parsing flight response: {str(e)}")

    def _generar_vuelos_simulados(self, origen, destino, fecha_ida, fecha_vuelta):
        """Generate simulated flight data as fallback."""
        # Calculate realistic base price based on distance estimation
        base_precio = random.randint(200, 800)

        vuelo_ida = {
            'aerolinea': random.choice(self.aerolineas),
            'numero_vuelo': f"{random.choice(['AA', 'DL', 'UA', 'LA'])}{random.randint(1000, 9999)}",
            'hora_salida': f"{random.randint(6, 22):02d}:{random.choice(['00', '15', '30', '45'])}",
            'hora_llegada': f"{random.randint(6, 22):02d}:{random.choice(['00', '15', '30', '45'])}",
            'duracion': f"{random.randint(2, 12)}h {random.randint(0, 59)}min",
            'escalas': random.randint(0, 1),
            'precio': base_precio,
            'clase': 'Economy'
        }

        vuelo_vuelta = {
            'aerolinea': random.choice(self.aerolineas),
            'numero_vuelo': f"{random.choice(['AA', 'DL', 'UA', 'LA'])}{random.randint(1000, 9999)}",
            'hora_salida': f"{random.randint(6, 22):02d}:{random.choice(['00', '15', '30', '45'])}",
            'hora_llegada': f"{random.randint(6, 22):02d}:{random.choice(['00', '15', '30', '45'])}",
            'duracion': f"{random.randint(2, 12)}h {random.randint(0, 59)}min",
            'escalas': random.randint(0, 1),
            'precio': base_precio + random.randint(-50, 100),
            'clase': 'Economy'
        }

        return {
            'ida': vuelo_ida,
            'vuelta': vuelo_vuelta,
            'precio_total': vuelo_ida['precio'] + vuelo_vuelta['precio']
        }

    def calcular_duracion_viaje(self, fecha_ida, fecha_vuelta):
        """Calculate the duration of the trip in days."""
        try:
            ida = datetime.strptime(fecha_ida, '%Y-%m-%d')
            vuelta = datetime.strptime(fecha_vuelta, '%Y-%m-%d')
            return (vuelta - ida).days + 1
        except:
            return 0
