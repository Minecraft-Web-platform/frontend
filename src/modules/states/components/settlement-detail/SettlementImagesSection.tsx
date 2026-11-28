import { FC } from 'react';
import { useTranslation } from 'react-i18next';

interface SettlementImagesSectionProps {
  images?: string[];
}

export const SettlementImagesSection: FC<SettlementImagesSectionProps> = ({
  images,
}) => {
  const { t } = useTranslation('states');

  return (
    <div className="settlement-detail-page__section">
      <div className="settlement-detail-page__section-header">
        <h2 className="settlement-detail-page__section-title">
          {t('settlementDetail.images.title')}
        </h2>
      </div>
      <div className="settlement-images-grid">
        {images && images.length > 0 ? (
          images.map((img, idx) => (
            <div key={idx} className="settlement-image-card">
              <img src={img} alt={`Settlement view ${idx + 1}`} />
            </div>
          ))
        ) : (
          <div className="settlement-detail-page__empty-card">
            <div className="empty-icon">📷</div>
            <div className="empty-text">
              <strong>{t('settlementDetail.images.emptyTitle')}</strong>
              <span>{t('settlementDetail.images.emptyDesc')}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
