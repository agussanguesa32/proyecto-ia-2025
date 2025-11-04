"""
Flight search service for finding the best flight options.
"""
import json
import random
import os
from datetime import datetime, timedelta
from google import genai
from config.settings import settings
from .url_utils import build_google_flights_search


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

    def buscar_vuelos(self, origen, destino, fecha_ida, fecha_vuelta, num_personas, currency="USD"):
        """
        Search for flights between origin and destination.

        Args:
            origen (str): Origin city
            destino (str): Destination city
            fecha_ida (str): Departure date (format: YYYY-MM-DD)
            fecha_vuelta (str): Return date (format: YYYY-MM-DD)
            num_personas (int): Number of passengers
            currency (str): Currency code (USD or ARS)

        Returns:
            dict: Flight information with outbound and return flights
        """
        # Use AI to generate realistic flight data
        if self.client:
            return self._buscar_vuelos_con_ia(origen, destino, fecha_ida, fecha_vuelta, num_personas, currency)
        else:
            return self._generar_vuelos_simulados(origen, destino, fecha_ida, fecha_vuelta, currency, num_personas)

    def _buscar_vuelos_con_ia(self, origen, destino, fecha_ida, fecha_vuelta, num_personas, currency="USD"):
        """Use Gemini AI to generate realistic flight options."""
        prompt = f"""
Find the BEST flights (cheapest, shortest, fewer stops) for this route.

SEARCH:
- Origin: {origen}
- Destination: {destino}
- Outbound date: {fecha_ida}
- Return date: {fecha_vuelta}
- Passengers: {num_personas}
- Currency: {currency}

GOAL: Provide the cheapest and shortest real flight options.

IMPORTANT: The "precio" field must be the price PER PERSON (NOT the total for {num_personas} passengers).
The system will multiply by {num_personas} automatically.

Return JSON in Spanish with 3 options for outbound and 3 for return. Use the requested currency in the "precio" field and include a "moneda" field per option. Respond ONLY with valid JSON. Do NOT include booking URLs inside the JSON (solo datos del vuelo).

{{
    "vuelos_ida": [
        {{
            "aerolinea": "Nombre real",
            "numero_vuelo": "XX1234",
            "hora_salida": "HH:MM",
            "hora_llegada": "HH:MM",
            "duracion": "Xh XXmin",
            "escalas": 0,
            "precio": 0,
            "moneda": "{currency}",
            "clase": "Economy"
        }}
    ],
    "vuelos_vuelta": [
        {{
            "aerolinea": "Nombre real",
            "numero_vuelo": "XX1234",
            "hora_salida": "HH:MM",
            "hora_llegada": "HH:MM",
            "duracion": "Xh XXmin",
            "escalas": 0,
            "precio": 0,
            "moneda": "{currency}",
            "clase": "Economy"
        }}
    ]
}}

OPTIMIZATION ORDER:
1) Price 2) Stops 3) Duration. Use real airlines and realistic prices consistent with the current market for this route and dates. Avoid outliers; when unsure, choose a realistic mid-range value. Sort from cheapest to most expensive. Output field names and values in Spanish.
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

            # Añadir URL de reserva de Google Flights (válida o fallback a búsqueda)
            url_reserva = build_google_flights_search(origen, destino, fecha_ida, fecha_vuelta, currency, num_personas)
            vuelo_ida.setdefault('url_reserva', url_reserva)
            vuelo_vuelta.setdefault('url_reserva', url_reserva)

            return {
                'ida': vuelo_ida,
                'vuelta': vuelo_vuelta,
                'precio_total': (vuelo_ida['precio'] + vuelo_vuelta['precio']) * num_personas,
                'todas_opciones': resultado
            }

        except Exception as e:
            print(f"Error using AI for flights, falling back to simulation: {e}")
            return self._generar_vuelos_simulados(origen, destino, fecha_ida, fecha_vuelta, currency, num_personas)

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

    def _generar_vuelos_simulados(self, origen, destino, fecha_ida, fecha_vuelta, currency="USD", num_personas=1):
        """Generate simulated flight data as fallback."""
        # Calculate realistic base price based on distance estimation (per person)
        base_precio = random.randint(200, 800)
        factor = 1.0 if currency == 'USD' else settings.USD_ARS_RATE

        vuelo_ida = {
            'aerolinea': random.choice(self.aerolineas),
            'numero_vuelo': f"{random.choice(['AA', 'DL', 'UA', 'LA'])}{random.randint(1000, 9999)}",
            'hora_salida': f"{random.randint(6, 22):02d}:{random.choice(['00', '15', '30', '45'])}",
            'hora_llegada': f"{random.randint(6, 22):02d}:{random.choice(['00', '15', '30', '45'])}",
            'duracion': f"{random.randint(2, 12)}h {random.randint(0, 59)}min",
            'escalas': random.randint(0, 1),
            'precio': int(base_precio * factor),  # precio por persona
            'moneda': currency,
            'clase': 'Economy'
        }

        vuelo_vuelta = {
            'aerolinea': random.choice(self.aerolineas),
            'numero_vuelo': f"{random.choice(['AA', 'DL', 'UA', 'LA'])}{random.randint(1000, 9999)}",
            'hora_salida': f"{random.randint(6, 22):02d}:{random.choice(['00', '15', '30', '45'])}",
            'hora_llegada': f"{random.randint(6, 22):02d}:{random.choice(['00', '15', '30', '45'])}",
            'duracion': f"{random.randint(2, 12)}h {random.randint(0, 59)}min",
            'escalas': random.randint(0, 1),
            'precio': int((base_precio + random.randint(-50, 100)) * factor),  # precio por persona
            'moneda': currency,
            'clase': 'Economy'
        }

        url_reserva = build_google_flights_search(origen, destino, fecha_ida, fecha_vuelta, currency, num_personas)
        vuelo_ida['url_reserva'] = url_reserva
        vuelo_vuelta['url_reserva'] = url_reserva

        return {
            'ida': vuelo_ida,
            'vuelta': vuelo_vuelta,
            'precio_total': (vuelo_ida['precio'] + vuelo_vuelta['precio']) * num_personas
        }

    def calcular_duracion_viaje(self, fecha_ida, fecha_vuelta):
        """Calculate the duration of the trip in days."""
        try:
            ida = datetime.strptime(fecha_ida, '%Y-%m-%d')
            vuelta = datetime.strptime(fecha_vuelta, '%Y-%m-%d')
            return (vuelta - ida).days + 1
        except:
            return 0
