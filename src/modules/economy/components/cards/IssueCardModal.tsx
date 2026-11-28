import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../../../shared/hooks/use-toast.hook';
import { economyService } from '../../services/economy.service';
import { IAccount } from '../../types/economy.types';

interface IssueCardModalProps {
  accounts: IAccount[];
  onClose: () => void;
  onIssued: () => Promise<void> | void;
}

export const IssueCardModal: React.FC<IssueCardModalProps> = ({
  accounts,
  onClose,
  onIssued,
}) => {
  const { t } = useTranslation('economy');
  const toast = useToast();
  const [selectedAccountId, setSelectedAccountId] = useState<string>(accounts[0]?.id || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getAccountLabel = (acc: IAccount): string => {
    const typeName = t(`cards.accountTypes.${acc.type}`, {
      defaultValue: t('cards.accountTypes.treasury'),
    });
    return `${typeName} №${acc.accountNumber.slice(0, 5)}...${acc.accountNumber.slice(-4)} (${acc.currencyCode})`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAccountId) {
      toast.warning(t('cards.errors.selectAccount'));
      return;
    }

    try {
      setIsSubmitting(true);
      await economyService.issueCard({ accountId: selectedAccountId });
      await onIssued();
      onClose();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : t('cards.errors.issue');
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="economy-modal-overlay" onClick={onClose}>
      <div className="economy-modal" onClick={(e) => e.stopPropagation()}>
        <h3 className="modal-title">{t('cards.issueModal.title')}</h3>
        <form onSubmit={handleSubmit} className="modal-form">
          <label>
            <span>{t('cards.issueModal.selectAccount')}</span>
            {accounts.length === 0 ? (
              <p style={{ color: '#dc2626', fontSize: '14px', margin: '8px 0' }}>
                {t('cards.issueModal.noAccounts')}
              </p>
            ) : (
              <select
                value={selectedAccountId}
                onChange={(e) => setSelectedAccountId(e.target.value)}
                required
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {getAccountLabel(acc)} — {t('accountCard.balance')}:{' '}
                    {acc.balance.toLocaleString('ru-RU')} {acc.currencyCode}
                  </option>
                ))}
              </select>
            )}
          </label>

          <div className="modal-actions">
            {accounts.length === 0 ? (
              <button
                type="button"
                className="economy-btn economy-btn--secondary"
                onClick={onClose}
              >
                {t('cards.issueModal.close')}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="economy-btn economy-btn--secondary"
                  onClick={onClose}
                  disabled={isSubmitting}
                >
                  {t('cards.issueModal.cancel')}
                </button>
                <button
                  type="submit"
                  className="economy-btn economy-btn--primary"
                  disabled={isSubmitting}
                >
                  {t('cards.issueModal.submit')}
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
