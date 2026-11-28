import React from 'react';
import { useTranslation } from 'react-i18next';

interface PortfolioValueBadgeProps {
  valuesByCurrency: Record<string, number>;
}

export const PortfolioValueBadge: React.FC<PortfolioValueBadgeProps> = ({
  valuesByCurrency,
}) => {
  const { t } = useTranslation('economy');
  const entries = Object.entries(valuesByCurrency);

  return (
    <div
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-card)',
        borderRadius: '16px',
        padding: '12px 18px',
        textAlign: 'right',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      <div
        className="value-label"
        style={{
          color: 'var(--text-secondary)',
          fontSize: '13px',
          fontWeight: 500,
          marginBottom: '4px',
        }}
      >
        {t('exchange.portfolioValue')}
      </div>
      <div
        style={{
          fontSize: '20px',
          fontWeight: 800,
          color: 'var(--text-headings)',
          fontFamily: 'monospace',
        }}
      >
        {entries.length > 0 ? (
          entries.map(([curr, val]) => (
            <div key={curr}>
              {val.toLocaleString('ru-RU')} {curr}
            </div>
          ))
        ) : (
          <div>0 {t('exchange.unit')}</div>
        )}
      </div>
    </div>
  );
};
