import { MapPin, Clock, Wrench, CheckCircle2, Trash2 } from 'lucide-react';
import { SeverityBadge, StatusBadge } from './SeverityBadge';

const API_URL = import.meta.env.VITE_API_URL;

export default function PotholeCard({ pothole, onStatusChange, onDelete, showActions }) {
    const { _id, lat, lng, severity, status, address, description, confidence, createdAt, imagePath } = pothole;

    const statusOptions = [
        { value: 'pending', icon: Clock, label: 'Pending' },
        { value: 'in-progress', icon: Wrench, label: 'In Progress' },
        { value: 'resolved', icon: CheckCircle2, label: 'Resolved' },
    ];

    const formatDate = (d) =>
        new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

    const pct = confidence ? `${Math.round(confidence * 100)}%` : 'N/A';

    return (
        <div className="pothole-card card">
            {imagePath && (
                <div className="card-image">
                    <img
                        src={`${API_URL}${imagePath}`}
                        alt="Pothole"
                        onError={(e) => { e.target.style.display = 'none'; }}
                    />
                    <div className="severity-overlay">
                        <SeverityBadge severity={severity} />
                    </div>
                </div>
            )}

            <div className="card-body">
                <div className="flex items-center justify-between gap-2" style={{ flexWrap: 'wrap' }}>
                    <div className="flex gap-2 items-center" style={{ flexWrap: 'wrap' }}>
                        {!imagePath && <SeverityBadge severity={severity} />}
                        <StatusBadge status={status} />
                    </div>
                    <span className="text-muted" style={{ fontSize: '0.75rem' }}>{formatDate(createdAt)}</span>
                </div>

                <div className="card-location">
                    <MapPin size={13} color="var(--accent)" />
                    <span>{address}</span>
                </div>

                {description && (
                    <p className="card-desc">{description}</p>
                )}

                <div className="card-meta">
                    <span>AI Confidence: <strong>{pct}</strong></span>
                    <span>({lat?.toFixed(4)}, {lng?.toFixed(4)})</span>
                </div>

                {showActions && (
                    <div className="card-actions">
                        <select
                            className="form-select"
                            value={status}
                            onChange={(e) => onStatusChange?.(_id, e.target.value)}
                            style={{ flex: 1, fontSize: '0.8125rem' }}
                        >
                            {statusOptions.map((s) => (
                                <option key={s.value} value={s.value}>{s.label}</option>
                            ))}
                        </select>
                        <button
                            className="btn btn-danger btn-sm"
                            onClick={() => onDelete?.(_id)}
                            title="Delete report"
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
