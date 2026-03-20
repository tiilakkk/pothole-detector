import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { MapPin, Navigation, Loader2 } from 'lucide-react';
import ImageUploader from '../components/ImageUploader';
import { createReport } from '../services/api';

export default function Report() {
  const navigate = useNavigate();
  const [image, setImage] = useState(null);
  const [desc, setDesc] = useState('');
  const [address, setAddress] = useState('');
  
  const [location, setLocation] = useState(null);
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const getGPS = useCallback(() => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setLocation({ lat, lng });
        
        // Basic reverse geocoding via OpenStreetMap Nominatim for demo
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
          const data = await res.json();
          if (data && data.display_name) {
            // Take the first 3 parts of the address for brevity
            const shortAddr = data.display_name.split(',').slice(0, 3).join(',');
            setAddress(shortAddr);
          }
        } catch (e) {
          // ignore error
        }
        
        setLocating(false);
        toast.success('Location captured');
      },
      (err) => {
        setLocating(false);
        toast.error('Failed to get location. Please allow GPS access.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!location) {
      toast.error('Please capture your location first');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('lat', location.lat.toString());
      fd.append('lng', location.lng.toString());
      fd.append('description', desc);
      fd.append('address', address || 'GPS Location Captured');
      if (image) fd.append('image', image);

      await createReport(fd);
      
      toast.success('Report submitted successfully! AI analysis complete.');
      navigate('/map');
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.error || 'Failed to submit report. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-content animate-fade-in" style={{ maxWidth: 600 }}>
      <div className="mb-4">
        <h1 className="section-title">Report a Pothole</h1>
        <p className="section-subtitle">Upload an image and we'll handle the rest using AI.</p>
      </div>

      <div className="card animate-slide-up delay-75">
        <form onSubmit={handleSubmit} className="flex-col gap-6">
          
          <div className="form-group">
            <label className="form-label">Road Photo (Optional but recommended)</label>
            <ImageUploader onImageChange={setImage} />
            {image && (
              <p className="text-muted mt-1" style={{ fontSize: '0.75rem' }}>
                Image will be analyzed by our AI for severity and depth.
              </p>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Location (Required)</label>
            <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
              <input
                type="text"
                className="form-input"
                placeholder="Address or GPS coords..."
                value={address || (location ? `${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}` : '')}
                onChange={(e) => setAddress(e.target.value)}
                style={{ flex: 1 }}
                readOnly
              />
              <button
                type="button"
                className="btn btn-secondary"
                onClick={getGPS}
                disabled={locating}
                style={{ whiteSpace: 'nowrap' }}
              >
                {locating ? <Loader2 className="animate-pulse" size={16} /> : <Navigation size={16} />}
                {locating ? 'Locating...' : 'Get GPS'}
              </button>
            </div>
            {!location && <p className="text-muted mt-1" style={{ fontSize: '0.75rem', color: '#ef4444' }}>Please capture location to continue</p>}
          </div>

          <div className="form-group">
            <label className="form-label">Description (Optional)</label>
            <textarea
              className="form-input"
              rows={3}
              placeholder="e.g., Deep pothole in the middle lane, hard to see at night."
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
            />
          </div>

          <div className="divider" style={{ margin: '0.5rem 0' }} />

          <button
            type="submit"
            className="btn btn-primary btn-lg btn-full"
            disabled={submitting || !location}
          >
            {submitting ? (
              <><Loader2 className="animate-pulse" size={18} /> Analyzing Image & Submitting...</>
            ) : (
              'Submit Report'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
