import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { srsAPI } from '../api/client';
import SRSViewer from '../components/SRSViewer';
import { Sparkles, FileText, Loader2, Brain, Database, Cpu, CheckCircle2, Wand2 } from 'lucide-react';
import toast from 'react-hot-toast';

const GENERATION_STEPS = [
  { icon: Brain, text: 'Analyzing description with NLP...', color: '#a855f7' },
  { icon: Database, text: 'Retrieving similar examples via RAG...', color: '#3b82f6' },
  { icon: Cpu, text: 'Generating with Llama 3.1 70B...', color: '#f59e0b' },
  { icon: CheckCircle2, text: 'Finalizing SRS document...', color: '#4ade80' },
];

export default function GeneratorPage() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [srsData, setSrsData] = useState(null);
  const [srsId, setSrsId] = useState(null);

  useEffect(() => {
    let interval;
    if (loading) {
      setCurrentStep(0);
      interval = setInterval(() => {
        setCurrentStep((prev) => (prev < GENERATION_STEPS.length - 1 ? prev + 1 : prev));
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleGenerate = async () => {
    if (!title.trim()) {
      toast.error('Please enter a project title');
      return;
    }
    if (!description.trim() || description.length < 20) {
      toast.error('Please enter a description (at least 20 characters)');
      return;
    }

    setLoading(true);
    setSrsData(null);
    setSrsId(null);

    try {
      const res = await srsAPI.generate({ title, description });
      setSrsData(res.data);
      setSrsId(res.data.id);
      toast.success('SRS document generated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Generation failed. Check your API key.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      paddingTop: '84px',
      paddingBottom: '40px',
      paddingLeft: '32px',
      paddingRight: '32px',
      minHeight: '100vh',
      maxWidth: '1400px',
      margin: '0 auto',
    }}>
      <div style={{
        display: 'flex',
        gap: '28px',
        alignItems: 'flex-start',
      }}>
        {/* LEFT PANEL - Input */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          style={{ flex: 1, minWidth: 0 }}
        >
          {/* Header */}
          <div style={{ marginBottom: '28px' }}>
            <h1 style={{
              fontSize: '32px',
              fontWeight: 700,
              marginBottom: '8px',
              background: 'linear-gradient(135deg, #7c6af7 0%, #60a5fa 50%, #a855f7 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              letterSpacing: '-0.5px',
            }}>
              Generate SRS
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '14px' }}>
              Powered by AI with NLP preprocessing and RAG-enhanced context
            </p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {[
                { label: 'Llama 3.1 70B', icon: Cpu },
                { label: 'RAG Enhanced', icon: Database },
                { label: 'IEEE 830', icon: FileText },
              ].map(({ label, icon: Icon }) => (
                <span key={label} style={{
                  display: 'flex', alignItems: 'center', gap: '6px',
                  padding: '5px 12px',
                  background: 'var(--accent-subtle)',
                  border: '1px solid rgba(124,106,247,0.15)',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: 'var(--accent)',
                  fontWeight: 500,
                }}>
                  <Icon size={12} />
                  {label}
                </span>
              ))}
            </div>
          </div>

          {/* Form Card */}
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '16px',
            padding: '28px',
          }}>
            {/* Title Input */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{
                display: 'block', fontSize: '13px', fontWeight: 600,
                color: 'var(--text-secondary)', marginBottom: '8px',
              }}>
                Project Title
              </label>
              <input
                id="project-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Smart Campus Navigation System"
                style={{
                  width: '100%',
                  padding: '14px',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border)',
                  borderRadius: '10px',
                  color: 'var(--text-primary)',
                  fontSize: '15px',
                  fontFamily: 'inherit',
                  outline: 'none',
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                }}
                onFocus={e => { e.target.style.borderColor = 'var(--accent)'; e.target.style.boxShadow = '0 0 0 3px var(--accent-glow)'; }}
                onBlur={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none'; }}
              />
            </div>

            {/* Description Textarea */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{
                display: 'block', fontSize: '13px', fontWeight: 600,
                color: 'var(--text-secondary)', marginBottom: '8px',
              }}>
                Project Description
              </label>
              <textarea
                id="project-description"
                value={description}
                onChange={(e) => setDescription(e.target.value.slice(0, 1000))}
                placeholder="Describe your project in detail. Include features, target users, technologies, and constraints..."
                rows={8}
                style={{
                  width: '100%',
                  padding: '14px',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border)',
                  borderRadius: '10px',
                  color: 'var(--text-primary)',
                  fontSize: '14px',
                  fontFamily: 'inherit',
                  outline: 'none',
                  resize: 'vertical',
                  lineHeight: '1.6',
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                }}
                onFocus={e => { e.target.style.borderColor = 'var(--accent)'; e.target.style.boxShadow = '0 0 0 3px var(--accent-glow)'; }}
                onBlur={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none'; }}
              />
              <p style={{
                textAlign: 'right',
                fontSize: '12px',
                color: description.length > 900 ? 'var(--warning)' : 'var(--text-muted)',
                marginTop: '6px',
              }}>
                {description.length} / 1000 characters
              </p>
            </div>

            {/* Generate Button */}
            <button
              id="generate-btn"
              onClick={handleGenerate}
              disabled={loading}
              style={{
                width: '100%',
                padding: '16px',
                background: loading ? 'var(--bg-secondary)' : 'var(--gradient-primary)',
                border: loading ? '1px solid var(--border)' : 'none',
                borderRadius: '12px',
                color: 'white',
                fontSize: '16px',
                fontWeight: 600,
                fontFamily: 'inherit',
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                transition: 'all 0.2s',
                boxShadow: loading ? 'none' : '0 4px 20px rgba(124,106,247,0.3)',
              }}
            >
              {loading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <Wand2 size={20} />
              )}
              {loading ? 'Generating...' : 'Generate SRS'}
            </button>

            {/* Generation steps animation */}
            <AnimatePresence>
              {loading && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  style={{ marginTop: '20px', overflow: 'hidden' }}
                >
                  <div style={{
                    padding: '16px',
                    background: 'var(--bg-primary)',
                    borderRadius: '12px',
                    border: '1px solid var(--border)',
                  }}>
                    {GENERATION_STEPS.map((step, i) => {
                      const StepIcon = step.icon;
                      const isActive = i === currentStep;
                      const isDone = i < currentStep;
                      return (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0.4 }}
                          animate={{ opacity: isActive || isDone ? 1 : 0.3 }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '10px',
                            borderRadius: '8px',
                            background: isActive ? 'rgba(124,106,247,0.06)' : 'transparent',
                            marginBottom: i < GENERATION_STEPS.length - 1 ? '4px' : 0,
                          }}
                        >
                          {isDone ? (
                            <CheckCircle2 size={18} style={{ color: 'var(--success)' }} />
                          ) : isActive ? (
                            <Loader2 size={18} style={{ color: step.color, animation: 'spin 1s linear infinite' }} />
                          ) : (
                            <StepIcon size={18} style={{ color: 'var(--text-muted)' }} />
                          )}
                          <span style={{
                            fontSize: '13px',
                            color: isActive ? step.color : isDone ? 'var(--text-secondary)' : 'var(--text-muted)',
                            fontWeight: isActive ? 600 : 400,
                          }}>
                            {step.text}
                          </span>
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* RIGHT PANEL - Output */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          style={{ flex: 1.2, minWidth: 0 }}
        >
          {srsData ? (
            <SRSViewer srsData={srsData} srsId={srsId} />
          ) : (
            <div style={{
              background: 'var(--bg-card)',
              border: '2px dashed var(--border)',
              borderRadius: '16px',
              padding: '80px 40px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              minHeight: '500px',
            }}>
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              >
                <FileText size={56} style={{ color: 'var(--text-muted)', marginBottom: '20px' }} />
              </motion.div>
              <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>
                Your SRS will appear here
              </h3>
              <p style={{ fontSize: '14px', color: 'var(--text-muted)', maxWidth: '300px' }}>
                Enter a project title and description, then click Generate to create your AI-powered SRS document.
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
