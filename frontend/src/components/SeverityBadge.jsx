const SEVERITY_CONFIG = {
    Low: { cls: 'badge-low', dot: '#22c55e', label: 'Low' },
    Medium: { cls: 'badge-medium', dot: '#f59e0b', label: 'Medium' },
    High: { cls: 'badge-high', dot: '#ef4444', label: 'High' },
};

const STATUS_CONFIG = {
    pending: { cls: 'badge-pending', label: 'Pending' },
    'in-progress': { cls: 'badge-inprogress', label: 'In Progress' },
    resolved: { cls: 'badge-resolved', label: 'Resolved' },
};

export function SeverityBadge({ severity }) {
    const cfg = SEVERITY_CONFIG[severity] ?? SEVERITY_CONFIG.Low;
    return (
        <span className={`badge ${cfg.cls}`}>
            <span style={{
                width: 6, height: 6,
                borderRadius: '50%',
                background: cfg.dot,
                display: 'inline-block',
                flexShrink: 0,
            }} />
            {cfg.label}
        </span>
    );
}

export function StatusBadge({ status }) {
    const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending;
    return <span className={`badge ${cfg.cls}`}>{cfg.label}</span>;
}
