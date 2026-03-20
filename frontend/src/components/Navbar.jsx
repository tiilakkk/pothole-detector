import { Link, useLocation } from 'react-router-dom';
import { MapPin, AlertTriangle, LayoutDashboard, Map } from 'lucide-react';
import './Navbar.css';

const navItems = [
    { to: '/', label: 'Home', icon: MapPin },
    { to: '/report', label: 'Report', icon: AlertTriangle },
    { to: '/map', label: 'Live Map', icon: Map },
    { to: '/admin', label: 'Admin', icon: LayoutDashboard },
];

export default function Navbar() {
    const { pathname } = useLocation();

    return (
        <nav className="navbar">
            <div className="navbar-inner">
                <Link to="/" className="navbar-brand">
                    <div className="brand-icon">
                        <MapPin size={18} />
                    </div>
                    <span className="brand-text">
                        Pothole<span className="brand-accent">Mapper</span>
                    </span>
                </Link>

                <ul className="nav-links">
                    {navItems.map(({ to, label, icon: Icon }) => (
                        <li key={to}>
                            <Link
                                to={to}
                                className={`nav-link ${pathname === to ? 'active' : ''}`}
                            >
                                <Icon size={15} />
                                {label}
                            </Link>
                        </li>
                    ))}
                </ul>

                {/* Mobile hamburger (CSS-only) */}
                <div className="mobile-nav">
                    {navItems.map(({ to, label, icon: Icon }) => (
                        <Link
                            key={to}
                            to={to}
                            className={`mobile-nav-item ${pathname === to ? 'active' : ''}`}
                            title={label}
                        >
                            <Icon size={20} />
                            <span>{label}</span>
                        </Link>
                    ))}
                </div>
            </div>
        </nav>
    );
}
