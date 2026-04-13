import { useApp } from '../context/AppContext';
import { getStyles } from '../styles/theme';
import logo from '../assets/logo.png';

export const Logo = ({ size = 48 }) => (
  <img
    src={logo}
    alt="Amir El Caftane"
    width={size}
    height={size}
    style={{ objectFit: 'contain', display: 'block' }}
  />
);

export const Toast = () => {
  const { toast } = useApp();
  if (!toast) return null;

  const bg = toast.type === 'error' ? '#e74c3c' : toast.type === 'info' ? '#3498db' : '#D4AF37';

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 28,
        right: 28,
        zIndex: 9999,
        background: bg,
        color: toast.type === 'success' ? '#000' : '#fff',
        padding: '14px 24px',
        borderRadius: 18,
        fontWeight: 800,
        fontSize: 14,
        letterSpacing: '.02em',
        boxShadow: '0 16px 40px rgba(0,0,0,0.24)',
        animation: 'slideUp .3s ease',
        maxWidth: 320,
      }}
    >
      {toast.msg}
    </div>
  );
};

export const Spinner = ({ size = 36, color = '#D4AF37' }) => (
  <div style={{ display: 'flex', justifyContent: 'center', padding: 24 }}>
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        border: `3px solid ${color}30`,
        borderTopColor: color,
        animation: 'spin .8s linear infinite',
      }}
    />
  </div>
);

export const Btn = ({ children, onClick, disabled, variant = 'gold', fullWidth, size = 'md', style = {} }) => {
  const pad = size === 'sm' ? '8px 16px' : size === 'lg' ? '16px 36px' : '11px 22px';
  const fs = size === 'sm' ? 12 : size === 'lg' ? 16 : 14;
  const variants = {
    gold: { background: 'linear-gradient(135deg,#D4AF37,#A08020)', color: '#000', border: 'none' },
    outline: { background: 'transparent', color: '#D4AF37', border: '1.5px solid #D4AF37' },
    ghost: { background: 'transparent', color: '#888', border: '1.5px solid #444' },
    danger: { background: 'transparent', color: '#e74c3c', border: '1.5px solid #e74c3c' },
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        ...variants[variant],
        padding: pad,
        borderRadius: 999,
        fontSize: fs,
        letterSpacing: '.02em',
        fontWeight: 800,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        width: fullWidth ? '100%' : 'auto',
        boxShadow: variant === 'gold' && !disabled ? '0 14px 30px rgba(160,128,32,0.2)' : 'none',
        transition: 'all .2s',
        ...style,
      }}
    >
      {children}
    </button>
  );
};

export const Input = ({ label, error, dark, textarea, ...props }) => {
  const s = getStyles(dark);
  const base = {
    width: '100%',
    background: s.input,
    border: `1.5px solid ${error ? s.error : s.cardBorder}`,
    color: s.text,
    padding: '11px 14px',
    borderRadius: 14,
    fontSize: 14,
    outline: 'none',
    transition: 'border-color .2s',
  };

  return (
    <div style={{ marginBottom: 14 }}>
      {label && (
        <label
          style={{
            display: 'block',
            color: s.textMuted,
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: 1,
            marginBottom: 5,
            textTransform: 'uppercase',
          }}
        >
          {label}
        </label>
      )}
      {textarea ? (
        <textarea
          {...props}
          rows={3}
          style={{ ...base, resize: 'vertical', ...props.style }}
          onFocus={e => (e.target.style.borderColor = '#D4AF37')}
          onBlur={e => (e.target.style.borderColor = error ? s.error : s.cardBorder)}
        />
      ) : (
        <input
          {...props}
          style={{ ...base, ...props.style }}
          onFocus={e => (e.target.style.borderColor = '#D4AF37')}
          onBlur={e => (e.target.style.borderColor = error ? s.error : s.cardBorder)}
        />
      )}
      {error && <div style={{ color: s.error, fontSize: 12, marginTop: 3 }}>{error}</div>}
    </div>
  );
};

export const Stars = ({ n = 5 }) => (
  <span style={{ color: '#D4AF37', letterSpacing: 2 }}>{'★'.repeat(n)}{'☆'.repeat(5 - n)}</span>
);

export const StatusBadge = ({ status }) => {
  const map = {
    pending: { bg: '#f39c1220', color: '#f39c12', label: 'En attente' },
    confirmed: { bg: '#D4AF3720', color: '#D4AF37', label: 'Confirmee' },
    preparing: { bg: '#3498db20', color: '#3498db', label: 'En preparation' },
    shipped: { bg: '#9b59b620', color: '#9b59b6', label: 'Expediee' },
    out_for_delivery: { bg: '#e67e2220', color: '#e67e22', label: 'En livraison' },
    delivered: { bg: '#27ae6020', color: '#27ae60', label: 'Livree' },
    cancelled: { bg: '#e74c3c20', color: '#e74c3c', label: 'Annulee' },
  };
  const x = map[status] || { bg: '#88888820', color: '#888', label: status };
  return (
    <span
      style={{
        padding: '4px 12px',
        borderRadius: 20,
        fontSize: 12,
        fontWeight: 700,
        background: x.bg,
        color: x.color,
        whiteSpace: 'nowrap',
      }}
    >
      {x.label}
    </span>
  );
};
