/**
 * HelpOverlay
 *
 * First-visit welcome overlay; dismissal is persisted in localStorage.
 */
import React, { useEffect } from 'react';
import RudaLogo from '../../../assets/RUDA L&M.png';
import { TOUR_DATA } from '../data/tourData';

const hints = [
  {
    icon: (
      <svg width="34" height="34" viewBox="0 0 34 34" fill="none">
        <path d="M13 17V9.5a2 2 0 0 1 4 0V16v-3a2 2 0 0 1 4 0v3-2a2 2 0 0 1 4 0v3-1a2 2 0 0 1 4 0v6a8 8 0 0 1-8 8h-3a8 8 0 0 1-6-2.7l-4.1-4.6a2 2 0 0 1 3-2.7L13 25V17Z" transform="translate(-4 -2)" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M8 9.5a9 9 0 0 1 13-7.9M21 1v5h-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    text: 'Click and drag to look around',
  },
  {
    icon: (
      <svg width="40" height="34" viewBox="0 0 40 34" fill="none">
        <rect x="1" y="1" width="12" height="12" rx="3" stroke="currentColor" strokeWidth="1.5"/>
        <rect x="14" y="1" width="12" height="12" rx="3" stroke="currentColor" strokeWidth="1.5"/>
        <rect x="27" y="1" width="12" height="12" rx="3" stroke="currentColor" strokeWidth="1.5"/>
        <rect x="1" y="14" width="12" height="12" rx="3" stroke="currentColor" strokeWidth="1.5"/>
        <rect x="14" y="14" width="12" height="12" rx="3" stroke="currentColor" strokeWidth="1.5"/>
        <rect x="27" y="14" width="12" height="12" rx="3" stroke="currentColor" strokeWidth="1.5"/>
        <path d="m20 4-3 3h2v3h2V7h2l-3-3ZM4 20h6m-2-2 2 2-2 2m25-2h-6m2-2-2 2 2 2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    text: 'Use arrow keys to explore',
  },
];

export default function HelpOverlay({ visible, onDismiss }) {
  useEffect(() => {
    if (!visible) return;
    const handler = (e) => {
      if (e.key === 'Escape') {
        onDismiss?.();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [visible, onDismiss]);

  const dismiss = () => {
    onDismiss?.();
  };

  return (
    <div
      className={`vt-help${visible ? '' : ' vt-help--hidden'}`}
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to the RUDA virtual tour"
      aria-hidden={!visible}
    >
      <div className="vt-help__card">
        <button
          type="button"
          className="vt-help__close"
          onClick={dismiss}
          aria-label="Close welcome dialog"
        >
          ×
        </button>

        <img className="vt-help__logo" src={RudaLogo} alt="RUDA" />

        <div className="vt-help__welcome">
          <span>Welcome to</span>
          <h2 className="vt-help__title"><strong>360°</strong> Virtual Tour</h2>
        </div>
        <p className="vt-help__sub">
          Discover {TOUR_DATA.society.name} from every angle.
        </p>

        <div className="vt-help__hints">
          {hints.map((h) => (
            <div key={h.text} className="vt-help__hint">
              <span className="vt-help__hint-icon" aria-hidden="true">{h.icon}</span>
              <span className="vt-help__hint-text">{h.text}</span>
            </div>
          ))}
        </div>
        <p className="vt-help__note">
          Scroll or pinch to zoom · Select a marker to visit another location
        </p>

        <button
          className="vt-help__cta"
          onClick={dismiss}
          aria-label="Start exploring the virtual tour"
        >
          Start exploring
        </button>
      </div>
    </div>
  );
}
