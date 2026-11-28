import React from 'react';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../../../shared/hooks/use-toast.hook';
import { IAccount, ICard } from '../../types/economy.types';
import { BankCard3D } from '../BankCard3D/BankCard3D';

interface CardDetailViewProps {
  card: ICard;
  linkedAccount?: IAccount;
  onBack: () => void;
  onTransfer: () => void;
  onToggleBlock: (cardId: string) => Promise<void> | void;
  onDelete: (cardId: string) => Promise<void> | void;
}

const formatCardNumberFull = (num: string): string => {
  if (!num || num.length < 16) return num;
  return num.match(/.{1,4}/g)?.join('  ') || num;
};

export const CardDetailView: React.FC<CardDetailViewProps> = ({
  card,
  linkedAccount,
  onBack,
  onTransfer,
  onToggleBlock,
  onDelete,
}) => {
  const { t } = useTranslation('economy');
  const toast = useToast();

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.info(t('cards.copied', { label }));
  };

  return (
    <div className="cards-page__detail">
      <div className="back-nav">
        <button type="button" onClick={onBack}>
          {t('cards.backToList')}
        </button>
      </div>

      <div className="detail-grid">
        <div className="detail-card-column">
          <BankCard3D card={card} account={linkedAccount} />
        </div>

        <div className="detail-info-column">
          <div className="info-card">
            <h3 className="info-card__title">{t('cards.linkedAccount')}</h3>
            {linkedAccount ? (
              <>
                <div className="info-row">
                  <span className="row-label">{t('cards.accountType')}</span>
                  <span className="row-value">
                    {t(`cards.accountTypes.${linkedAccount.type}`, {
                      defaultValue: t('cards.accountTypes.treasury'),
                    })}
                  </span>
                </div>
                <div className="info-row">
                  <span className="row-label">{t('cards.accountNumber')}</span>
                  <span className="row-value">
                    № {linkedAccount.accountNumber}
                    <button
                      type="button"
                      className="copy-btn"
                      onClick={() => handleCopy(linkedAccount.accountNumber, t('cards.accountNumber'))}
                      title={t('cards.copy')}
                    >
                      📋
                    </button>
                  </span>
                </div>
                <div className="info-row">
                  <span className="row-label">{t('cards.currentBalance')}</span>
                  <span className="row-value row-value--balance">
                    {linkedAccount.balance.toLocaleString('ru-RU')} {linkedAccount.currencyCode}
                  </span>
                </div>
              </>
            ) : (
              <p style={{ color: '#64748b' }}>{t('cards.loading')}</p>
            )}
          </div>

          <div className="info-card">
            <h3 className="info-card__title">{t('cards.paymentDetails')}</h3>
            <div className="info-row">
              <span className="row-label">{t('cards.cardNumber')}</span>
              <span className="row-value">
                {formatCardNumberFull(card.cardNumber)}
                <button
                  type="button"
                  className="copy-btn"
                  onClick={() => handleCopy(card.cardNumber, t('cards.cardNumber'))}
                  title={t('cards.copy')}
                >
                  📋
                </button>
              </span>
            </div>
            <div className="info-row">
              <span className="row-label">{t('cards.validThru')}</span>
              <span className="row-value">
                {card.expiresAt}
                <button
                  type="button"
                  className="copy-btn"
                  onClick={() => handleCopy(card.expiresAt, t('cards.validThru'))}
                  title={t('cards.copy')}
                >
                  📋
                </button>
              </span>
            </div>
            <div className="info-row">
              <span className="row-label">{t('cards.cvvCode')}</span>
              <span className="row-value">
                {card.cvv}
                <button
                  type="button"
                  className="copy-btn"
                  onClick={() => handleCopy(card.cvv, t('cards.cvvCode'))}
                  title={t('cards.copy')}
                >
                  📋
                </button>
              </span>
            </div>
          </div>

          <div className="info-card">
            <h3 className="info-card__title">{t('cards.management')}</h3>
            <div className="actions-grid">
              <button
                type="button"
                className={`action-btn ${card.isBlocked ? 'action-btn--unblock' : 'action-btn--block'}`}
                onClick={() => onToggleBlock(card.id)}
              >
                {card.isBlocked ? t('cards.unblockCard') : t('cards.blockCard')}
              </button>

              <button
                type="button"
                className="action-btn action-btn--transfer"
                onClick={onTransfer}
              >
                {t('cards.transferFromAccount')}
              </button>

              <button
                type="button"
                className="action-btn action-btn--delete"
                onClick={() => onDelete(card.id)}
              >
                {t('cards.deleteCard')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
