import {  } from 'axios';
import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Sidebar from '../../../shared/ui/sidebar/sidebar.component';
import { economyService } from '../services/economy.service';
import { useMe } from '../../../shared/hooks/use-me.hook';
import { useToast } from '../../../shared/hooks/use-toast.hook';
import { useMyAccounts, useMyTransfers, useCurrencies, useStates } from '../hooks/useEconomyData';
import { BankAccountsList } from '../components/BankAccountsList';
import { TransferModal } from '../components/TransferModal';
import { CreateAccountModal } from '../components/CreateAccountModal';
import { ISettlement } from '../../states';
import { statesService } from '../../states/services/states.service';
import '../economy-shared.scss';

export const BankPage: React.FC<{ embedded?: boolean }> = ({
  embedded = false,
}) => {
  const { t } = useTranslation('economy');
  const toast = useToast();
  const { data: accountsData, isLoading: loadingAccounts, mutate: mutateAccounts } = useMyAccounts();
  const { data: transfers = [], isLoading: loadingTransfers, mutate: mutateTransfers } = useMyTransfers();
  const { data: currencies = [], isLoading: loadingCurrencies } = useCurrencies();
  const { data: statesList = [], isLoading: loadingStates } = useStates();

  const { data: me } = useMe();
  const [myStateId, setMyStateId] = useState<string | null>(null);

  const [showCreateAccount, setShowCreateAccount] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [transferFrom, setTransferFrom] = useState('');

  const loading = loadingAccounts || loadingTransfers || loadingCurrencies || loadingStates;

  useEffect(() => {
    if (!me) return;
    if (me.stateId) {
      setMyStateId(me.stateId);
      return;
    }
    if (!me.settlementId) {
      setMyStateId(null);
      return;
    }

    statesService
      .getSettlements()
      .then((ctRes) => {
        const settlement = ctRes.find((c: ISettlement) => c.id === me.settlementId);
        setMyStateId(settlement?.stateId || null);
      })
      .catch((e) => {
        console.error('Failed to fetch user state', e);
      });
  }, [me]);

  const handleCreateCard = async (accountId: string) => {
    try {
      await economyService.issueCard({ accountId });
      mutateAccounts();
// eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      toast.error(err?.message || t('bankPage.issueCardError'));
    }
  };

  const handleTransferClick = (fromNum: string) => {
    setTransferFrom(fromNum);
    setShowTransferModal(true);
  };

  const reloadData = () => {
    mutateAccounts();
    mutateTransfers();
  };

  const content = (
    <div className={embedded ? "economy-page economy-page--embedded" : "economy-page"}>
      {!embedded && (
        <div className="economy-hero">
          <div>
            <h1 className="hero-title">
              {t('bankPage.heroTitle')}
            </h1>
            <p className="hero-subtitle">
              {t('bankPage.heroSubtitle')}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={() => handleTransferClick('')}
              className="economy-btn economy-btn--primary"
            >
              {t('bankPage.newTransfer')}
            </button>
            <button
              onClick={() => setShowCreateAccount(true)}
              className="economy-btn economy-btn--secondary"
            >
              {t('bankPage.openAccount')}
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="economy-empty">{t('bankPage.loading')}</div>
      ) : (
        <BankAccountsList 
          accounts={accountsData?.accounts || []}
          cards={accountsData?.cards || []}
          transfers={transfers}
          currencies={currencies}
          onIssueCard={handleCreateCard}
          onTransferClick={handleTransferClick}
          onOpenCreateAccount={() => setShowCreateAccount(true)}
        />
      )}

      {showCreateAccount && (
        <CreateAccountModal
          currencies={currencies}
          statesList={statesList}
          myStateId={myStateId}
          onClose={() => setShowCreateAccount(false)}
          onSuccess={() => {
            setShowCreateAccount(false);
            reloadData();
          }}
        />
      )}

      {showTransferModal && (
        <TransferModal
          accounts={accountsData?.accounts || []}
          initialFromAccount={transferFrom}
          onClose={() => setShowTransferModal(false)}
          onSuccess={() => {
            setShowTransferModal(false);
            reloadData();
          }}
        />
      )}
    </div>
  );

  return embedded ? (
    content
  ) : (
    <div className="page">
      <Sidebar />
      <main className="content">{content}</main>
    </div>
  );
};
