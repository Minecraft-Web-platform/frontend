import { FC, FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../../../shared/hooks/use-toast.hook';
import { getErrorMessage } from '../../../../shared/utils/error.util';
import { economyService } from '../../../economy/services/economy.service';
import {
  MinecraftEnchantDropdown,
  MinecraftItemDropdown,
} from '../../../economy/components/MinecraftItemSelector';

interface CreateCurrencyModalProps {
  stateId: string;
  onClose: () => void;
  onCreated: () => void;
}

export const CreateCurrencyModal: FC<CreateCurrencyModalProps> = ({
  stateId,
  onClose,
  onCreated,
}) => {
  const { t } = useTranslation('states');
  const toast = useToast();
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [itemId, setItemId] = useState('createdeco:gold_coin');
  const [kopeckItemId, setKopeckItemId] = useState('createdeco:copper_coin');
  const [enchantment, setEnchantment] = useState('unbreaking:3');

  const hasSameItems = itemId === kopeckItemId;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) return;
    if (hasSameItems) {
      toast.warning(t('state-detail.alerts.currencySameError'));
      return;
    }
    try {
      await economyService.createCurrency({
        stateId,
        code: code.toUpperCase(),
        name,
        minecraftItemId: itemId,
        kopeckItemId,
        minecraftEnchantment: enchantment,
      });
      onClose();
      onCreated();
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, t('state-detail.alerts.currencyError')));
    }
  };

  return (
    <div className="economy-modal-overlay">
      <div className="economy-modal">
        <h3 className="modal-title">{t('state-detail.modals.currency.title')}</h3>
        <form onSubmit={handleSubmit} className="modal-form">
          <label>
            <span>{t('state-detail.modals.currency.codeLabel')}</span>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="REL"
              required
              maxLength={5}
            />
          </label>
          <label>
            <span>{t('state-detail.modals.currency.nameLabel')}</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('state-detail.modals.currency.namePlaceholder')}
              required
            />
          </label>
          <MinecraftItemDropdown
            label={t('state-detail.modals.currency.mainLabel')}
            value={itemId}
            onChange={setItemId}
            filterType="coin"
            required
          />
          <MinecraftItemDropdown
            label={t('state-detail.modals.currency.kopeckLabel')}
            value={kopeckItemId}
            onChange={setKopeckItemId}
            filterType="coin"
            required
          />
          <MinecraftEnchantDropdown
            label={t('state-detail.modals.currency.enchantLabel')}
            value={enchantment}
            onChange={setEnchantment}
          />
          <p style={{ fontSize: '13px', color: '#94a3b8', margin: '8px 0' }}>
            {t('state-detail.modals.currency.info')}
          </p>
          {hasSameItems && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: '8px',
                backgroundColor: '#fee2e2',
                color: '#b91c1c',
                fontSize: '13px',
                fontWeight: 500,
                margin: '8px 0',
              }}
            >
              {t('state-detail.modals.currency.error')}
            </div>
          )}
          <div className="modal-actions">
            <button
              type="button"
              onClick={onClose}
              className="economy-btn economy-btn--secondary"
            >
              {t('state-detail.modals.currency.cancelBtn')}
            </button>
            <button
              type="submit"
              className="economy-btn economy-btn--primary"
              disabled={hasSameItems}
              style={{
                opacity: hasSameItems ? 0.5 : 1,
                cursor: hasSameItems ? 'not-allowed' : 'pointer',
              }}
            >
              {t('state-detail.modals.currency.submitBtn')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
