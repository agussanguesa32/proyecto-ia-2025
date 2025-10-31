"""Utilidades para construir y validar URLs externas (Turismocity, Maps, Booking)."""
from urllib.parse import quote_plus, quote
import requests


def build_turismocity_flight_search(origen: str, destino: str, fecha_ida: str, fecha_vuelta: str, num_personas: int) -> str:
    """Devuelve una URL válida para buscar vuelos en Turismocity.

    Nota: Los patrones de URL pueden cambiar; como fallback seguro devolvemos una búsqueda en Google restringida a Turismocity.
    """
    # Intento directo a Turismocity (puede variar en tiempo). Si falla validación, se usa Google fallback abajo.
    direct = (
        f"https://www.turismocity.com.ar/aereos?from={quote_plus(origen)}&to={quote_plus(destino)}"
        f"&departureDate={quote_plus(fecha_ida)}&returnDate={quote_plus(fecha_vuelta)}&adults={num_personas}"
    )
    if validate_url_head(direct):
        return direct

    # Fallback: búsqueda en Google dentro de Turismocity (siempre válida)
    query = quote_plus(f"site:turismocity.com.ar vuelos {origen} a {destino} {fecha_ida} {fecha_vuelta}")
    return f"https://www.google.com/search?q={query}"


def build_booking_search(hotel_nombre: str, destino: str) -> str:
    """Construye un link de búsqueda en Booking para el hotel/destino (siempre válido)."""
    q = quote_plus(f"{hotel_nombre} {destino}")
    return f"https://www.booking.com/searchresults.html?ss={q}"


def build_google_maps_search(nombre: str, destino: str) -> str:
    """Construye un URL de Google Maps Search con query name+destino (válido)."""
    q = quote_plus(f"{nombre} {destino}")
    return f"https://www.google.com/maps/search/?api=1&query={q}"


def guess_iata(nombre: str) -> str | None:
    """Mejor esfuerzo para convertir ciudad/aeropuerto en código IATA (3 letras)."""
    if not nombre:
        return None
    s = nombre.lower().strip()
    mapping = {
        # Argentina
        "buenos aires": "EZE", "caba": "AEP", "aeroparque": "AEP", "ezeiza": "EZE",
        # USA
        "miami": "MIA", "orlando": "MCO", "new york": "JFK", "los angeles": "LAX", "san francisco": "SFO",
        # LatAm
        "santiago": "SCL", "lima": "LIM", "bogota": "BOG", "méxico": "MEX", "mexico": "MEX", "saopaulo": "GRU", "sao paulo": "GRU", "rio de janeiro": "GIG",
        # Europa
        "madrid": "MAD", "barcelona": "BCN", "paris": "CDG", "londres": "LHR", "roma": "FCO",
    }
    if len(s) == 3 and s.isalpha():
        return s.upper()
    return mapping.get(s)


def build_google_flights_search(origen: str, destino: str, fecha_ida: str, fecha_vuelta: str, currency: str = "USD", pasajeros: int = 1) -> str:
    """Construye un deep link de Google Flights con #flt si hay IATA; si no, usa búsqueda textual.

    Formato #flt: ORI.DST.YYYY-MM-DD*DST.ORI.YYYY-MM-DD;c:CURRENCY;px:PAX;sd:1;t:e
    """
    o_code = guess_iata(origen)
    d_code = guess_iata(destino)
    if o_code and d_code:
        flt = f"{o_code}.{d_code}.{fecha_ida}*{d_code}.{o_code}.{fecha_vuelta};c:{currency};px:{pasajeros};sd:1;t:e"
        flt_enc = quote(flt, safe=":*.;")
        deep = f"https://www.google.com/travel/flights?hl=es#flt={flt_enc}"
        return deep if validate_url_head(deep) else deep
    q = quote_plus(f"vuelos de {origen} a {destino} {fecha_ida} {fecha_vuelta} {currency}")
    url = f"https://www.google.com/travel/flights?hl=es&q={q}"
    return url if validate_url_head(url) else f"https://www.google.com/search?q={q}"


def build_google_hotels_search(destino: str, fecha_ida: str, fecha_vuelta: str, hotel_nombre: str | None = None) -> str:
    """Construye un link de Google Hotels con búsqueda por destino/hotel y fechas (válido)."""
    query = f"{hotel_nombre} {destino}" if hotel_nombre else destino
    q = quote_plus(query)
    base = f"https://www.google.com/travel/hotels?q={q}&checkin={fecha_ida}&checkout={fecha_vuelta}&hl=es"
    return base if validate_url_head(base) else f"https://www.google.com/search?q={q}+hotel+{fecha_ida}+{fecha_vuelta}"


def build_booking_search_with_dates(hotel_nombre: str, destino: str, checkin: str, checkout: str, adultos: int = 2) -> str:
    """Construye un link de Booking con fechas y adultos."""
    ss = quote_plus(f"{hotel_nombre} {destino}")
    url = f"https://www.booking.com/searchresults.html?ss={ss}&checkin={checkin}&checkout={checkout}&group_adults={adultos}"
    return url if validate_url_head(url) else f"https://www.booking.com/searchresults.html?ss={ss}"


def validate_url_head(url: str, timeout_s: float = 3.0) -> bool:
    """Valida si la URL responde con HEAD aceptable. Acepta 2xx/3xx.

    Si HEAD falla por restricciones, intenta GET con stream.
    """
    try:
        r = requests.head(url, allow_redirects=True, timeout=timeout_s)
        if 200 <= r.status_code < 400:
            return True
    except Exception:
        pass
    # Fallback GET liviano
    try:
        r = requests.get(url, allow_redirects=True, timeout=timeout_s, stream=True)
        if 200 <= r.status_code < 400:
            return True
    except Exception:
        pass
    return False


