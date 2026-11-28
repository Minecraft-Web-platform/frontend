import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../../shared/hooks/use-toast.hook';
import { IAccount, ICard } from '../types/economy.types';
import { economyService } from '../services/economy.service';
import { BankCard3D } from '../components/BankCard3D/BankCard3D';
import { CardDetailView } from '../components/cards/CardDetailView';
import { IssueCardModal } from '../components/cards/IssueCardModal';
import './CardsPage.scss';

export const CardsPage: React.FC = () => {
  const { t } = useTranslation('economy');
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCardId = searchParams.get('cardId') || null;

  const [cards, setCards] = useState<ICard[]>([]);
  const [accounts, setAccounts] = useState<IAccount[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showIssueModal, setShowIssueModal] = useState<boolean>(false);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [cardsRes, accountsRes] = await Promise.all([
        economyService.getMyCards(),
        economyService.getMyAccounts(),
      ]);
      setCards(cardsRes);
      setAccounts(accountsRes.accounts);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e: any) {
      setError(e?.message || t('cards.errors.load'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
// eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleBlock = async (cardId: string) => {
    try {
      await economyService.toggleBlockCard(cardId);
      await loadData();
// eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      toast.error(err?.message || t('cards.errors.status'));
    }
  };

  const handleDeleteCard = async (cardId: string) => {
    if (!window.confirm(t('cards.deleteConfirm'))) {
      return;
    }
    try {
      await economyService.deleteCard(cardId);
      setSearchParams({ tab: 'cards' });
      await loadData();
// eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      toast.error(err?.message || t('cards.errors.delete'));
    }
  };

  const activeCount = cards.filter((c) => !c.isBlocked).length;
  const blockedCount = cards.filter((c) => c.isBlocked).length;

  // Find selected card
  const currentCard = cards.find((c) => c.id === selectedCardId);

  if (loading && cards.length === 0) {
    return (
      <div className="cards-page" style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
        {t('cards.loading')}
      </div>
    );
  }

  // === MODE 2: Detailed single card view ===
  if (selectedCardId && currentCard) {
    const linkedAcc = currentCard.account || accounts.find((a) => a.id === currentCard.accountId);

    return (
      <div className="cards-page">
        <CardDetailView
          card={currentCard}
          linkedAccount={linkedAcc}
          onBack={() => setSearchParams({ tab: 'cards' })}
          onTransfer={() => setSearchParams({ tab: 'bank' })}
          onToggleBlock={handleToggleBlock}
          onDelete={handleDeleteCard}
        />
      </div>
    );
  }

  // === MODE 1: General card list ===
  return (
    <div className="cards-page">
      {/* Hero */}
      <div className="cards-page__hero">
        <div className="hero-text">
          <h2>{t('cards.title')}</h2>
          <p>{t('cards.subtitle')}</p>
        </div>

        <div className="hero-stats">
          <div className="stat-pill">
            <span className="label">{t('cards.totalCards')}</span>
            <span className="value">{cards.length}</span>
          </div>
          <div className="stat-pill">
            <span className="label">{t('cards.active')}</span>
            <span className="value value--active">
              {activeCount}
            </span>
          </div>
          <div className="stat-pill">
            <span className="label">{t('cards.blocked')}</span>
            <span className="value value--blocked">
              {blockedCount}
            </span>
          </div>
        </div>

        {cards.length > 0 && (
          <div className="hero-actions">
            <button
              className="economy-btn economy-btn--primary"
              onClick={() => setShowIssueModal(true)}
            >
              {t('cards.issueCard')}
            </button>
          </div>
        )}
      </div>

      {error && (
        <div style={{ color: '#dc2626', marginBottom: '16px', fontWeight: 600 }}>
          {error}
        </div>
      )}

      {/* Cards Grid */}
      {cards.length === 0 ? (
        <div className="cards-page__empty">
          <div className="icon">💳</div>
          <h3>{t('cards.emptyTitle')}</h3>
          <p>{t('cards.emptyDesc')}</p>
          <button
            className="economy-btn economy-btn--primary"
            onClick={() => setShowIssueModal(true)}
          >
            {t('cards.issueFirstCard')}
          </button>
        </div>
      ) : (
        <div className="cards-page__grid">
          {cards.map((card) => {
            const linkedAcc = card.account || accounts.find((a) => a.id === card.accountId);

            return (
              <div
                key={card.id}
                className="cards-page__grid-item"
                style={{ cursor: 'pointer' }}
                onClick={() => {
                  setSearchParams({ tab: 'cards', cardId: card.id });
                }}
              >
                <BankCard3D card={card} account={linkedAcc} disableRotation={true} />
              </div>
            );
          })}
        </div>
      )}

      {/* Modal: Issue Card */}
      {showIssueModal && (
        <IssueCardModal
          accounts={accounts}
          onClose={() => setShowIssueModal(false)}
          onIssued={loadData}
        />
      )}
    </div>
  );
};
