import { AlertTriangle, CheckCircle2, Clock, Map, TrendingUp, Wrench } from 'lucide-react';

const SEVERITY_COLORS = {
    High: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)', icon: AlertTriangle },
    Medium: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', icon: AlertTriangle },
    Low: { color: '#22c55e', bg: 'rgba(34,197,94,0.1)', icon: CheckCircle2 },
};

const STATUS_COLORS = {
    pending: { color: '#8b5cf6', icon: Clock },
    'in-progress': { color: '#3b82f6', icon: Wrench },
    resolved: { color: '#22c55e', icon: CheckCircle2 },
};

export default function AnalyticsPanel({ analytics }) {
    if (!analytics) return null;

    const { total, recentWeek, bySeverity = [], byStatus = [], highRiskZones = [] } = analytics;

    const getBySeverity = (s) => bySeverity.find((x) => x._id === s)?.count ?? 0;
    const getByStatus = (s) => byStatus.find((x) => x._id === s)?.count ?? 0;

    return (
        <div className="analytics-panel">
            {/* Summary row */}
            <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
                <StatCard label="Total Reports" value={total} accent="var(--accent)" Icon={Map} />
                <StatCard label="This Week" value={recentWeek} accent="#a78bfa" Icon={TrendingUp} />
                <StatCard label="High Severity" value={getBySeverity('High')} accent="#ef4444" Icon={AlertTriangle} />
                <StatCard label="Resolved" value={getByStatus('resolved')} accent="#22c55e" Icon={CheckCircle2} />
            </div>

            <div className="analytics-row">
                {/* Severity breakdown */}
                <div className="card" style={{ flex: 1 }}>
                    <h3 className="analytics-section-title">Severity Breakdown</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', marginTop: '1rem' }}>
                        {['High', 'Medium', 'Low'].map((s) => {
                            const count = getBySeverity(s);
                            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                            const cfg = SEVERITY_COLORS[s];
                            return (
                                <div key={s} className="breakdown-row">
                                    <span style={{ fontSize: '0.875rem', color: cfg.color, fontWeight: 600, width: 60 }}>{s}</span>
                                    <div className="breakdown-bar-bg">
                                        <div
                                            className="breakdown-bar"
                                            style={{ width: `${pct}%`, background: cfg.color, opacity: 0.85 }}
                                        />
                                    </div>
                                    <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', width: 36, textAlign: 'right' }}>{count}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Status breakdown */}
                <div className="card" style={{ flex: 1 }}>
                    <h3 className="analytics-section-title">Status Overview</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', marginTop: '1rem' }}>
                        {['pending', 'in-progress', 'resolved'].map((s) => {
                            const count = getByStatus(s);
                            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                            const cfg = STATUS_COLORS[s];
                            const label = s === 'in-progress' ? 'In Progress' : s.charAt(0).toUpperCase() + s.slice(1);
                            return (
                                <div key={s} className="breakdown-row">
                                    <span style={{ fontSize: '0.875rem', color: cfg.color, fontWeight: 600, width: 90 }}>{label}</span>
                                    <div className="breakdown-bar-bg">
                                        <div
                                            className="breakdown-bar"
                                            style={{ width: `${pct}%`, background: cfg.color, opacity: 0.85 }}
                                        />
                                    </div>
                                    <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', width: 36, textAlign: 'right' }}>{count}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* High-risk zones */}
                {highRiskZones.length > 0 && (
                    <div className="card" style={{ flex: 1 }}>
                        <h3 className="analytics-section-title">High-Risk Zones</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem' }}>
                            {highRiskZones.map((z, i) => (
                                <div key={i} className="risk-zone-row">
                                    <div className="risk-rank">{i + 1}</div>
                                    <div>
                                        <div style={{ fontSize: '0.8125rem', color: 'var(--text-primary)', fontWeight: 500 }}>
                                            {z._id.lat.toFixed(3)}, {z._id.lng.toFixed(3)}
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                            {z.count} high-severity report{z.count !== 1 ? 's' : ''}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function StatCard({ label, value, accent, Icon }) {
    return (
        <div className="stat-card" style={{ borderTop: `2px solid ${accent}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <div className="stat-value" style={{ background: accent, WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        {value ?? 0}
                    </div>
                    <div className="stat-label">{label}</div>
                </div>
                <div style={{ color: accent, opacity: 0.7 }}>
                    <Icon size={22} />
                </div>
            </div>
        </div>
    );
}
