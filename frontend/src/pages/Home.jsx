import { Link } from 'react-router-dom';
import { Camera, Map, ShieldAlert, Cpu } from 'lucide-react';

export default function Home() {
  return (
    <div className="page-content">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content animate-slide-up">
          <div className="badge badge-pending" style={{ alignSelf: 'flex-start', marginBottom: '1rem' }}>
            Smart City Initiative
          </div>
          <h1 className="hero-title">
            AI-Powered <span className="gradient-text">Pothole Mapper</span>
          </h1>
          <p className="hero-subtitle">
            Help making our streets safer. Report road damage instantly — our AI will assess the severity and notify local authorities.
          </p>
          <div className="flex gap-4" style={{ marginTop: '1.5rem', flexWrap: 'wrap' }}>
            <Link to="/report" className="btn btn-primary btn-lg">
              <Camera size={18} /> Report a Pothole
            </Link>
            <Link to="/map" className="btn btn-secondary btn-lg">
              <Map size={18} /> View Live Map
            </Link>
          </div>
        </div>
        
        <div className="hero-visual animate-fade-in delay-100">
          {/* Animated abstract map/AI visual */}
          <div className="abstract-map">
            <div className="pulse-dot pos-1 animate-pulse" style={{ background: 'var(--severity-high)', boxShadow: '0 0 20px var(--severity-high)' }} />
            <div className="pulse-dot pos-2" style={{ background: 'var(--severity-medium)' }} />
            <div className="pulse-dot pos-3 animate-pulse" style={{ animationDelay: '1s', background: 'var(--severity-low)' }} />
          </div>
        </div>
      </section>

      <div className="divider" style={{ margin: '4rem 0' }} />

      {/* Features Grid */}
      <section>
        <div className="text-center mb-4">
          <h2 className="section-title">How it works</h2>
          <p className="section-subtitle">A seamless pipeline from reporting to resolution</p>
        </div>

        <div className="grid-3 mt-4">
          <div className="animate-slide-up delay-100">
            <FeatureCard 
              icon={<Camera size={28} color="var(--accent)" />}
              title="1. Snap & Upload"
              desc="Take a photo of road damage. We automatically capture your GPS coordinates for pinpoint accuracy."
            />
          </div>
          <div className="animate-slide-up delay-200">
            <FeatureCard 
              icon={<Cpu size={28} color="#a78bfa" />}
              title="2. AI Analysis"
              desc="Our computer vision model analyzes the image to determine the size and severity of the pothole."
            />
          </div>
          <div className="animate-slide-up delay-300">
            <FeatureCard 
              icon={<ShieldAlert size={28} color="#22c55e" />}
              title="3. Instant Action"
              desc="Reports land directly on the admin dashboard, clustered on a heatmap to help authorities prioritize repairs."
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, desc }) {
  return (
    <div className="card text-center flex-col items-center" style={{ padding: '2.5rem 1.5rem', gap: '1rem' }}>
      <div className="feature-icon-wrapper" style={{ 
        width: 64, height: 64, borderRadius: '16px', 
        background: 'var(--bg-secondary)', border: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: '0.5rem'
      }}>
        {icon}
      </div>
      <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{title}</h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', lineHeight: 1.6 }}>{desc}</p>
    </div>
  );
}
