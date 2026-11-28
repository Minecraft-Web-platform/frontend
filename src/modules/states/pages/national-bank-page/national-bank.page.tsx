import { AxiosError } from 'axios';
import { FC, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { ArrowLeft, ArrowLeftRight, Landmark } from 'lucide-react';
import { IState } from '../../types/states.types';
import { statesService } from '../../services/states.service';
import { economyService } from '../../../economy/services/economy.service';
import { IAccount, IIpoRequest } from '../../../economy/types/economy.types';
import useAuthStore from '../../../../store/auth.store';
import { useMe } from '../../../../shared/hooks/use-me.hook';
import { useToast } from '../../../../shared/hooks/use-toast.hook';
import Sidebar from '../../../../shared/ui/sidebar/sidebar.component';
import { AccountCard } from '../../../economy/components/AccountCard';
import { CreateBankModal } from '../../components/state-modals/CreateBankModal';
import { CreateCurrencyModal } from '../../components/state-modals/CreateCurrencyModal';
import '../../../economy/economy-shared.scss';
import './national-bank.page.scss';
import { useTranslation } from 'react-i18next';
import { PropagateLoader } from 'react-spinners';

const NationalBankPage: FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [state, setState] = useState<IState | null>(null);
  const [treasuryAccount, setTreasuryAccount] = useState<IAccount | null>(null);
  const [ipoRequests, setIpoRequests] = useState<IIpoRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateBankModal, setShowCreateBankModal] = useState(false);
  const [showCreateCurrencyModal, setShowCreateCurrencyModal] = useState(false);

  const isAdmin = useAuthStore((s) => s.isAdmin);
  const { data: me } = useMe();
  const currentUsername = me?.username ?? null;
  const { t } = useTranslation('states');
  const toast = useToast();

  const isPresident = Boolean(
    state?.leaderUsername &&
    currentUsername &&
    state.leaderUsername.toLowerCase() === currentUsername.toLowerCase()
  );

  const loadData = async () => {
    if (!id || !currentUsername) return;
    try {
      setLoading(true);
      const stateData = await statesService.getStateById(id);
      setState(stateData);

      const userIsPresident =
        stateData.leaderUsername?.toLowerCase() === currentUsername.toLowerCase();
      const userIsTreasurer =
        stateData.treasurerUsername?.toLowerCase() === currentUsername.toLowerCase();

      if (!userIsPresident && !userIsTreasurer && !isAdmin) {
        toast.error(t('nationalBank.accessDenied'));
        navigate(`/states/${id}`);
        return;
      }

      const allCurrencies = await economyService.getAllCurrencies();
      const stateCurr = allCurrencies.find((c) => c.stateId === stateData.id);

      if (stateCurr && stateData.treasuryAccountNumber) {
        const { accounts } = await economyService.getMyAccounts();
        const treasury = accounts.find(
          (acc) => acc.accountNumber === stateData.treasuryAccountNumber
        );
        setTreasuryAccount(treasury || null);
      } else {
        setTreasuryAccount(null);
      }

      try {
        const reqs = await economyService.getIpoRequests(stateData.id);
        setIpoRequests(reqs);
      } catch (err) {
        console.error('Failed to load IPO requests', err);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUsername) {
      loadData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, currentUsername]);

  const handleApproveIpo = async (reqId: string) => {
    try {
      await economyService.reviewIpoRequest(reqId, 'approved');
      setIpoRequests((prev) => prev.filter((r) => r.id !== reqId));
      loadData();
    } catch (err) {
      toast.error(
        (err as AxiosError<{ message?: string }>).response?.data?.message ||
          (err as Error).message
      );
    }
  };

  const handleRejectIpo = async (reqId: string) => {
    try {
      await economyService.reviewIpoRequest(reqId, 'rejected');
      setIpoRequests((prev) => prev.filter((r) => r.id !== reqId));
    } catch (err) {
      toast.error(
        (err as AxiosError<{ message?: string }>).response?.data?.message ||
          (err as Error).message
      );
    }
  };

  const handleUpdateTaxField = async (
    field: 'playerToPlayerTransferFee' | 'playerToCompanyTransferFee' | 'ipoFee' | 'exchangeTradingFee',
    value: number
  ) => {
    if (!state || Number.isNaN(value)) return;
    try {
      const updated = await statesService.updateState(state.id, { [field]: value });
      setState(updated);
    } catch (err) {
      toast.error(
        (err as AxiosError<{ message?: string }>).response?.data?.message ||
          (err as Error).message
      );
    }
  };

  if (loading) {
    return (
      <div className="page">
        <Sidebar />
        <main className="content">
          <div className="national-bank-page">
            <div className="national-bank-page__loader">
              <PropagateLoader color="#10b981" />
              <h2>{t('nationalBank.title')}</h2>
              <p>{t('nationalBank.gatheringData')}</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="page">
      <Sidebar />
      <main className="content">
        <div className="national-bank-page">
          <div className="national-bank-topbar">
            <button
              type="button"
              className="national-bank-topbar__back"
              onClick={() => navigate(`/states/${id}`)}
            >
              <ArrowLeft size={16} />
              {t('nationalBank.backToState')}
            </button>
            <button
              type="button"
              className="economy-btn economy-btn--primary national-bank-topbar__action"
              onClick={() => navigate('/economy?tab=transfers')}
            >
              <ArrowLeftRight size={16} />
              {t('nationalBank.goToTransfers')}
            </button>
          </div>

          <div className="economy-hero national-bank-hero">
            <div className="national-bank-hero__brand">
              <div className="national-bank-hero__icon">
                <Landmark size={28} />
              </div>
              <div className="national-bank-hero__text">
                <h2 className="hero-title">
                  {t('nationalBank.heroTitle', { name: state?.name })}
                </h2>
                <p className="hero-subtitle">{t('nationalBank.heroSubtitle')}</p>
              </div>
            </div>
            {state?.treasuryAccountNumber && (
              <div className="national-bank-hero__badge">
                №{state.treasuryAccountNumber}
              </div>
            )}
          </div>

          <div className="national-bank-container">
            {!state?.treasuryAccountNumber ? (
              <div className="national-bank-empty">
                <div className="national-bank-empty__icon">🏛️</div>
                <h3>{t('nationalBank.notEstablished')}</h3>
                <p>{t('nationalBank.notEstablishedDesc')}</p>
                {isPresident && state && (
                  <div className="national-bank-empty__actions">
                    <button
                      type="button"
                      className="economy-btn economy-btn--primary"
                      onClick={() => setShowCreateBankModal(true)}
                    >
                      {t('state-detail.dashboard.bank.btn')}
                    </button>
                  </div>
                )}
              </div>
            ) : !treasuryAccount ? (
              <div className="national-bank-empty">
                <div className="national-bank-empty__icon">💳</div>
                <h3>{t('nationalBank.accountNotFound')}</h3>
                <p>{t('nationalBank.accountNotFoundDesc')}</p>
                {isPresident && (
                  <div className="national-bank-empty__actions">
                    <button
                      type="button"
                      className="economy-btn economy-btn--primary"
                      onClick={() => setShowCreateCurrencyModal(true)}
                    >
                      {t('state-detail.dashboard.currency.btnCurrency')}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="treasury-dashboard">
                <div className="treasury-panel">
                  <h3 className="treasury-panel__title">
                    {t('nationalBank.treasuryAccount')}
                  </h3>
                  <AccountCard
                    account={treasuryAccount}
                    cards={[]}
                    onTransferClick={() => navigate('/economy')}
                    onIssueCard={() => navigate('/economy/cards')}
                  />
                </div>

                <div className="treasury-panel">
                  <h3 className="treasury-panel__title">
                    {t('nationalBank.economySettings')}
                  </h3>
                  <div className="stats-grid">
                    <div className="national-bank-stat">
                      <label>{t('nationalBank.transfersTax')}</label>
                      <input
                        type="number"
                        className="economy-input"
                        value={state.playerToPlayerTransferFee || 0}
                        onChange={(e) =>
                          handleUpdateTaxField('playerToPlayerTransferFee', Number(e.target.value))
                        }
                      />
                    </div>
                    <div className="national-bank-stat">
                      <label>{t('nationalBank.commercialTax')}</label>
                      <input
                        type="number"
                        className="economy-input"
                        value={state.playerToCompanyTransferFee || 0}
                        onChange={(e) =>
                          handleUpdateTaxField('playerToCompanyTransferFee', Number(e.target.value))
                        }
                      />
                    </div>
                    <div className="national-bank-stat">
                      <label>
                        {t('nationalBank.ipoFee', { currency: treasuryAccount.currencyCode })}
                      </label>
                      <input
                        type="number"
                        className="economy-input"
                        value={state.ipoFee || 0}
                        onChange={(e) =>
                          handleUpdateTaxField('ipoFee', Number(e.target.value))
                        }
                      />
                    </div>
                    <div className="national-bank-stat">
                      <label>{t('nationalBank.tradingFee')}</label>
                      <input
                        type="number"
                        className="economy-input"
                        value={state.exchangeTradingFee || 0}
                        onChange={(e) =>
                          handleUpdateTaxField('exchangeTradingFee', Number(e.target.value))
                        }
                      />
                    </div>
                    <div className="national-bank-stat national-bank-stat--balance">
                      <div className="stat-label">{t('nationalBank.treasuryBalance')}</div>
                      <div className="stat-value">
                        {treasuryAccount.balance.toLocaleString()} {treasuryAccount.currencyCode}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {ipoRequests.length > 0 && (
              <div className="ipo-requests-section">
                <h3 className="economy-section-title">
                  {t('nationalBank.ipoRequestsTitle', { count: ipoRequests.length })}
                </h3>
                <div className="requests-grid">
                  {ipoRequests.map((req) => (
                    <div key={req.id} className="ipo-request-card">
                      <div>
                        <h4>{req.companyName}</h4>
                        <div className="ipo-request-card__meta">
                          {t('nationalBank.ipoRequestInfo', {
                            shares: req.totalShares,
                            price: req.initialPrice.toFixed(2),
                            fee: req.feeAmount.toFixed(2),
                          })}
                        </div>
                      </div>
                      <div className="ipo-request-card__actions">
                        <button
                          type="button"
                          className="economy-btn economy-btn--primary"
                          onClick={() => handleApproveIpo(req.id)}
                        >
                          {t('nationalBank.approveBtn')}
                        </button>
                        <button
                          type="button"
                          className="economy-btn economy-btn--secondary"
                          style={{ color: '#ef4444', borderColor: '#ef4444' }}
                          onClick={() => handleRejectIpo(req.id)}
                        >
                          {t('nationalBank.rejectBtn')}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {showCreateBankModal && state && (
          <CreateBankModal
            stateId={state.id}
            stateName={state.name}
            onClose={() => setShowCreateBankModal(false)}
            onCreated={loadData}
          />
        )}

        {showCreateCurrencyModal && state && (
          <CreateCurrencyModal
            stateId={state.id}
            onClose={() => setShowCreateCurrencyModal(false)}
            onCreated={loadData}
          />
        )}
      </main>
    </div>
  );
};

export default NationalBankPage;
