import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { srsAPI, exportAPI } from '../api/client';
import { FileDown, Loader2 } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import SRSViewer from '../components/SRSViewer';
import toast from 'react-hot-toast';

export default function DownloadPage() {
  const { id } = useParams();
  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(null);

  useEffect(() => {
    const fetchDoc = async () => {
      try {
        const res = await srsAPI.getById(id);
        setDocument(res.data);
      } catch (err) {
        toast.error('Document not found');
      } finally {
        setLoading(false);
      }
    };
    fetchDoc();
  }, [id]);

  const handleDownload = async (format) => {
    setDownloading(format);
    try {
      const res = format === 'docx'
        ? await exportAPI.downloadDocx(id)
        : await exportAPI.downloadPdf(id);
      const url = URL.createObjectURL(new Blob([res.data]));
      const a = window.document.createElement('a');
      a.href = url;
      a.download = `SRS_${document.title || 'document'}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Downloaded as ${format.toUpperCase()}`);
    } catch (err) {
      toast.error('Download failed');
    } finally {
      setDownloading(null);
    }
  };

  if (loading) {
    return (
      <div style={{ paddingTop: '84px', minHeight: '100vh' }}>
        <LoadingSpinner text="Loading document..." />
      </div>
    );
  }

  if (!document) {
    return (
      <div style={{
        paddingTop: '84px', minHeight: '100vh',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <p style={{ color: 'var(--text-muted)', fontSize: '16px' }}>Document not found</p>
      </div>
    );
  }

  return (
    <div style={{
      paddingTop: '84px',
      paddingBottom: '40px',
      minHeight: '100vh',
    }}>
      {/* Sticky download bar */}
      <div style={{
        position: 'sticky',
        top: '64px',
        zIndex: 50,
        background: 'rgba(10,10,15,0.95)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border)',
        padding: '12px 32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div>
          <h2 style={{ fontSize: '16px', fontWeight: 600 }}>{document.title}</h2>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            Created {new Date(document.created_at).toLocaleDateString()}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            id="dl-page-docx"
            onClick={() => handleDownload('docx')}
            disabled={!!downloading}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '8px 18px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              color: 'var(--text-primary)',
              fontSize: '13px',
              fontWeight: 500,
              fontFamily: 'inherit',
              cursor: downloading ? 'not-allowed' : 'pointer',
            }}
          >
            {downloading === 'docx' ? <Loader2 size={14} className="animate-spin" /> : <FileDown size={14} />}
            DOCX
          </button>
          <button
            id="dl-page-pdf"
            onClick={() => handleDownload('pdf')}
            disabled={!!downloading}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '8px 18px',
              background: 'var(--gradient-primary)',
              border: 'none',
              borderRadius: '8px',
              color: 'white',
              fontSize: '13px',
              fontWeight: 500,
              fontFamily: 'inherit',
              cursor: downloading ? 'not-allowed' : 'pointer',
              boxShadow: '0 2px 10px rgba(124,106,247,0.2)',
            }}
          >
            {downloading === 'pdf' ? <Loader2 size={14} className="animate-spin" /> : <FileDown size={14} />}
            PDF
          </button>
        </div>
      </div>

      {/* Document viewer */}
      <div style={{ maxWidth: '900px', margin: '24px auto', padding: '0 32px' }}>
        <SRSViewer
          srsData={{
            content: document.generated_content,
            quality_score: document.quality_score,
            project_type: document.project_type,
          }}
          srsId={id}
        />
      </div>
    </div>
  );
}
