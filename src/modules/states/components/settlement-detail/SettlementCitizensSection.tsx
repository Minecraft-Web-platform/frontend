import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import type { IStateCitizen } from '../../types/states.types';

interface SettlementCitizensSectionProps {
  citizens?: IStateCitizen[];
  mayorUsername?: string | null;
  currentUsername: string | null;
}

export const SettlementCitizensSection: FC<SettlementCitizensSectionProps> = ({
  citizens,
  mayorUsername,
  currentUsername,
}) => {
  const { t } = useTranslation('states');

  return (
    <div className="settlement-detail-page__section">
      <h2 className="settlement-detail-page__section-title">
        {t('settlementDetail.citizens.title', { count: citizens?.length || 0 })}
      </h2>
      <div className="settlement-detail-page__citizens-grid">
        {citizens && citizens.length > 0 ? (
          citizens.map((citizen) => {
            const isThisMayor =
              Boolean(mayorUsername) &&
              citizen.username.toLowerCase() === mayorUsername!.toLowerCase();
            const isMe =
              Boolean(currentUsername) &&
              citizen.username.toLowerCase() === currentUsername!.toLowerCase();

            return (
              <div
                key={citizen.id}
                className={`settlement-detail-page__citizen-card ${
                  isMe ? 'settlement-detail-page__citizen-card--me' : ''
                }`}
              >
                <img
                  src={`https://minotar.net/helm/${citizen.username}/48.png`}
                  alt={citizen.username}
                  className="settlement-detail-page__citizen-card-avatar"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'https://minotar.net/helm/MHF_Steve/48.png';
                  }}
                />
                <div className="settlement-detail-page__citizen-card-info">
                  <div className="settlement-detail-page__citizen-card-name">
                    {citizen.username}{' '}
                    {isMe && (
                      <span className="citizen-tag-me">
                        {t('settlementDetail.citizens.me')}
                      </span>
                    )}
                  </div>
                  <div
                    className={`settlement-detail-page__citizen-card-role ${
                      isThisMayor
                        ? 'settlement-detail-page__citizen-card-role--mayor'
                        : ''
                    }`}
                  >
                    {isThisMayor
                      ? t('settlementDetail.citizens.mayorRole')
                      : t('settlementDetail.citizens.citizenRole')}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="settlement-detail-page__empty-card">
            <div className="empty-icon">🏙️</div>
            <div className="empty-text">
              <strong>{t('settlementDetail.citizens.emptyTitle')}</strong>
              <span>{t('settlementDetail.citizens.emptyDesc')}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
