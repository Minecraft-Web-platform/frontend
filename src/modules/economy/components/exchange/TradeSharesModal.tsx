import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../../../shared/hooks/use-toast.hook';
import Button from '../../../../shared/ui/button/button.component';
import { economyService } from '../../services/economy.service';
import type { ICompany, ICompanyShare } from '../../types/economy.types';

export interface TradeProfileOption {
  type: 'player' | 'state' | 'company';
  id: string;
  label: string;
}

interface TradeSharesModalProps {
  mode: 'buy' | 'sell';
  company: ICompany;
  profiles: TradeProfileOption[];
  portfolio: ICompanyShare[];
  defaultProfileValue: string;
  currencyCode: string;
  onClose: () => void;
  onSuccess: () => void;
}

export const TradeSharesModal: React.FC<TradeSharesModalProps> = ({
  mode,
  company,
  profiles,
  portfolio,
  defaultProfileValue,
  currencyCode,
  onClose,
  onSuccess,
}) => {
  const { t } = useTranslation('economy');
  const toast = useToast();
  const [selectedProfile, setSelectedProfile] = useState(defaultProfileValue);
  const [sharesCount, setSharesCount] = useState('10');

  const sep = selectedProfile.indexOf(':');
  const profileType = selectedProfile.slice(0, sep) as TradeProfileOption['type'];
  const profileId = selectedProfile.slice(sep + 1);

  const count = parseInt(sharesCount, 10);
  const isValidCount = !isNaN(count) && count > 0;

  let total = 0;
  let executionPrice = 0;
  if (isValidCount) {
    const oldPrice = company.sharePrice;
    const priceMultiplier =
      mode === 'buy'
        ? 1 + (count / company.totalShares) * 0.4
        : Math.max(1 - (count / company.totalShares) * 0.4, 0.1);
    const newPrice = oldPrice * priceMultiplier;
    executionPrice = (oldPrice + newPrice) / 2;
    total = count * executionPrice;
  }

  const availableShares =
    mode === 'sell'
      ? portfolio.find(
          (p) =>
            p.companyId === company.id &&
            p.ownerType === profileType &&
            p.ownerId === profileId
        )?.sharesCount || 0
      : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidCount) return;

    try {
      if (mode === 'buy') {
        await economyService.buyShares(company.id, {
          count,
          buyerType: profileType,
          buyerId: profileId,
        });
      } else {
        await economyService.sellShares(company.id, {
          count,
          sellerType: profileType,
          sellerId: profileId,
        });
      }
      onClose();
      onSuccess();
    } catch (err) {
      const fallbackKey = mode === 'buy' ? 'exchange.buyError' : 'exchange.sellError';
      const msg =
        (err as { response?: { data?: { message?: string } }; message?: string })
          .response?.data?.message ||
        (err as Error).message ||
        t(fallbackKey);
      toast.error(msg);
    }
  };

  return (
    <div className="economy-modal-overlay">
      <div className="economy-modal">
        <h3 className="modal-title">
          {mode === 'buy' ? t('exchange.buy.title') : t('exchange.sell.title')}
        </h3>
        <form onSubmit={handleSubmit} className="modal-form">
          <label>
            <span>
              {mode === 'buy' ? t('exchange.buy.who') : t('exchange.sell.who')}
            </span>
            <select
              value={selectedProfile}
              onChange={(e) => setSelectedProfile(e.target.value)}
            >
              {profiles.map((p) => (
                <option key={`${p.type}:${p.id}`} value={`${p.type}:${p.id}`}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span>
              {mode === 'buy' ? t('exchange.buy.count') : t('exchange.sell.count')}
            </span>
            {mode === 'sell' && (
              <div style={{ fontSize: '12px', color: '#10b981', marginBottom: '4px' }}>
                {t('exchange.sell.available', { count: availableShares })}
              </div>
            )}
            <input
              type="number"
              step="1"
              required
              value={sharesCount}
              onChange={(e) => setSharesCount(e.target.value)}
              style={{ fontFamily: 'monospace' }}
            />
          </label>

          {isValidCount && (
            <div style={{ marginTop: '12px', fontSize: '14px', fontWeight: 'bold' }}>
              {t('exchange.buy.total', {
                total: total.toLocaleString('ru-RU', { maximumFractionDigits: 2 }),
                currency: currencyCode,
              })}
              <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 'normal' }}>
                {t('exchange.buy.executionAvg', {
                  price: executionPrice.toFixed(2),
                  currency: currencyCode,
                })}
              </div>
            </div>
          )}

          <p style={{ fontSize: '12px', color: '#9ca3af', margin: '12px 0 0' }}>
            {mode === 'buy' ? t('exchange.buy.hint') : t('exchange.sell.hint')}
          </p>

          <div className="modal-actions">
            <Button type="button" callback={onClose} secondary={true}>
              {t('exchange.buy.cancel')}
            </Button>
            <Button type="submit" secondary={mode === 'sell'}>
              {mode === 'buy' ? t('exchange.buy.submit') : t('exchange.sell.submit')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
