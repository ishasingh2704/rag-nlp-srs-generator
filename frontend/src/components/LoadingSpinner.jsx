import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ size = 40, text = 'Loading...' }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '16px',
      padding: '60px 20px',
    }}>
      <Loader2
        size={size}
        style={{
          color: 'var(--accent)',
          animation: 'spin 1s linear infinite',
        }}
      />
      {text && (
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>{text}</p>
      )}
    </div>
  );
}
