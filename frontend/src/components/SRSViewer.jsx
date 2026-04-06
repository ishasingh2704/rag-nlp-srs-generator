import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileDown, FileText, CheckCircle, AlertTriangle, Shield, Layers, List, Settings } from 'lucide-react';
import { exportAPI } from '../api/client';
import toast from 'react-hot-toast';

const TABS = [
  { key: 'overview', label: 'Overview', icon: Layers },
  { key: 'introduction', label: 'Introduction', icon: FileText },
  { key: 'functional', label: 'Functional Req.', icon: List },
  { key: 'nonfunctional', label: 'Non-Functional', icon: Shield },
  { key: 'constraints', label: 'Constraints', icon: Settings },
];

const TYPE_COLORS = {
  'Web Application': { bg: 'rgba(96,165,250,0.12)', color: '#60a5fa' },
  'Mobile App': { bg: 'rgba(74,222,128,0.12)', color: '#4ade80' },
  'Desktop App': { bg: 'rgba(251,191,36,0.12)', color: '#fbbf24' },
  'API Service': { bg: 'rgba(168,85,247,0.12)', color: '#a855f7' },
  'IoT System': { bg: 'rgba(244,63,94,0.12)', color: '#f43f5e' },
  'E-commerce': { bg: 'rgba(59,130,246,0.12)', color: '#3b82f6' },
  'Healthcare': { bg: 'rgba(248,113,113,0.12)', color: '#f87171' },
  'Education': { bg: 'rgba(251,191,36,0.12)', color: '#fbbf24' },
  'Finance': { bg: 'rgba(34,211,238,0.12)', color: '#22d3ee' },
};

const PRIORITY_COLORS = {
  'High': { bg: 'rgba(248,113,113,0.15)', color: '#f87171' },
  'Medium': { bg: 'rgba(251,191,36,0.15)', color: '#fbbf24' },
  'Low': { bg: 'rgba(74,222,128,0.15)', color: '#4ade80' },
};

function QualityRing({ score, size = 80 }) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedScore(score), 300);
    return () => clearTimeout(timer);
  }, [score]);

  const scoreColor = score >= 80 ? '#4ade80' : score >= 60 ? '#fbbf24' : '#f87171';

  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={radius} stroke="var(--border)" strokeWidth="4" fill="none" />
        <circle
          cx={size/2} cy={size/2} r={radius}
          stroke={scoreColor}
          strokeWidth="4"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s ease-out' }}
        />
      </svg>
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
      }}>
        <span style={{ fontSize: size * 0.28, fontWeight: 700, color: scoreColor }}>{animatedScore}</span>
        <span style={{ fontSize: size * 0.12, color: 'var(--text-muted)' }}>Quality</span>
      </div>
    </div>
  );
}

