/**
 * @module components/Header
 * Accessible Swiss editorial masthead with language switcher (EN / HI / KN) and privacy badge.
 */

import { UI_COPY } from '../config/labels.js';
import type { SupportedLanguage } from '../types/crisis.js';

interface HeaderProps {
  language: SupportedLanguage;
  onSelectLanguage: (language: SupportedLanguage) => void;
}

const LANGUAGE_OPTIONS: readonly { code: SupportedLanguage; label: string; nativeName: string }[] =
  [
    { code: 'en', label: 'EN', nativeName: 'English' },
    { code: 'hi', label: 'हिं', nativeName: 'हिन्दी' },
    { code: 'kn', label: 'ಕ', nativeName: 'ಕನ್ನಡ' },
  ];

export function Header({ language, onSelectLanguage }: HeaderProps) {
  const copy = UI_COPY[language];

  return (
    <header className="site-header no-print">
      <div className="container header-bar">
        <div className="brand-lockup">
          <span className="brand-mark">
            <span className="brand-dot" aria-hidden="true" />
            LIFEBridge AI
          </span>
          <span className="brand-tagline">{copy.brandSubtitle}</span>
        </div>

        <div className="header-controls">
          <span className="privacy-pill">{copy.privacyBadge}</span>
          <div className="lang-group" role="group" aria-label={copy.languageSelectorLabel}>
            {LANGUAGE_OPTIONS.map((option) => (
              <button
                key={option.code}
                type="button"
                className="lang-btn"
                lang={option.code}
                aria-label={option.nativeName}
                aria-pressed={language === option.code}
                onClick={() => {
                  onSelectLanguage(option.code);
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
