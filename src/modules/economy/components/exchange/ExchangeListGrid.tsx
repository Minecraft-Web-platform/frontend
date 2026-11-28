import React from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../../shared/ui/button/button.component';
import type { IState } from '../../../states/types/states.types';
import type { ICompany } from '../../types/economy.types';

interface ExchangeListGridProps {
  statesList: IState[];
  companies: ICompany[];
  onSelectExchange: (stateId: string) => void;
}

export const ExchangeListGrid: React.FC<ExchangeListGridProps> = ({
  statesList,
  companies,
  onSelectExchange,
}) => {
  const { t } = useTranslation('economy');

  const statesWithExchanges = statesList.filter((state) =>
    companies.some((c) => c.isPublic && c.exchangeStateId === state.id)
  );

  return (
    <div className="economy-grid">
      {statesWithExchanges.map((state) => {
        const stateCompanies = companies.filter(
          (c) => c.isPublic && c.exchangeStateId === state.id
        );
        const needsMarquee = stateCompanies.length > 5;
        const displayItems = needsMarquee
          ? [...stateCompanies, ...stateCompanies]
          : stateCompanies;

        return (
          <div
            key={state.id}
            className="company-card"
            onClick={() => onSelectExchange(state.id)}
            style={{ cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.06)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            <div className="company-card__content">
              <div className="company-card__header">
                <div className="company-card__top-bar">
                  {state.flagUrl ? (
                    <img src={state.flagUrl} alt={state.name} className="logo-img" />
                  ) : (
                    <div className="logo-fallback">
                      {state.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <span className="company-card__badge company-card__badge--public">
                    {t('exchange.stockExchangeBadge')}
                  </span>
                </div>
                <div className="company-card__title-box">
                  <h3 className="company-title">
                    {t('exchange.exchangePrefix', { state: state.name })}
                  </h3>
                </div>
              </div>

              <div style={{ marginTop: '16px' }}>
                <div
                  className="stat-label"
                  style={{
                    marginBottom: '8px',
                    fontSize: '12px',
                    color: 'var(--text-secondary)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}
                >
                  {t('exchange.companiesOnExchange', { count: stateCompanies.length })}
                </div>
                <div className="marquee-container" style={{ paddingBottom: '8px' }}>
                  <div
                    className={`marquee-content ${
                      needsMarquee ? 'marquee-content--animate' : ''
                    }`}
                  >
                    {displayItems.map((c, i) => (
                      <div
                        key={`${c.id}-${i}`}
                        title={c.name}
                        style={{
                          width: '36px',
                          height: '36px',
                          flexShrink: 0,
                          borderRadius: '8px',
                          background: 'var(--bg-surface)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          overflow: 'hidden',
                          border: '1px solid var(--border-color)',
                        }}
                      >
                        {c.logoUrl ? (
                          <img
                            src={c.logoUrl}
                            alt={c.name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        ) : (
                          <span
                            style={{
                              fontSize: '12px',
                              fontWeight: 'bold',
                              color: 'var(--text-muted)',
                            }}
                          >
                            {c.name.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="company-card__actions">
              <Button type="button" callback={() => onSelectExchange(state.id)}>
                {t('exchange.enterTerminal')}
              </Button>
            </div>
          </div>
        );
      })}

      {statesWithExchanges.length === 0 && (
        <div className="economy-empty" style={{ gridColumn: '1 / -1' }}>
          {t('exchange.emptyExchange')}
        </div>
      )}
    </div>
  );
};
