import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { documentsAPI, srsAPI } from '../api/client';
import { Search, FileText, Trash2, Eye, FolderOpen, Sparkles, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

const TYPE_COLORS = {
  'Web Application': '#60a5fa',
  'Mobile App': '#4ade80',
  'Desktop App': '#fbbf24',
  'API Service': '#a855f7',
  'IoT System': '#f43f5e',
  'E-commerce': '#3b82f6',
  'Healthcare': '#f87171',
  'Education': '#fbbf24',
  'Finance': '#22d3ee',
};

export default function DocumentsPage() {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const res = await documentsAPI.getAll();
      setDocuments(res.data);
    } catch (err) {
      toast.error('Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      await srsAPI.delete(id);
      setDocuments((prev) => prev.filter((d) => d.id !== id));
      toast.success('Document deleted');
    } catch (err) {
      toast.error('Failed to delete');
    } finally {
      setDeleting(null);
    }
  };

  const filtered = documents.filter((d) =>
    d.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div style={{ paddingTop: '84px', minHeight: '100vh' }}>
        <LoadingSpinner text="Loading documents..." />
      </div>
    );
  }

  return (
    <div style={{
      paddingTop: '84px',
      paddingBottom: '40px',
      paddingLeft: '32px',
      paddingRight: '32px',
      minHeight: '100vh',
      maxWidth: '1200px',
      margin: '0 auto',
    }}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        style={{ marginBottom: '28px' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '6px', letterSpacing: '-0.5px' }}>
              My Documents
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
              {documents.length} document{documents.length !== 1 ? 's' : ''} generated
            </p>
          </div>
          <div style={{ position: 'relative', minWidth: '280px' }}>
            <Search size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              id="search-documents"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search documents..."
              style={{
                width: '100%',
                padding: '10px 14px 10px 42px',
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: '10px',
                color: 'var(--text-primary)',
                fontSize: '14px',
                fontFamily: 'inherit',
                outline: 'none',
              }}
            />
          </div>
        </div>
      </motion.div>

      {/* Document Grid */}
      {filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '80px 40px',
            textAlign: 'center',
          }}
        >
          <FolderOpen size={56} style={{ color: 'var(--text-muted)', marginBottom: '20px' }} />
          <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>
            {searchQuery ? 'No matching documents' : 'No documents yet'}
          </h3>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '20px' }}>
            {searchQuery ? 'Try a different search query' : 'Generate your first SRS to get started!'}
          </p>
          {!searchQuery && (
            <button
              onClick={() => navigate('/generator')}
              style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                padding: '12px 24px',
                background: 'var(--gradient-primary)',
                border: 'none',
                borderRadius: '10px',
                color: 'white',
                fontSize: '14px',
                fontWeight: 600,
                fontFamily: 'inherit',
                cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(124,106,247,0.3)',
              }}
            >
              <Sparkles size={16} />
              Generate SRS
            </button>
          )}
        </motion.div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
          gap: '20px',
        }}>
          {filtered.map((doc, index) => {
            const typeColor = TYPE_COLORS[doc.project_type] || '#60a5fa';
            return (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: '14px',
                  padding: '22px',
                  transition: 'all 0.2s ease',
                  cursor: 'pointer',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = 'var(--border-hover)';
                  e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'var(--border)';
                  e.currentTarget.style.boxShadow = 'none';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
                onClick={() => navigate(`/download/${doc.id}`)}
              >
                {/* Title + Type */}
                <div style={{ marginBottom: '14px' }}>
                  <h3 style={{
                    fontSize: '16px',
                    fontWeight: 600,
                    marginBottom: '8px',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}>
                    {doc.title}
                  </h3>
                  <span style={{
                    padding: '3px 10px',
                    borderRadius: '6px',
                    background: `${typeColor}18`,
                    color: typeColor,
                    fontSize: '11px',
                    fontWeight: 600,
                  }}>
                    {doc.project_type}
                  </span>
                </div>

                {/* Quality Score Bar */}
                <div style={{ marginBottom: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Quality Score</span>
                    <span style={{
                      fontSize: '12px',
                      fontWeight: 600,
                      color: doc.quality_score >= 80 ? 'var(--success)' : doc.quality_score >= 60 ? 'var(--warning)' : 'var(--danger)',
                    }}>{doc.quality_score}%</span>
                  </div>
                  <div style={{
                    width: '100%',
                    height: '4px',
                    background: 'var(--border)',
                    borderRadius: '2px',
                    overflow: 'hidden',
                  }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${doc.quality_score}%` }}
                      transition={{ duration: 0.8, delay: index * 0.05 }}
                      style={{
                        height: '100%',
                        borderRadius: '2px',
                        background: doc.quality_score >= 80 ? 'var(--success)' : doc.quality_score >= 60 ? 'var(--warning)' : 'var(--danger)',
                      }}
                    />
                  </div>
                </div>

                {/* Date + Actions */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '12px' }}>
                    <Calendar size={12} />
                    {new Date(doc.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      onClick={(e) => { e.stopPropagation(); navigate(`/download/${doc.id}`); }}
                      style={{
                        padding: '6px 8px',
                        background: 'var(--accent-subtle)',
                        border: 'none',
                        borderRadius: '6px',
                        color: 'var(--accent)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                      }}
                      title="View"
                    >
                      <Eye size={14} />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(doc.id, doc.title); }}
                      disabled={deleting === doc.id}
                      style={{
                        padding: '6px 8px',
                        background: 'var(--danger-bg)',
                        border: 'none',
                        borderRadius: '6px',
                        color: 'var(--danger)',
                        cursor: deleting === doc.id ? 'not-allowed' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        opacity: deleting === doc.id ? 0.5 : 1,
                      }}
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
