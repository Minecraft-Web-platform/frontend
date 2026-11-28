import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { ICurrency } from '../../../economy/types/economy.types';

interface StateCurrenciesSectionProps {
  currencies: ICurrency[];
  statePower: number;
  canPublishDecree: boolean;
  onNavigateToCurrencies: () => void;
  onOpenCreateCurrency: () => void;
}

export const StateCurrenciesSection: FC<StateCurrenciesSectionProps> = ({
  currencies,
  statePower,
  canPublishDecree,
  onNavigateToCurrencies,
  onOpenCreateCurrency,
}) => {
  const { t } = useTranslation('states');

  return (
    <>
      <div className="state-detail-page__section-title">
        <span>
          {t('state-detail.currenciesTitle')} ({currencies.length})
        </span>
        <button
          className="state-detail-page__btn"
          onClick={onNavigateToCurrencies}
        >
          {t('state-detail.allCurrenciesBtn')}
        </button>
      </div>

      <div className="state-detail-page__currencies-grid">
        {currencies.length > 0 ? (
          currencies.map((curr) => (
            <div key={curr.id} className="state-currency-card">
              <div>
                <div className="state-currency-card__header">
                  <span className="code">{curr.code}</span>
                  <span className="name">{curr.name}</span>
                </div>
                <div className="state-currency-card__meta">
                  <div>
                    <span>{t('state-detail.currencyCard.rate')}</span>
                    <strong>
                      {t('stateDetailMissed.exchangeRateInfo', {
                        code: curr.code,
                        rate: Number(curr.exchangeRate || 1).toFixed(4),
                      })}
                    </strong>
                  </div>
                  <div>
                    <span>{t('state-detail.currencyCard.issued')}</span>
                    <strong>
                      {Number(curr.totalIssued || 0).toLocaleString('ru-RU')} {curr.code}
                    </strong>
                  </div>
                  <div className="state-detail__currency-stat">
                    <span>{t('state-detail.currencyCard.power')}</span>
                    <strong>
                      {statePower}
                      {t('stateDetailMissed.powerUnit')}
                    </strong>
                  </div>
                </div>
              </div>
              <button
                className="state-currency-card__link-btn"
                onClick={onNavigateToCurrencies}
              >
                {t('state-detail.currencyCard.btn')}
              </button>
            </div>
          ))
        ) : (
          <div className="state-detail-page__empty-card">
            <div className="empty-icon">💰</div>
            <div className="empty-text">
              <strong>{t('state-detail.currenciesEmpty.title')}</strong>
              <span>{t('state-detail.currenciesEmpty.desc')}</span>
            </div>
            {canPublishDecree && (
              <button
                className="empty-btn"
                onClick={onOpenCreateCurrency}
              >
                {t('state-detail.currenciesEmpty.btn')}
              </button>
            )}
          </div>
        )}
      </div>
    </>
  );
};
