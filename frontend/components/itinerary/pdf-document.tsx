import React from 'react';
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';
import type { ItineraryResponse } from '@/lib/api/types';

// Register fonts (optional - uses built-in if not registered)
// Font.register({
//   family: 'Roboto',
//   src: 'https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-regular.ttf'
// });

const styles = StyleSheet.create({
  page: {
    padding: 40,
    backgroundColor: '#0f172a',
    fontFamily: 'Helvetica',
    fontSize: 10,
    lineHeight: 1.5,
  },
  // Header
  header: {
    marginBottom: 25,
    borderBottom: '3 solid #3b82f6',
    paddingBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#60a5fa',
    marginBottom: 8,
    lineHeight: 1.3,
  },
  subtitle: {
    fontSize: 11,
    color: '#cbd5e1',
    marginBottom: 5,
    lineHeight: 1.4,
  },
  // Summary section
  summaryBox: {
    backgroundColor: '#1e293b',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    border: '1 solid #334155',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 10,
    color: '#94a3b8',
    fontWeight: 'bold',
    lineHeight: 1.5,
  },
  summaryValue: {
    fontSize: 10,
    color: '#e2e8f0',
    lineHeight: 1.5,
  },
  totalPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#60a5fa',
    lineHeight: 1.3,
  },
  // Section headers
  sectionHeader: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#60a5fa',
    marginTop: 20,
    marginBottom: 12,
    borderBottom: '2 solid #334155',
    paddingBottom: 6,
    lineHeight: 1.3,
  },
  // Flights
  flightBox: {
    backgroundColor: '#1e293b',
    padding: 12,
    borderRadius: 6,
    marginBottom: 12,
    border: '1 solid #334155',
  },
  flightTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#e2e8f0',
    marginBottom: 6,
    lineHeight: 1.4,
  },
  flightDetails: {
    fontSize: 9,
    color: '#cbd5e1',
    marginBottom: 4,
    lineHeight: 1.5,
  },
  flightPrice: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#60a5fa',
    marginTop: 6,
    lineHeight: 1.4,
  },
  // Accommodation
  accommodationBox: {
    backgroundColor: '#1e293b',
    padding: 12,
    borderRadius: 6,
    marginBottom: 12,
    border: '1 solid #eab308',
  },
  accommodationName: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#fbbf24',
    marginBottom: 6,
    lineHeight: 1.4,
  },
  accommodationDetails: {
    fontSize: 9,
    color: '#cbd5e1',
    marginBottom: 4,
    lineHeight: 1.5,
  },
  stars: {
    fontSize: 11,
    color: '#fbbf24',
    marginBottom: 6,
    lineHeight: 1.3,
  },
  // Daily itinerary
  dayBox: {
    marginBottom: 15,
    padding: 12,
    backgroundColor: '#1e293b',
    borderRadius: 6,
    border: '1 solid #22c55e',
  },
  dayHeader: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#4ade80',
    marginBottom: 10,
    lineHeight: 1.4,
  },
  activityItem: {
    marginBottom: 10,
    paddingLeft: 10,
    borderLeft: '2 solid #22c55e',
    paddingBottom: 8,
  },
  activityTime: {
    fontSize: 8,
    color: '#4ade80',
    fontWeight: 'bold',
    marginBottom: 3,
    lineHeight: 1.4,
  },
  activityName: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#86efac',
    marginBottom: 3,
    lineHeight: 1.4,
  },
  activityDescription: {
    fontSize: 8,
    color: '#cbd5e1',
    marginBottom: 3,
    lineHeight: 1.5,
  },
  activityPrice: {
    fontSize: 8,
    color: '#34d399',
    fontWeight: 'bold',
    lineHeight: 1.4,
  },
  // Meals
  mealSection: {
    marginTop: 10,
    paddingTop: 10,
    borderTop: '1 solid #334155',
  },
  mealTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#4ade80',
    marginBottom: 6,
    lineHeight: 1.4,
  },
  mealItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
    paddingLeft: 10,
    alignItems: 'flex-start',
  },
  mealName: {
    fontSize: 8,
    color: '#cbd5e1',
    flex: 1,
    lineHeight: 1.5,
    marginRight: 10,
  },
  mealPrice: {
    fontSize: 8,
    color: '#34d399',
    fontWeight: 'bold',
    lineHeight: 1.5,
  },
  // Budget breakdown
  budgetTable: {
    marginTop: 12,
    marginBottom: 20,
  },
  budgetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottom: '1 solid #334155',
    alignItems: 'center',
  },
  budgetLabel: {
    fontSize: 9,
    color: '#cbd5e1',
    lineHeight: 1.5,
  },
  budgetAmount: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#e2e8f0',
    lineHeight: 1.5,
  },
  budgetTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    marginTop: 8,
    backgroundColor: '#1e3a8a',
    paddingHorizontal: 12,
    borderRadius: 4,
    alignItems: 'center',
  },
  budgetTotalLabel: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#93c5fd',
    lineHeight: 1.4,
  },
  budgetTotalAmount: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#60a5fa',
    lineHeight: 1.4,
  },
  // Recommendations
  recommendationBox: {
    backgroundColor: '#1e293b',
    padding: 12,
    borderRadius: 6,
    marginBottom: 12,
    border: '1 solid #eab308',
  },
  recommendationTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#fbbf24',
    marginBottom: 6,
    lineHeight: 1.4,
  },
  recommendationItem: {
    fontSize: 8,
    color: '#cbd5e1',
    marginBottom: 4,
    paddingLeft: 10,
    lineHeight: 1.5,
  },
  // Footer
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: 'center',
    fontSize: 7,
    color: '#64748b',
    borderTop: '1 solid #334155',
    paddingTop: 8,
    lineHeight: 1.4,
  },
});

