"""
Simple script to test the Travel Planner API.
"""
import requests
import json

# API endpoint
API_URL = "http://localhost:8000/api/generate-itinerary"

# Test data
test_request = {
    "origen": "Buenos Aires, Argentina",
    "destino": "Miami, USA",
    "fecha_ida": "2025-12-01",
    "fecha_vuelta": "2025-12-10",
    "num_personas": 2
}

def test_api():
    """Test the API with sample data."""
    print("=" * 60)
    print("Testing Travel Planner API")
    print("=" * 60)
    print(f"\nEndpoint: {API_URL}")
    print(f"\nRequest data:")
    print(json.dumps(test_request, indent=2))
    print("\nSending request...\n")

    try:
        response = requests.post(
            API_URL,
            json=test_request,
            headers={"Content-Type": "application/json"}
        )

        print(f"Status Code: {response.status_code}")
        print("=" * 60)

        if response.status_code == 200:
            data = response.json()
            print("\n✅ SUCCESS!")
            print("\nResponse summary:")
            print(f"- Success: {data['success']}")
            print(f"- Message: {data['message']}")

            if data.get('vuelos'):
                vuelos = data['vuelos']
                print(f"\n✈️ Flights:")
                print(f"  Outbound: {vuelos['ida']['aerolinea']} {vuelos['ida']['numero_vuelo']}")
                print(f"  Price: ${vuelos['ida']['precio']}")
                print(f"  Return: {vuelos['vuelta']['aerolinea']} {vuelos['vuelta']['numero_vuelo']}")
                print(f"  Price: ${vuelos['vuelta']['precio']}")
                print(f"  Total: ${vuelos['precio_total']}")

            if data.get('itinerario'):
                itinerario = data['itinerario']
                resumen = itinerario['resumen']
                print(f"\n📋 Itinerary:")
                print(f"  Duration: {resumen['duracion_dias']} days")
                print(f"  Estimated budget: ${resumen['presupuesto_total_estimado']}")
                print(f"  Daily activities: {len(itinerario['itinerario_diario'])} days")

            print("\n📄 Full response saved to: response.json")
            with open('response.json', 'w', encoding='utf-8') as f:
                json.dump(data, f, indent=2, ensure_ascii=False)

        else:
            print(f"\n❌ ERROR {response.status_code}")
            print(response.text)

    except requests.exceptions.ConnectionError:
        print("❌ ERROR: Could not connect to API")
        print("Make sure the server is running: python main.py")
    except Exception as e:
        print(f"❌ ERROR: {str(e)}")

    print("\n" + "=" * 60)


if __name__ == "__main__":
    test_api()
