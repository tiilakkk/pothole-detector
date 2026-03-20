import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import 'leaflet.markercluster';
import 'leaflet.heat';

// Fix Leaflet blank marker issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const SEVERITY_COLORS = {
  Low: '#22c55e',
  Medium: '#f59e0b',
  High: '#ef4444',
};

const createCustomIcon = (severity) => {
  const color = SEVERITY_COLORS[severity] || SEVERITY_COLORS.Low;
  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div style="
        background-color: ${color};
        width: 14px; height: 14px;
        border-radius: 50%;
        border: 2px solid white;
        box-shadow: 0 0 10px ${color}80;
      "></div>
    `,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    popupAnchor: [0, -9],
  });
};

export default function MapComponent({ potholes = [], center = [19.076, 72.877], showHeatmap = true }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef(null);
  const heatLayerRef = useRef(null);

  useEffect(() => {
    if (!mapRef.current) return;

    // Initialize map
    if (!mapInstanceRef.current) {
      const map = L.map(mapRef.current).setView(center, 11);

      // Dark style CartoDB tiles
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; CartoDB',
        subdomains: 'abcd',
        maxZoom: 19,
      }).addTo(map);

      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;

    // Clear existing layers
    if (markersRef.current) map.removeLayer(markersRef.current);
    if (heatLayerRef.current) map.removeLayer(heatLayerRef.current);

    // Filter out invalid coords
    const validPoints = potholes.filter((p) => typeof p.lat === 'number' && typeof p.lng === 'number');

    // Clustering Layer
    const markers = L.markerClusterGroup({
      chunkedLoading: true,
      maxClusterRadius: 40,
      iconCreateFunction: (cluster) => {
        const count = cluster.getChildCount();
        return L.divIcon({
          html: `<div class="cluster-marker">${count}</div>`,
          className: 'custom-cluster-icon',
          iconSize: [30, 30],
        });
      },
    });

    validPoints.forEach((p) => {
      const marker = L.marker([p.lat, p.lng], {
        icon: createCustomIcon(p.severity),
      });

      const popupContent = `
        <div style="min-width: 150px; padding: 5px;">
          <h4 style="margin: 0 0 8px 0; font-size: 14px;">${p.severity} Severity</h4>
          <div style="font-size: 12px; margin-bottom: 4px;"><strong>Status:</strong> ${p.status}</div>
          <div style="font-size: 12px; margin-bottom: 4px;"><strong>AI Conf:</strong> ${Math.round((p.confidence || 0) * 100)}%</div>
          <div style="font-size: 11px; color: #888;">${p.address || 'Unknown loc'}</div>
        </div>
      `;
      marker.bindPopup(popupContent);
      markers.addLayer(marker);
    });

    markersRef.current = markers;
    map.addLayer(markers);

    let heatLayer = null;
    let fallbackTimeout = null;

    // Helper to add heat layer once map has a valid size
    const addHeatLayer = () => {
      const size = map.getSize();
      if (size.x > 0 && size.y > 0) {
        if (showHeatmap && validPoints.length > 0) {
          const heatData = validPoints.map((p) => {
            const intensity = p.severity === 'High' ? 1.0 : p.severity === 'Medium' ? 0.6 : 0.3;
            return [p.lat, p.lng, intensity];
          });

          heatLayer = L.heatLayer(heatData, {
            radius: 25,
            blur: 15,
            maxZoom: 14,
            max: 1.0,
            gradient: { 0.3: '#22c55e', 0.6: '#f59e0b', 1.0: '#ef4444' },
          }).addTo(map);
          heatLayerRef.current = heatLayer;
        }
      } else {
        // Retry shortly if container size is still 0
        fallbackTimeout = setTimeout(addHeatLayer, 100);
      }
    };

    map.invalidateSize();
    addHeatLayer();

    // Auto-fit bounds if we have points
    if (validPoints.length > 0) {
      const bounds = L.latLngBounds(validPoints.map(p => [p.lat, p.lng]));
      // Only fit bounds if we have more than 1 point to avoid extreme zoom
      if (validPoints.length > 1) {
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });
      } else {
        map.setView([validPoints[0].lat, validPoints[0].lng], 15);
      }
    }

    return () => {
      if (fallbackTimeout) clearTimeout(fallbackTimeout);
    };
  }, [potholes, center, showHeatmap]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: '400px' }}>
      <div ref={mapRef} style={{ width: '100%', height: '100%', minHeight: '400px', borderRadius: 'inherit' }} />
    </div>
  );
}
