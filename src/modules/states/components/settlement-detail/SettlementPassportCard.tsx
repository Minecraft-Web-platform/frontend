import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import type { ISettlement } from '../../types/states.types';

interface SettlementPassportCardProps {
  settlement: ISettlement;
}

export const SettlementPassportCard: FC<SettlementPassportCardProps> = ({
  settlement,
}) => {
  const { t } = useTranslation('states');
  const isActive = (settlement.citizens?.length || 0) >= 1;

  return (
    <div className="settlement-detail-page__passport-card">
      <div className="passport-label">{t('settlementDetail.passport.title')}</div>
      {settlement.status === 'capital' && (
        <div className="passport-capital-badge">
          {t('settlementDetail.passport.capitalBadge')}
        </div>
      )}
      <div className="passport-status">
        {isActive ? (
          <span className="status-badge status-badge--active">
            {t('settlementDetail.passport.active')}
          </span>
        ) : (
          <span className="status-badge status-badge--inactive">
            {t('settlementDetail.passport.inactive')}
          </span>
        )}
      </div>
      <div className="passport-date">
        {t('settlementDetail.passport.founded')}{' '}
        {settlement.createdAt
          ? new Date(settlement.createdAt).toLocaleDateString('ru-RU')
          : t('settlementDetail.passport.unknownDate')}
      </div>
    </div>
  );
};
