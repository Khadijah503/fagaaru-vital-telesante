'use client';

import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icons in Leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon.src,
  shadowUrl: iconShadow.src,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

// Coordonnées des régions du Sénégal (approximatives)
const SENEGAL_REGIONS: Record<string, [number, number]> = {
  'Dakar': [14.6928, -17.4467],
  'Thiès': [14.7886, -16.9260],
  'Saint-Louis': [16.0181, -16.4897],
  'Kaolack': [14.1520, -16.0778],
  'Ziguinchor': [12.5680, -16.2630],
  'Diourbel': [14.6554, -16.2306],
  'Louga': [15.6154, -16.2280],
  'Tambacounda': [13.7707, -13.6686],
  'Fatick': [14.3337, -16.4111],
  'Kolda': [12.8944, -14.9405],
  'Matam': [15.6555, -13.2553],
  'Kaffrine': [14.1059, -15.5506],
  'Kédougou': [12.5558, -12.1747],
  'Sédhiou': [12.7084, -15.5569],
};

interface MapProps {
  alerts: any[];
}

export default function Map({ alerts }: MapProps) {
  // Centre du Sénégal
  const center: [number, number] = [14.4974, -14.4524];

  // Grouper les alertes par région
  const alertsByRegion = alerts.reduce((acc, alert) => {
    if (!acc[alert.region]) {
      acc[alert.region] = [];
    }
    acc[alert.region].push(alert);
    return acc;
  }, {} as Record<string, any[]>);

  // Obtenir la couleur selon la sévérité
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return '#EF4444';
      case 'high': return '#F97316';
      case 'medium': return '#EAB308';
      case 'low': return '#3B82F6';
      default: return '#6B7280';
    }
  };

  // Obtenir le rayon selon le nombre de cas
  const getRadius = (caseCount: number) => {
    return Math.sqrt(caseCount) * 1000; // Rayon en mètres
  };

  return (
    <MapContainer
      center={center}
      zoom={7}
      style={{ height: '100%', width: '100%' }}
      scrollWheelZoom={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* Markers et cercles pour chaque région */}
      {Object.entries(SENEGAL_REGIONS).map(([region, coords]) => {
        const regionAlerts = alerts.filter(a => a.region === region);

        if (regionAlerts.length === 0) return null;

        const highestSeverity = regionAlerts.sort((a, b) => {
          const severityOrder: Record<string, number> = { critical: 4, high: 3, medium: 2, low: 1 };
          return severityOrder[b.severity] - severityOrder[a.severity];
        })[0];

        return (
          <div key={region}>
            {/* Cercle représentant l'intensité */}
            <Circle
              center={coords}
              radius={getRadius(highestSeverity.caseCount)}
              pathOptions={{
                color: getSeverityColor(highestSeverity.severity),
                fillColor: getSeverityColor(highestSeverity.severity),
                fillOpacity: 0.3,
                weight: 2,
              }}
            />

            {/* Marker avec popup */}
            <Marker position={coords}>
              <Popup>
                <div className="p-2">
                  <h3 className="font-bold text-lg mb-2">{region}</h3>
                  {regionAlerts.map((alert, idx) => (
                    <div key={idx} className="mb-2 pb-2 border-b last:border-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: getSeverityColor(alert.severity) }}
                        />
                        <span className="font-medium">{alert.disease}</span>
                      </div>
                      <p className="text-sm text-gray-600">{alert.caseCount} cas</p>
                      <p className="text-xs text-gray-500">{alert.severity.toUpperCase()}</p>
                    </div>
                  ))}
                </div>
              </Popup>
            </Marker>
          </div>
        );
      })}
    </MapContainer>
  );
}