interface PDFDocumentProps {
  data: ItineraryResponse;
}

export const ItineraryPDFDocument: React.FC<PDFDocumentProps> = ({ data }) => {
  const { vuelos, itinerario } = data;

  if (!vuelos || !itinerario) return null;

  const { resumen, alojamiento, itinerario_diario, recomendaciones, presupuesto_detallado } = itinerario;
  const currency = data.data?.currency === 'ARS' ? 'ARS' : 'USD';
  const symbol = currency === 'ARS' ? 'ARS$' : '$';
  const fmt = (n: number) => `${symbol}${n.toLocaleString()}`;

  return (
    <Document>
      {/* Page 1: Summary, Flights, Accommodation */}
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Itinerario de Viaje</Text>
          <Text style={styles.subtitle}>Destino: {resumen.destino}</Text>
          <Text style={styles.subtitle}>
            Fechas: {data.data?.fecha_ida} - {data.data?.fecha_vuelta}
          </Text>
          <Text style={styles.subtitle}>
            Duracion: {resumen.duracion_dias} dias • {data.data?.num_personas} {data.data?.num_personas === 1 ? 'persona' : 'personas'}
          </Text>
        </View>

        {/* Summary Box */}
        <View style={styles.summaryBox}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Presupuesto Total:</Text>
            <Text style={styles.totalPrice}>{fmt(presupuesto_detallado.total_general)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Por Persona:</Text>
            <Text style={styles.summaryValue}>{fmt(presupuesto_detallado.total_por_persona)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Nivel de Presupuesto:</Text>
            <Text style={styles.summaryValue}>
              {data.data?.budget_level === 'economico' ? 'Económico' :
               data.data?.budget_level === 'intermedio' ? 'Intermedio' : 'Costoso'}
            </Text>
          </View>
        </View>

        {/* Flights Section */}
        <Text style={styles.sectionHeader}>VUELOS</Text>

        <View style={styles.flightBox}>
          <Text style={styles.flightTitle}>Vuelo de Ida - {vuelos.ida.numero_vuelo}</Text>
          <Text style={styles.flightDetails}>Aerolínea: {vuelos.ida.aerolinea}</Text>
          <Text style={styles.flightDetails}>Fecha: {data.data?.fecha_ida}</Text>
          <Text style={styles.flightDetails}>
            Horario: {vuelos.ida.hora_salida} → {vuelos.ida.hora_llegada}
          </Text>
          <Text style={styles.flightDetails}>Duración: {vuelos.ida.duracion}</Text>
          <Text style={styles.flightDetails}>
            Escalas: {vuelos.ida.escalas === 0 ? 'Directo' : `${vuelos.ida.escalas}`}
          </Text>
          <Text style={styles.flightPrice}>{fmt(vuelos.ida.precio)} por persona</Text>
        </View>

        <View style={styles.flightBox}>
          <Text style={styles.flightTitle}>Vuelo de Vuelta - {vuelos.vuelta.numero_vuelo}</Text>
          <Text style={styles.flightDetails}>Aerolínea: {vuelos.vuelta.aerolinea}</Text>
          <Text style={styles.flightDetails}>Fecha: {data.data?.fecha_vuelta}</Text>
          <Text style={styles.flightDetails}>
            Horario: {vuelos.vuelta.hora_salida} → {vuelos.vuelta.hora_llegada}
          </Text>
          <Text style={styles.flightDetails}>Duración: {vuelos.vuelta.duracion}</Text>
          <Text style={styles.flightDetails}>
            Escalas: {vuelos.vuelta.escalas === 0 ? 'Directo' : `${vuelos.vuelta.escalas}`}
          </Text>
          <Text style={styles.flightPrice}>{fmt(vuelos.vuelta.precio)} por persona</Text>
        </View>

        {/* Accommodation Section */}
        <Text style={styles.sectionHeader}>ALOJAMIENTO</Text>

        <View style={styles.accommodationBox}>
          <Text style={styles.accommodationName}>{alojamiento.nombre}</Text>
          {alojamiento.estrellas && (
            <Text style={styles.stars}>{alojamiento.estrellas} estrellas</Text>
          )}
          <Text style={styles.accommodationDetails}>Ubicacion: {alojamiento.ubicacion}</Text>
          <Text style={styles.accommodationDetails}>Tipo: {alojamiento.tipo}</Text>
          <Text style={styles.accommodationDetails}>{alojamiento.descripcion}</Text>
          <Text style={styles.accommodationDetails}>
            Precio: {fmt(alojamiento.precio_por_noche)}/noche x {alojamiento.noches} noches = {fmt(alojamiento.precio_total)}
          </Text>
          {alojamiento.servicios && alojamiento.servicios.length > 0 && (
            <Text style={styles.accommodationDetails}>
              Servicios: {alojamiento.servicios.join(', ')}
            </Text>
          )}
        </View>

        {/* Footer */}
        <Text style={styles.footer}>
          Generado con Travel Planner AI • {new Date().toLocaleDateString('es-ES')}
        </Text>
      </Page>

      {/* Page 2+: Daily Itinerary */}
      {itinerario_diario.map((dia, idx) => (
        <Page key={dia.dia} size="A4" style={styles.page} wrap>
          <Text style={styles.sectionHeader}>
            DIA {dia.dia}: {dia.titulo}
          </Text>
          <Text style={styles.subtitle}>{dia.fecha}</Text>

          <View style={styles.dayBox}>
            {/* Activities */}
            {dia.actividades && dia.actividades.length > 0 && (
              <View>
                {dia.actividades.map((actividad, actIdx) => (
                  <View key={actIdx} style={styles.activityItem}>
                    <Text style={styles.activityTime}>{actividad.hora}</Text>
                    <Text style={styles.activityName}>{actividad.actividad}</Text>
                    <Text style={styles.activityDescription}>{actividad.descripcion}</Text>
                    <Text style={styles.activityPrice}>
                      {fmt(actividad.precio_estimado)}/persona • {actividad.duracion}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            {/* Meals */}
            {dia.comidas_recomendadas && dia.comidas_recomendadas.length > 0 && (
              <View style={styles.mealSection}>
                <Text style={styles.mealTitle}>Restaurantes Recomendados</Text>
                {dia.comidas_recomendadas.map((comida, comIdx) => (
                  <View key={comIdx} style={styles.mealItem}>
                    <Text style={styles.mealName}>
                      • {comida.tipo}: {comida.restaurante} - {comida.descripcion}
                    </Text>
                    <Text style={styles.mealPrice}>{fmt(comida.precio_estimado)}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Day Budget */}
            <View style={{ marginTop: 10, paddingTop: 10, borderTop: '1 solid #334155' }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#4ade80' }}>
                  Presupuesto del Día:
                </Text>
                <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#34d399' }}>
                  {fmt(dia.presupuesto_dia)}
                </Text>
              </View>
            </View>
          </View>

          {/* Footer */}
          <Text style={styles.footer}>
            Generado con Travel Planner AI • Página {idx + 2}
          </Text>
        </Page>
      ))}

      {/* Last Page: Budget and Recommendations */}
      <Page size="A4" style={styles.page}>
        {/* Budget Breakdown */}
        <Text style={styles.sectionHeader}>DESGLOSE DE PRESUPUESTO</Text>

        <View style={styles.budgetTable}>
          <View style={styles.budgetRow}>
            <Text style={styles.budgetLabel}>Vuelos</Text>
            <Text style={styles.budgetAmount}>{fmt(presupuesto_detallado.vuelos_total)}</Text>
          </View>
          <View style={styles.budgetRow}>
            <Text style={styles.budgetLabel}>Alojamiento</Text>
            <Text style={styles.budgetAmount}>{fmt(presupuesto_detallado.alojamiento_estimado)}</Text>
          </View>
          <View style={styles.budgetRow}>
            <Text style={styles.budgetLabel}>Actividades</Text>
            <Text style={styles.budgetAmount}>{fmt(presupuesto_detallado.actividades_total)}</Text>
          </View>
          <View style={styles.budgetRow}>
            <Text style={styles.budgetLabel}>Comidas</Text>
            <Text style={styles.budgetAmount}>{fmt(presupuesto_detallado.comidas_total)}</Text>
          </View>
          <View style={styles.budgetRow}>
            <Text style={styles.budgetLabel}>Transporte Local</Text>
            <Text style={styles.budgetAmount}>{fmt(presupuesto_detallado.transporte_local)}</Text>
          </View>

          <View style={styles.budgetTotal}>
            <Text style={styles.budgetTotalLabel}>Total General</Text>
            <Text style={styles.budgetTotalAmount}>{fmt(presupuesto_detallado.total_general)}</Text>
          </View>
        </View>

        {/* Recommendations */}
        <Text style={styles.sectionHeader}>RECOMENDACIONES</Text>

        <View style={styles.recommendationBox}>
          <Text style={styles.recommendationTitle}>Que Llevar</Text>
          {recomendaciones.que_llevar.map((item, idx) => (
            <Text key={idx} style={styles.recommendationItem}>• {item}</Text>
          ))}
        </View>

        <View style={styles.recommendationBox}>
          <Text style={styles.recommendationTitle}>Clima</Text>
          <Text style={styles.recommendationItem}>{recomendaciones.clima}</Text>
        </View>

        <View style={styles.recommendationBox}>
          <Text style={styles.recommendationTitle}>Moneda Local</Text>
          <Text style={styles.recommendationItem}>{recomendaciones.moneda_local}</Text>
        </View>

        <View style={styles.recommendationBox}>
          <Text style={styles.recommendationTitle}>Idioma</Text>
          <Text style={styles.recommendationItem}>{recomendaciones.idioma}</Text>
        </View>

        <View style={styles.recommendationBox}>
          <Text style={styles.recommendationTitle}>Consejos Importantes</Text>
          {recomendaciones.consejos_importantes.map((consejo, idx) => (
            <Text key={idx} style={styles.recommendationItem}>• {consejo}</Text>
          ))}
        </View>

        <View style={styles.recommendationBox}>
          <Text style={styles.recommendationTitle}>Apps Utiles</Text>
          <Text style={styles.recommendationItem}>{recomendaciones.apps_utiles.join(', ')}</Text>
        </View>

        {/* Footer */}
        <Text style={styles.footer}>
          Generado con Travel Planner AI • {new Date().toLocaleDateString('es-ES')} • ¡Buen viaje!
        </Text>
      </Page>
    </Document>
  );
};
