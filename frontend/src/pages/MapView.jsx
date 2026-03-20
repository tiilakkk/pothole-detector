import { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { Layers, Maximize, Minimize } from 'lucide-react';
import MapComponent from '../components/MapComponent';
import { getPotholes } from '../services/api';
import PotholeCard from '../components/PotholeCard';

export default function MapView() {
  const [potholes, setPotholes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  const mapContainerRef = useRef(null);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      if (mapContainerRef.current?.requestFullscreen) {
        mapContainerRef.current.requestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const fetchPotholes = async () => {
    try {
      setLoading(true);
      // Fetch only unresolved/in-progress for the live map
      const data = await getPotholes();
      const active = data.filter((p) => p.status !== 'resolved');
      setPotholes(active);
    } catch (err) {
      toast.error('Failed to load map data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPotholes();
  }, []);

  return (
    <div className="map-view-container animate-fade-in">
      {/* Sidebar with top 10 recent */}
      <div className="map-sidebar animate-slide-up">
        <div className="map-sidebar-header">
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Live Reports</h2>
          <span className="badge badge-medium">{potholes.length} Active</span>
        </div>

        <div className="map-sidebar-content">
          {loading ? (
             <div className="loading-overlay"><span className="spinner" /></div>
          ) : potholes.length === 0 ? (
            <div className="empty-state">No active reports</div>
          ) : (
            <div className="map-list flex-col gap-4">
              {potholes.slice(0, 15).map((p) => (
                <PotholeCard key={p._id} pothole={p} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Map Area */}
      <div className="map-main animate-slide-up delay-75" ref={mapContainerRef}>
        {/* Map Controls Overlay */}
        <div className="map-overlay-controls flex items-center gap-2">
          <div className="card-glass flex items-center gap-3 py-2 px-3" style={{ padding: '0.5rem 1rem' }}>
            <Layers size={18} color="var(--accent)" />
            <label className="flex items-center gap-2" style={{ fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer', margin: 0 }}>
              <input
                type="checkbox"
                checked={showHeatmap}
                onChange={(e) => setShowHeatmap(e.target.checked)}
                style={{ accentColor: 'var(--accent)' }}
              />
              Show Heatmap
            </label>
          </div>
          
          <button 
            className="btn btn-primary" 
            style={{ padding: '0.625rem', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-card)' }}
            onClick={toggleFullscreen}
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
          </button>
        </div>

        {/* Leaflet instance */}
        {loading ? (
          <div className="loading-overlay" style={{ height: '100%' }}>
            <span className="spinner" /> Loading Map Data...
          </div>
        ) : (
          <MapComponent potholes={potholes} showHeatmap={showHeatmap} />
        )}
      </div>
    </div>
  );
}