export default function SRSViewer({ srsData, srsId }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [downloading, setDownloading] = useState(null);

  const content = srsData?.content || srsData?.generated_content || {};
  const qualityScore = srsData?.quality_score || 0;
  const projectType = content?.project_type || srsData?.project_type || 'Web Application';
  const typeStyle = TYPE_COLORS[projectType] || TYPE_COLORS['Web Application'];

  const handleDownload = async (format) => {
    if (!srsId) {
      toast.error('Document ID not found');
      return;
    }
    setDownloading(format);
    try {
      const res = format === 'docx'
        ? await exportAPI.downloadDocx(srsId)
        : await exportAPI.downloadPdf(srsId);
      const url = URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `SRS_${content.title || 'document'}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Downloaded as ${format.toUpperCase()}`);
    } catch (err) {
      toast.error(`Download failed: ${err.message}`);
    } finally {
      setDownloading(null);
    }
  };

  const tableStyle = {
    width: '100%',
    borderCollapse: 'separate',
    borderSpacing: '0',
    fontSize: '13px',
  };
  const thStyle = {
    padding: '10px 12px',
    textAlign: 'left',
    background: 'rgba(124,106,247,0.08)',
    color: 'var(--accent)',
    fontWeight: 600,
    fontSize: '11px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    borderBottom: '1px solid var(--border)',
  };
  const tdStyle = {
    padding: '10px 12px',
    borderBottom: '1px solid var(--border)',
    color: 'var(--text-primary)',
    verticalAlign: 'top',
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {content.introduction?.purpose && (
              <div style={{ padding: '16px', background: 'var(--bg-primary)', borderRadius: '10px', border: '1px solid var(--border)' }}>
                <h4 style={{ fontSize: '13px', color: 'var(--accent)', marginBottom: '8px', fontWeight: 600 }}>Purpose</h4>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.7' }}>{content.introduction.purpose}</p>
              </div>
            )}
            {content.introduction?.scope && (
              <div style={{ padding: '16px', background: 'var(--bg-primary)', borderRadius: '10px', border: '1px solid var(--border)' }}>
                <h4 style={{ fontSize: '13px', color: 'var(--accent)', marginBottom: '8px', fontWeight: 600 }}>Scope</h4>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.7' }}>{content.introduction.scope}</p>
              </div>
            )}
            {content.overall_description?.product_functions && (
              <div style={{ padding: '16px', background: 'var(--bg-primary)', borderRadius: '10px', border: '1px solid var(--border)' }}>
                <h4 style={{ fontSize: '13px', color: 'var(--accent)', marginBottom: '8px', fontWeight: 600 }}>Key Functions</h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {content.overall_description.product_functions.map((f, i) => (
                    <span key={i} style={{
                      padding: '4px 10px', borderRadius: '6px',
                      background: 'var(--accent-subtle)', color: 'var(--text-secondary)',
                      fontSize: '12px',
                    }}>{f}</span>
                  ))}
                </div>
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div style={{ padding: '16px', background: 'var(--bg-primary)', borderRadius: '10px', border: '1px solid var(--border)', textAlign: 'center' }}>
                <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--accent)' }}>
                  {content.functional_requirements?.length || 0}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Functional Req.</div>
              </div>
              <div style={{ padding: '16px', background: 'var(--bg-primary)', borderRadius: '10px', border: '1px solid var(--border)', textAlign: 'center' }}>
                <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--info)' }}>
                  {content.non_functional_requirements?.length || 0}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Non-Functional Req.</div>
              </div>
            </div>
          </div>
        );

      case 'introduction':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {content.introduction?.purpose && (
              <div><h4 style={{ color: 'var(--accent)', marginBottom: '8px', fontSize: '14px' }}>Purpose</h4>
              <p style={{ color: 'var(--text-secondary)', lineHeight: '1.7', fontSize: '14px' }}>{content.introduction.purpose}</p></div>
            )}
            {content.introduction?.scope && (
              <div><h4 style={{ color: 'var(--accent)', marginBottom: '8px', fontSize: '14px' }}>Scope</h4>
              <p style={{ color: 'var(--text-secondary)', lineHeight: '1.7', fontSize: '14px' }}>{content.introduction.scope}</p></div>
            )}
            {content.introduction?.definitions?.length > 0 && (
              <div>
                <h4 style={{ color: 'var(--accent)', marginBottom: '8px', fontSize: '14px' }}>Definitions</h4>
                <table style={tableStyle}>
                  <thead><tr><th style={thStyle}>Term</th><th style={thStyle}>Definition</th></tr></thead>
                  <tbody>
                    {content.introduction.definitions.map((d, i) => (
                      <tr key={i}><td style={tdStyle}>{d.term}</td><td style={tdStyle}>{d.definition}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {content.introduction?.references?.length > 0 && (
              <div>
                <h4 style={{ color: 'var(--accent)', marginBottom: '8px', fontSize: '14px' }}>References</h4>
                <ul style={{ paddingLeft: '20px', color: 'var(--text-secondary)', fontSize: '14px' }}>
                  {content.introduction.references.map((r, i) => <li key={i} style={{ marginBottom: '4px' }}>{r}</li>)}
                </ul>
              </div>
            )}
            {content.overall_description?.product_perspective && (
              <div><h4 style={{ color: 'var(--accent)', marginBottom: '8px', fontSize: '14px' }}>Product Perspective</h4>
              <p style={{ color: 'var(--text-secondary)', lineHeight: '1.7', fontSize: '14px' }}>{content.overall_description.product_perspective}</p></div>
            )}
            {content.overall_description?.user_characteristics?.length > 0 && (
              <div>
                <h4 style={{ color: 'var(--accent)', marginBottom: '8px', fontSize: '14px' }}>User Characteristics</h4>
                {content.overall_description.user_characteristics.map((u, i) => (
                  <div key={i} style={{ padding: '10px', background: 'var(--bg-primary)', borderRadius: '8px', marginBottom: '8px', border: '1px solid var(--border)' }}>
                    <strong style={{ color: 'var(--text-primary)' }}>{u.role}</strong>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '4px' }}>{u.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'functional':
        return (
          <div style={{ overflowX: 'auto' }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>ID</th>
                  <th style={thStyle}>Name</th>
                  <th style={{ ...thStyle, minWidth: '200px' }}>Description</th>
                  <th style={thStyle}>Priority</th>
                  <th style={thStyle}>User Type</th>
                </tr>
              </thead>
              <tbody>
                {(content.functional_requirements || []).map((fr, i) => {
                  const pColor = PRIORITY_COLORS[fr.priority] || PRIORITY_COLORS['Medium'];
                  return (
                    <tr key={i} style={{ background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}>
                      <td style={{ ...tdStyle, fontFamily: 'JetBrains Mono, monospace', color: 'var(--accent)', fontWeight: 600, fontSize: '12px' }}>{fr.id}</td>
                      <td style={{ ...tdStyle, fontWeight: 500 }}>{fr.name}</td>
                      <td style={{ ...tdStyle, color: 'var(--text-secondary)', fontSize: '13px', lineHeight: '1.6' }}>{fr.description}</td>
                      <td style={tdStyle}>
                        <span style={{
                          padding: '3px 10px', borderRadius: '6px',
                          background: pColor.bg, color: pColor.color,
                          fontSize: '11px', fontWeight: 600,
                        }}>{fr.priority}</span>
                      </td>
                      <td style={{ ...tdStyle, color: 'var(--text-secondary)', fontSize: '13px' }}>{fr.user_type}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        );

      case 'nonfunctional':
        return (
          <div style={{ overflowX: 'auto' }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>ID</th>
                  <th style={thStyle}>Name</th>
                  <th style={{ ...thStyle, minWidth: '180px' }}>Description</th>
                  <th style={thStyle}>Priority</th>
                  <th style={thStyle}>Constraint</th>
                </tr>
              </thead>
              <tbody>
                {(content.non_functional_requirements || []).map((nfr, i) => {
                  const pColor = PRIORITY_COLORS[nfr.priority] || PRIORITY_COLORS['Medium'];
                  return (
                    <tr key={i} style={{ background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}>
                      <td style={{ ...tdStyle, fontFamily: 'JetBrains Mono, monospace', color: 'var(--info)', fontWeight: 600, fontSize: '12px' }}>{nfr.id}</td>
                      <td style={{ ...tdStyle, fontWeight: 500 }}>{nfr.name}</td>
                      <td style={{ ...tdStyle, color: 'var(--text-secondary)', fontSize: '13px', lineHeight: '1.6' }}>{nfr.description}</td>
                      <td style={tdStyle}>
                        <span style={{
                          padding: '3px 10px', borderRadius: '6px',
                          background: pColor.bg, color: pColor.color,
                          fontSize: '11px', fontWeight: 600,
                        }}>{nfr.priority}</span>
                      </td>
                      <td style={{ ...tdStyle, color: 'var(--text-secondary)', fontSize: '13px' }}>{nfr.constraint}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        );

      case 'constraints':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {content.overall_description?.constraints?.length > 0 && (
              <div>
                <h4 style={{ color: 'var(--accent)', marginBottom: '10px', fontSize: '14px' }}>Constraints</h4>
                {content.overall_description.constraints.map((c, i) => (
                  <div key={i} style={{
                    padding: '10px 14px', background: 'var(--bg-primary)',
                    borderRadius: '8px', border: '1px solid var(--border)',
                    marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)',
                    display: 'flex', alignItems: 'flex-start', gap: '10px',
                  }}>
                    <AlertTriangle size={14} style={{ color: 'var(--warning)', marginTop: '2px', flexShrink: 0 }} />
                    {c}
                  </div>
                ))}
              </div>
            )}
            {content.overall_description?.assumptions?.length > 0 && (
              <div>
                <h4 style={{ color: 'var(--accent)', marginBottom: '10px', fontSize: '14px' }}>Assumptions</h4>
                {content.overall_description.assumptions.map((a, i) => (
                  <div key={i} style={{
                    padding: '10px 14px', background: 'var(--bg-primary)',
                    borderRadius: '8px', border: '1px solid var(--border)',
                    marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)',
                    display: 'flex', alignItems: 'flex-start', gap: '10px',
                  }}>
                    <CheckCircle size={14} style={{ color: 'var(--success)', marginTop: '2px', flexShrink: 0 }} />
                    {a}
                  </div>
                ))}
              </div>
            )}
            {content.external_interfaces && (
              <div>
                <h4 style={{ color: 'var(--accent)', marginBottom: '10px', fontSize: '14px' }}>External Interfaces</h4>
                {Object.entries(content.external_interfaces).map(([key, val]) => val && (
                  <div key={key} style={{
                    padding: '12px 14px', background: 'var(--bg-primary)',
                    borderRadius: '8px', border: '1px solid var(--border)',
                    marginBottom: '8px',
                  }}>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'capitalize' }}>
                      {key.replace(/_/g, ' ')}
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>{val}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '16px',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div style={{
        padding: '20px 24px',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px',
      }}>
        <div style={{ flex: 1, minWidth: '200px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '6px' }}>
            {content.title || 'SRS Document'}
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{
              padding: '3px 10px', borderRadius: '6px',
              background: typeStyle.bg, color: typeStyle.color,
              fontSize: '11px', fontWeight: 600,
            }}>{projectType}</span>
            <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>
              v{content.version || '1.0'} • {content.date || 'N/A'}
            </span>
          </div>
        </div>
        <QualityRing score={qualityScore} size={72} />
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        borderBottom: '1px solid var(--border)',
        overflowX: 'auto',
        padding: '0 12px',
      }}>
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            style={{
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
              fontWeight: 500,
              fontFamily: 'inherit',
              color: activeTab === key ? 'var(--accent)' : 'var(--text-muted)',
              background: 'none',
              border: 'none',
              borderBottom: activeTab === key ? '2px solid var(--accent)' : '2px solid transparent',
              cursor: 'pointer',
              transition: 'all 0.2s',
              whiteSpace: 'nowrap',
            }}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div style={{ padding: '20px 24px', maxHeight: '500px', overflowY: 'auto' }}>
        {renderTabContent()}
      </div>

      {/* Download Actions */}
      <div style={{
        padding: '16px 24px',
        borderTop: '1px solid var(--border)',
        display: 'flex',
        gap: '12px',
        justifyContent: 'flex-end',
      }}>
        <button
          id="download-docx-btn"
          onClick={() => handleDownload('docx')}
          disabled={!!downloading}
          style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            padding: '10px 20px',
            background: 'var(--bg-primary)',
            border: '1px solid var(--border)',
            borderRadius: '10px',
            color: 'var(--text-primary)',
            fontSize: '13px',
            fontWeight: 500,
            fontFamily: 'inherit',
            cursor: downloading ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s',
          }}
        >
          <FileDown size={16} />
          {downloading === 'docx' ? 'Downloading...' : 'Download DOCX'}
        </button>
        <button
          id="download-pdf-btn"
          onClick={() => handleDownload('pdf')}
          disabled={!!downloading}
          style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            padding: '10px 20px',
            background: 'var(--gradient-primary)',
            border: 'none',
            borderRadius: '10px',
            color: 'white',
            fontSize: '13px',
            fontWeight: 500,
            fontFamily: 'inherit',
            cursor: downloading ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s',
            boxShadow: '0 2px 10px rgba(124,106,247,0.2)',
          }}
        >
          <FileDown size={16} />
          {downloading === 'pdf' ? 'Downloading...' : 'Download PDF'}
        </button>
      </div>
    </motion.div>
  );
}
