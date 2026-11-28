import { AxiosError } from 'axios';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../../../shared/hooks/use-toast.hook';
import { economyService } from '../../services/economy.service';

interface SellPropertyModalProps {
  propertyId: string;
  myUuid: string | null;
  onClose: () => void;
  onListed: () => void;
}

export const SellPropertyModal: React.FC<SellPropertyModalProps> = ({
  propertyId,
  myUuid,
  onClose,
  onListed,
}) => {
  const { t } = useTranslation('economy');
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [sellPrice, setSellPrice] = useState('');
  const [sellType, setSellType] = useState<'market' | 'direct'>('market');
  const [eligibleBuyers, setEligibleBuyers] = useState<{ uuid: string; username: string }[]>([]);
  const [forSaleToId, setForSaleToId] = useState('');

  useEffect(() => {
    economyService
      .getEligibleBuyers(propertyId)
      .then((buyers) => setEligibleBuyers(buyers.filter((b) => b.uuid !== myUuid)))
      .catch(console.error);
  }, [propertyId, myUuid]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const price = parseFloat(sellPrice);
    if (isNaN(price) || price <= 0) {
      toast.warning(t('properties.sellModal.invalidPrice'));
      return;
    }
    const targetId = sellType === 'direct' && forSaleToId ? forSaleToId : undefined;
    try {
      setSubmitting(true);
      await economyService.listPropertyForSale(propertyId, price, targetId);
      onClose();
      toast.success(t('properties.sellModal.success'));
      onListed();
    } catch (err) {
      toast.error(
        (err as AxiosError<{ message?: string }>).response?.data?.message ||
          t('properties.sellModal.error')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h3>{t('properties.sellModal.title')}</h3>
        <p className="modal-subtitle" style={{ background: '#f3f4f6', color: '#111827' }}>
          {t('properties.sellModal.subtitle')}
        </p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>{t('properties.sellModal.method')}</label>
            <select
              value={sellType}
              onChange={(e) => setSellType(e.target.value as 'market' | 'direct')}
              required
            >
              <option value="market">{t('properties.sellModal.market')}</option>
              <option value="direct">{t('properties.sellModal.direct')}</option>
            </select>
          </div>

          {sellType === 'direct' && (
            <div className="form-group">
              <label>{t('properties.sellModal.selectBuyer')}</label>
              <select
                value={forSaleToId}
                onChange={(e) => setForSaleToId(e.target.value)}
                required={sellType === 'direct'}
              >
                <option value="">{t('properties.sellModal.selectBuyerPlaceholder')}</option>
                {eligibleBuyers.map((b) => (
                  <option key={b.uuid} value={b.uuid}>
                    {b.username}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="form-group">
            <label>{t('properties.sellModal.price')}</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              placeholder={t('properties.sellModal.pricePlaceholder')}
              value={sellPrice}
              onChange={(e) => setSellPrice(e.target.value)}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="button button--secondary" onClick={onClose}>
              {t('properties.sellModal.cancel')}
            </button>
            <button type="submit" className="button" disabled={submitting}>
              {submitting ? t('properties.sellModal.listing') : t('properties.sellModal.submit')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
