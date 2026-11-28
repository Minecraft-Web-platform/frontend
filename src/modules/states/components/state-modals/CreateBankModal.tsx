import { FC, FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../../../shared/hooks/use-toast.hook';
import { getErrorMessage } from '../../../../shared/utils/error.util';
import { statesService } from '../../services/states.service';

interface CreateBankModalProps {
  stateId: string;
  stateName: string;
  onClose: () => void;
  onCreated: () => void;
}

export const CreateBankModal: FC<CreateBankModalProps> = ({
  stateId,
  stateName,
  onClose,
  onCreated,
}) => {
  const { t } = useTranslation('states');
  const toast = useToast();
  const [bankName, setBankName] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await statesService.createNationalBank(stateId, {
        name: bankName || t('stateDetailMissed.defaultBankName', { name: stateName }),
      });
      onClose();
      toast.success(t('state-detail.alerts.bankSuccess'));
      onCreated();
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, t('state-detail.alerts.bankError')));
    }
  };

  return (
    <div className="economy-modal-overlay">
      <div className="economy-modal">
        <h3 className="modal-title">{t('state-detail.modals.bank.title')}</h3>
        <form onSubmit={handleSubmit} className="modal-form">
          <label>
            <span>{t('state-detail.modals.bank.nameLabel')}</span>
            <input
              type="text"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              placeholder={t('state-detail.modals.bank.namePlaceholder', { name: stateName })}
            />
          </label>
          <p style={{ fontSize: '13px', color: '#94a3b8', margin: '8px 0' }}>
            {t('state-detail.modals.bank.info')}
          </p>
          <div className="modal-actions">
            <button
              type="button"
              onClick={onClose}
              className="economy-btn economy-btn--secondary"
            >
              {t('state-detail.modals.bank.cancelBtn')}
            </button>
            <button
              type="submit"
              className="economy-btn economy-btn--primary"
            >
              {t('state-detail.modals.bank.submitBtn')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
