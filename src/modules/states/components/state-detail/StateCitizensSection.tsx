import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { IState } from '../../types/states.types';

interface StateCitizensSectionProps {
  citizens?: IState['citizens'];
  leaderUsername?: string | null;
  currentUsername: string | null;
}

export const StateCitizensSection: FC<StateCitizensSectionProps> = ({
  citizens,
  leaderUsername,
  currentUsername,
}) => {
  const { t } = useTranslation('states');

  return (
    <>
      <div className="state-detail-page__section-title">
        <span>
          {t('state-detail.citizensTitle')} ({citizens?.length || 0})
        </span>
      </div>

      <div className="state-detail-page__citizens-grid">
        {citizens && citizens.length > 0 ? (
          citizens.map((citizen) => {
            const isLeader =
              leaderUsername &&
              citizen.username.toLowerCase() === leaderUsername.toLowerCase();
            const isMe =
              currentUsername &&
              citizen.username.toLowerCase() === currentUsername.toLowerCase();

            return (
              <div
                key={citizen.id}
                className={`state-citizen-card ${
                  isMe ? 'state-citizen-card--me' : ''
                }`}
              >
                <img
                  src={`https://minotar.net/helm/${citizen.username}/48.png`}
                  alt={citizen.username}
                  className="state-citizen-card__avatar"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'https://minotar.net/helm/MHF_Steve/48.png';
                  }}
                />
                <div className="state-citizen-card__info">
                  <div className="state-citizen-card__name">
                    {citizen.username}{' '}
                    {isMe && <span className="tag-me">{t('state-detail.citizensCard.me')}</span>}
                  </div>
                  <div
                    className={`state-citizen-card__role ${
                      isLeader ? 'state-citizen-card__role--leader' : ''
                    }`}
                  >
                    {isLeader
                      ? t('state-detail.citizensCard.leader')
                      : t('state-detail.citizensCard.citizen')}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="state-detail-page__empty-card">
            <div className="empty-icon">👥</div>
            <div className="empty-text">
              <strong>{t('state-detail.citizensEmpty.title')}</strong>
              <span>{t('state-detail.citizensEmpty.desc')}</span>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
