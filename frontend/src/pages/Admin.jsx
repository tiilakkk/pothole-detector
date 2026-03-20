import { useState, useEffect, useMemo } from 'react';
import toast from 'react-hot-toast';
import { Filter, Search } from 'lucide-react';
import { getPotholes, getAnalytics, updateStatus, deleteReport } from '../services/api';
import AnalyticsPanel from '../components/AnalyticsPanel';
import PotholeCard from '../components/PotholeCard';

export default function Admin() {
  const [reports, setReports] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [filterSeverity, setFilterSeverity] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [search, setSearch] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const [pts, st] = await Promise.all([getPotholes(), getAnalytics()]);
      setReports(pts);
      setAnalytics(st);
    } catch (err) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateStatus(id, newStatus);
      toast.success('Status updated');
      // Optimistic UI update
      setReports((prev) => prev.map((r) => (r._id === id ? { ...r, status: newStatus } : r)));
      // Refresh analytics softly in background
      getAnalytics().then(setAnalytics).catch(() => {});
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this report?')) return;
    try {
      await deleteReport(id);
      toast.success('Report deleted');
      setReports((prev) => prev.filter((r) => r._id !== id));
      getAnalytics().then(setAnalytics).catch(() => {});
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  const filtered = useMemo(() => {
    return reports.filter((r) => {
      if (filterSeverity !== 'All' && r.severity !== filterSeverity) return false;
      if (filterStatus !== 'All' && r.status !== filterStatus) return false;
      if (search && !r.address?.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [reports, filterSeverity, filterStatus, search]);

  if (loading) {
    return (
      <div className="page-content" style={{ display: 'flex', justifyContent: 'center', paddingTop: '4rem' }}>
        <div className="loading-overlay flex-col items-center">
          <span className="spinner" />
          <span>Loading Dashboard Data...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="page-content animate-fade-in">
      <div className="mb-4">
        <h1 className="section-title">Admin Dashboard</h1>
        <p className="section-subtitle">City-wide overview and report management</p>
      </div>

      {/* Analytics Panel */}
      <section className="mb-4 animate-slide-up delay-75" style={{ marginBottom: '3rem' }}>
        <AnalyticsPanel analytics={analytics} />
      </section>
      
      <div className="divider" style={{ margin: '3rem 0' }} />

      {/* Reports List area */}
      <section className="animate-slide-up delay-150">
        <div className="flex justify-between items-center mb-4" style={{ flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 className="section-title" style={{ fontSize: '1.25rem' }}>Report Triage</h2>
            <p className="text-muted">Manage active submitted reports</p>
          </div>

          <div className="admin-filters flex items-center gap-3" style={{ flexWrap: 'wrap' }}>
            <div className="search-box">
              <Search size={16} />
              <input
                type="text"
                placeholder="Search address..."
                className="form-input"
                style={{ paddingLeft: '2.5rem', width: 200, height: 38 }}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter size={16} color="var(--text-muted)" />
              <select
                className="form-select" style={{ height: 38 }}
                value={filterSeverity}
                onChange={(e) => setFilterSeverity(e.target.value)}
              >
                <option value="All">All Severity</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
              <select
                className="form-select" style={{ height: 38 }}
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <Filter size={48} />
            <h3>No reports match filters</h3>
            <button className="btn btn-secondary mt-2" onClick={() => { setFilterSeverity('All'); setFilterStatus('All'); setSearch(''); }}>
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="reports-grid">
            {filtered.map((p) => (
              <PotholeCard
                key={p._id}
                pothole={p}
                showActions={true}
                onStatusChange={handleStatusChange}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
