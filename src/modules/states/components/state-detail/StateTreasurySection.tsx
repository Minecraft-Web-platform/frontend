import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { getMinecraftItemInfo } from '../../../economy/constants/minecraft-items';

export interface IStateTreasuryItem {
  id: string;
  minecraftItemId: string;
  quantity: number;
}

interface StateTreasurySectionProps {
  treasury: IStateTreasuryItem[];
  canPublishDecree: boolean;
  onDigitizeTreasury: () => void;
}

export const StateTreasurySection: FC<StateTreasurySectionProps> = ({
  treasury,
  canPublishDecree,
  onDigitizeTreasury,
}) => {
  const { t } = useTranslation('states');

  return (
    <>
      <div className="state-detail-page__section-title">
        <span>{t('state-detail.goldReserve.title')}</span>
        {canPublishDecree && (
          <button
            className="state-detail-page__btn"
            onClick={onDigitizeTreasury}
            style={{ marginLeft: 'auto', background: '#3b82f6', color: '#fff' }}
          >
            {t('state-detail.goldReserve.btn')}
          </button>
        )}
      </div>
      <div
        className="state-detail-page__treasury-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
          gap: '16px',
          marginBottom: '32px',
        }}
      >
        {treasury.length > 0 ? (
          treasury.map((item) => {
            const info = getMinecraftItemInfo(item.minecraftItemId);
            return (
              <div key={item.id} className="state-detail-page__treasury-item">
                <div className="treasury-icon">{info ? info.icon : '📦'}</div>
                <div className="treasury-info">
                  <div className="treasury-name">{info ? info.name : item.minecraftItemId}</div>
                  <div className="treasury-count">
                    {t('state-detail.goldReserve.count')}
                    <strong>
                      {item.quantity}
                      {t('state-detail.goldReserve.pcs')}
                    </strong>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="state-detail-page__empty-card" style={{ gridColumn: '1 / -1' }}>
            <div className="empty-icon">📦</div>
            <div className="empty-text">
              <strong>{t('state-detail.goldReserve.emptyTitle')}</strong>
              <span>{t('state-detail.goldReserve.emptyDesc')}</span>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
