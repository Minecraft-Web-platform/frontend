import { FC, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import './state-detail.page.scss';
import {
  IDiplomacy,
  IElection,
  ISettlementType,
  IState,
  IStateDecree,
} from '../../types/states.types';
import { statesService } from '../../services/states.service';
import { economyService } from '../../../economy/services/economy.service';
import { getMinecraftItemInfo } from '../../../economy/constants/minecraft-items';
import SettlementCard from '../../components/settlement-card/settlement-card.component';
import DecreesFeed from '../../components/decrees-feed/decrees-feed.component';
import ElectionsWidget from '../../components/elections-widget/elections-widget.component';
import DiplomacyBadge from '../../components/diplomacy-badge/diplomacy-badge.component';
import { TerritoriesList } from '../../components/territories-list/TerritoriesList';
import { useMe } from '../../../../shared/hooks/use-me.hook';
import { useToast } from '../../../../shared/hooks/use-toast.hook';
import { ICurrency } from '../../../economy/types/economy.types';
import '../../../economy/economy-shared.scss';
import Sidebar from '../../../../shared/ui/sidebar/sidebar.component';
import { EditStateModal } from '../../components/edit-state-modal/EditStateModal';
import { CreateSettlementModal } from '../../components/state-modals/CreateSettlementModal';
import { CreateCurrencyModal } from '../../components/state-modals/CreateCurrencyModal';
import { CreateBankModal } from '../../components/state-modals/CreateBankModal';
import { StateTaxModal } from '../../components/state-modals/StateTaxModal';
import { StateRolesModal } from '../../components/state-modals/StateRolesModal';
import { useTranslation } from 'react-i18next';


const formatAccountNumber = (treasuryAccount: { id: string, balance: number, currencyCode: string } | string | null | undefined, t?: (key: string) => string) => {
  if (!treasuryAccount) return t?.('stateDetailMissed.noAccount') || '';
  if (typeof treasuryAccount === 'string') {
    return `#${treasuryAccount}`;
  }
  const accountId = treasuryAccount?.id;
  if (!accountId) return t?.('stateDetailMissed.noAccount') || '';
  return `${treasuryAccount.balance.toLocaleString()} ${treasuryAccount.currencyCode}`;
};

const StateDetailPage: FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation('states');
  const toast = useToast();

  const [state, setState] = useState<IState | null>(null);
  const [decrees, setDecrees] = useState<IStateDecree[]>([]);
  const [diplomacy, setDiplomacy] = useState<IDiplomacy[]>([]);
  const [elections, setElections] = useState<IElection[]>([]);
  const [currencies, setCurrencies] = useState<ICurrency[]>([]);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [treasury, setTreasury] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [settlementTypes, setSettlementTypes] = useState<ISettlementType[]>([]);

  // President dashboard modals
  const [showCreateSettlementModal, setShowCreateSettlementModal] = useState(false);
  const [showCreateCurrencyModal, setShowCreateCurrencyModal] = useState(false);
  const [showCreateBankModal, setShowCreateBankModal] = useState(false);
  const [showTaxModal, setShowTaxModal] = useState(false);
  const [showRolesModal, setShowRolesModal] = useState(false);
  const [showEditStateModal, setShowEditStateModal] = useState(false);

  const { data: me } = useMe();
  const currentUsername = me?.username ?? null;

  const loadData = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [
        stateData,
        decreesData,
        diplomacyData,
        electionsData,
        currenciesData,
        treasuryData,
        typesData,
      ] = await Promise.all([
        statesService.getStateById(id),
        statesService.getDecrees(id),
        statesService.getDiplomacy(id),
        statesService.getElections('state', id),
        economyService.getAllCurrencies(),
        statesService.getStateTreasury(id),
        statesService.getSettlementTypes(),
      ]);
      setState(stateData);
      setDecrees(decreesData);
      setDiplomacy(diplomacyData);
      setElections(electionsData);
      setTreasury(treasuryData);
      setSettlementTypes(typesData);
      setCurrencies(
        currenciesData.filter(
          (c) => !c.stateId || c.stateId === id,
        ),
      );
// eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const canPublishDecree =
    Boolean(state?.leaderUsername) &&
    Boolean(currentUsername) &&
    state?.leaderUsername?.toLowerCase() === currentUsername?.toLowerCase();

  const isTreasurer = 
    Boolean(state?.treasurerUsername) &&
    Boolean(currentUsername) &&
    state?.treasurerUsername?.toLowerCase() === currentUsername?.toLowerCase();

  const handleResignPresident = async () => {
    if (!id) return;
    if (!window.confirm(t('state-detail.alerts.resignConfirm'))) return;
    try {
      await statesService.resignPresident(id);
      await loadData();
// eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      console.error(err);
      toast.error(err?.response?.data?.message || t('state-detail.alerts.resignError'));
    }
  };

  const handleEditState = async (data: { name?: string; description?: string; flagUrl?: string; coatOfArmsUrl?: string }) => {
    if (!id) return;
    try {
      await statesService.updateState(id, data);
      await loadData();
// eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      toast.error(err?.response?.data?.message || t('state-detail.alerts.editError'));
    }
  };

  const handleDeleteState = async () => {
    if (!id) return;
    if (!window.confirm(t('state-detail.alerts.archiveConfirm'))) return;
    try {
      await statesService.deleteState(id);
      navigate('/states');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      toast.error(err?.response?.data?.message || t('state-detail.alerts.archiveError'));
    }
  };

  const handleDigitizeTreasury = async () => {
    if (!id || !canPublishDecree) return;
    try {
      setLoading(true);
      const res = await statesService.digitizeTreasury(id);
      toast.success(res.message || t('state-detail.alerts.digitizeSuccess'));
      loadData();
// eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      toast.error(err?.message || t('state-detail.alerts.digitizeError'));
      setLoading(false);
    }
  };


  const handleCreateDecree = async (title: string, content: string) => {
    if (!id) return;
    await statesService.createDecree(id, { title, content });
    const updated = await statesService.getDecrees(id);
    setDecrees(updated);
  };

  const handleVote = async (electionId: string, candidateId: string) => {
    await statesService.voteInElection(electionId, { candidateId });
    if (id) {
      const updated = await statesService.getElections('state', id);
      setElections(updated);
    }
  };

  const handleNominate = async (electionId: string, programText: string) => {
    await statesService.nominateCandidate(electionId, { programText });
    if (id) {
      const updated = await statesService.getElections('state', id);
      setElections(updated);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <Sidebar />
        <main className="content">
          <div className="state-detail-page">{t('state-detail.loading')}</div>
        </main>
      </div>
    );
  }

  if (!state) {
    return (
      <div className="page">
        <Sidebar />
        <main className="content">
          <div className="state-detail-page">
            {t('state-detail.notFound')}{' '}
            <button
              className="state-detail-page__back"
              onClick={() => navigate('/states')}
            >
              {t('state-detail.backList')}
            </button>
          </div>
        </main>
      </div>
    );
  }

  const stateCurrency = currencies.find((c) => c.stateId === state?.id);

  const calculateStatePower = () => {
    if (!state) return 0;
    const citizensCount = state.citizens?.length || 0;
    const activeSettlements =
      state.settlements?.filter((c) => (c.citizens?.length || 0) >= 1).length || 0;
    const taxRate = state.playerToCompanyTransferFee || 5;
    let taxCoefficient = 1.0;
    if (taxRate <= 10) {
      taxCoefficient = 1.0;
    } else if (taxRate <= 25) {
      taxCoefficient = 0.95;
    } else {
      taxCoefficient = 0.85;
    }

    let basePower = citizensCount * 10 + activeSettlements * 100;

    const currencyCreatedAt = stateCurrency?.createdAt || state.createdAt;
    if (currencyCreatedAt) {
      const ageInDays =
        (Date.now() - new Date(currencyCreatedAt).getTime()) /
        (1000 * 60 * 60 * 24);
      const ageWeeks = Math.floor(Math.max(0, ageInDays) / 7);
      basePower += ageWeeks * 50;
    }

    return Math.round(basePower * taxCoefficient);
  };

  return (
    <div className="page">
      <Sidebar />
      <main className="content">
        <div className="state-detail-page">
          <button
            className="state-detail-page__back"
            onClick={() => navigate('/states')}
          >
            {t('state-detail.backStates')}
          </button>

          <div className="state-detail-page__hero">
            <div className="state-detail-page__hero-main">
              <div className="state-detail-page__header-row">
                {state.flagUrl || state.coatOfArmsUrl ? (
                  <div className="state-detail-page__emblems">
                    {state.flagUrl && (
                      <img
                        src={state.flagUrl}
                        alt={`${state.name} flag`}
                        className="state-detail-page__flag"
                      />
                    )}
                    {state.coatOfArmsUrl && (
                      <img
                        src={state.coatOfArmsUrl}
                        alt={`${state.name} coat of arms`}
                        className="state-detail-page__flag"
                      />
                    )}
                  </div>
                ) : (
                  <div className="state-detail-page__emblems">
                    <div className="state-detail-page__flag-placeholder">
                      <span>🏰</span>
                    </div>
                  </div>
                )}
                <div className="state-detail-page__info">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '8px' }}>
                    <h1 className="state-detail-page__name" style={{ margin: 0, padding: 0 }}>
                      {state.name}
                    </h1>
                    {state.isArchived && (
                      <span style={{ fontSize: '0.6em', padding: '4px 8px', background: '#dc3545', color: '#fff', borderRadius: '4px', textTransform: 'uppercase', fontWeight: 600 }}>{t('state-detail.archived')}</span>
                    )}
                    <div style={{ display: 'flex', gap: '8px', marginLeft: 'auto' }}>
                      <button 
                        className="state-detail-page__icon-btn" 
                        title={t('stateDetailMissed.copyId')} 
                        onClick={() => {
                          navigator.clipboard.writeText(state.id);
                          toast.info(t('state-detail.alerts.idCopied'));
                        }}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                      </button>
                      {canPublishDecree && !state.isArchived && (
                        <>
                          <button 
                            className="state-detail-page__icon-btn state-detail-page__icon-btn--edit"
                            title={t('stateDetailMissed.editState')} 
                            onClick={() => setShowEditStateModal(true)}
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
                          </button>
                          <button 
                            className="state-detail-page__icon-btn state-detail-page__icon-btn--danger"
                            title={t('stateDetailMissed.archiveState')} 
                            onClick={handleDeleteState}
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  <p className="state-detail-page__desc">
                    {state.description || t('state-detail.descMissing')}
                  </p>
                </div>
              </div>

              <div className="state-detail-page__meta">
                {state.citizenshipName && (
                  <div className="state-detail-page__stat-pill">
                    <span>{t('state-detail.citizenship')}</span> <strong>{state.citizenshipName}</strong>
                  </div>
                )}
                <div className="state-detail-page__stat-pill">
                  <span>{t('state-detail.president')}</span>{' '}
                  {state.leaderUsername ? (
                    <strong
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <img
                        src={`https://minotar.net/helm/${state.leaderUsername}/20.png`}
                        alt=""
                        style={{
                          width: '18px',
                          height: '18px',
                          borderRadius: '4px',
                          imageRendering: 'pixelated',
                        }}
                      />
                      {state.leaderUsername}
                    </strong>
                  ) : (
                    <strong>{t('state-detail.presidentNone')}</strong>
                  )}
                </div>
                <div className="state-detail-page__stat-pill">
                  <span>{t('state-detail.settlements')}</span> <strong>{state.settlements?.length || 0}</strong>
                </div>
                <div className="state-detail-page__stat-pill">
                  <span>{t('state-detail.citizens')}</span> <strong>{state.citizens?.length || 0}</strong>
                </div>
                <div className="state-detail-page__stat-pill">
                  <span>{t('state-detail.taxes')}</span> <strong>{state.playerToPlayerTransferFee || 0}% / {state.playerToCompanyTransferFee || 5}%</strong>
                </div>
                <div className="stat-item" title={t('state-detail.powerTitle')}>
                  <span>{t('state-detail.power')}</span> <strong>{calculateStatePower()}{t('stateDetailMissed.powerUnit')}</strong>
                </div>
              </div>
            </div>

            <div className="state-detail-page__treasury-card">
              <div className="treasury-label">{t('state-detail.treasury.title')}</div>
              <div className="treasury-acc">
                {formatAccountNumber(state.treasuryAccountNumber, t)}
              </div>
              <div className="treasury-hint" style={{ marginBottom: (canPublishDecree || isTreasurer) ? '12px' : '0' }}>
                {state.treasuryAccountNumber ? t('state-detail.treasury.hintRegistered') : t('state-detail.treasury.hintUnregistered')}
              </div>
              {(canPublishDecree || isTreasurer) && (
                <button
                  className="economy-btn economy-btn--primary"
                  style={{ width: '100%', fontSize: '14px', padding: '8px 12px' }}
                  onClick={() => navigate(`/states/${id}/national-bank`)}
                >
                  {t('state-detail.treasury.btnBank')}
                </button>
              )}
            </div>
          </div>

          {/* State management panel (Leader/President only) */}
          {canPublishDecree && (
            <div className="state-dashboard">
              <h3 className="state-dashboard__title">
                {t('state-detail.dashboard.title')}
              </h3>
              <div className="state-dashboard__cards">
                <div className="state-dashboard__card">
                  <div>
                    <div className="card-title">{t('state-detail.dashboard.settlements.title')}</div>
                    <div className="card-subtitle">
                      {t('state-detail.dashboard.settlements.founded')}{state.settlements?.length || 0}
                    </div>
                  </div>
                  <button
                    className="card-action"
                    onClick={() => setShowCreateSettlementModal(true)}
                  >
                    {t('state-detail.dashboard.settlements.btn')}
                  </button>
                </div>

                <div className="state-dashboard__card">
                  <div>
                    <div className="card-title">{t('state-detail.dashboard.power.title')}</div>
                    <div className="card-subtitle">
                      {t('state-detail.dashboard.power.desc')}
                    </div>
                  </div>
                  <button
                    className="card-action card-action--danger"
                    onClick={handleResignPresident}
                  >
                    {t('state-detail.dashboard.power.btn')}
                  </button>
                </div>

                <div className="state-dashboard__card">
                  <div>
                    <div className="card-title">{t('state-detail.dashboard.bank.title')}</div>
                    <div className="card-subtitle">
                      {state.treasuryAccountNumber
                        ? t('state-detail.dashboard.bank.active', { account: state.treasuryAccountNumber })
                        : t('state-detail.dashboard.bank.inactive')}
                    </div>
                  </div>
                  {!state.treasuryAccountNumber ? (
                    <button
                      className="card-action"
                      onClick={() => setShowCreateBankModal(true)}
                    >
                      {t('state-detail.dashboard.bank.btn')}
                    </button>
                  ) : (
                    <div className="card-status-ok" style={{ color: '#10b981', fontWeight: 600 }}>
                      {t('state-detail.dashboard.bank.statusOk')}
                    </div>
                  )}
                </div>

                <div className="state-dashboard__card">
                  <div>
                    <div className="card-title">{t('state-detail.dashboard.currency.title')}</div>
                    <div className="card-subtitle">
                      {!state.treasuryAccountNumber
                        ? t('state-detail.dashboard.currency.noBank')
                        : stateCurrency
                          ? t('state-detail.dashboard.currency.active', { name: stateCurrency.name, code: stateCurrency.code })
                          : t('state-detail.dashboard.currency.inactive')}
                    </div>
                  </div>
                  {!state.treasuryAccountNumber ? (
                    <button
                      className="card-action card-action--disabled"
                      disabled
                    >
                      {t('state-detail.dashboard.currency.btnBank')}
                    </button>
                  ) : !stateCurrency ? (
                    <button
                      className="card-action"
                      onClick={() => setShowCreateCurrencyModal(true)}
                    >
                      {t('state-detail.dashboard.currency.btnCurrency')}
                    </button>
                  ) : (
                    <div className="card-status-ok" style={{ color: '#10b981', fontWeight: 600 }}>
                      {t('state-detail.dashboard.currency.statusOk', { code: stateCurrency.code })}
                    </div>
                  )}
                </div>

                <div className="state-dashboard__card">
                  <div>
                    <div className="card-title">{t('state-detail.dashboard.taxes.title')}</div>
                    <div className="card-subtitle">
                      {t('state-detail.dashboard.taxes.p2p')}{state.playerToPlayerTransferFee || 0}%<br/>
                      {t('state-detail.dashboard.taxes.p2c')}{state.playerToCompanyTransferFee || 5}%<br/>
                      {t('state-detail.dashboard.taxes.exchange')}{state.exchangeTradingFee || 2}%
                    </div>
                  </div>
                  <button
                    className="card-action"
                    onClick={() => setShowTaxModal(true)}
                  >
                    {t('state-detail.dashboard.taxes.btn')}
                  </button>
                </div>

                <div className="state-dashboard__card">
                  <div>
                    <div className="card-title">{t('state-detail.dashboard.roles.title')}</div>
                    <div className="card-subtitle">
                      {t('state-detail.dashboard.roles.treasurer')}{state.treasurerUsername || t('state-detail.dashboard.roles.unassigned')}<br />
                      {t('state-detail.dashboard.roles.voivode')}{state.voivodeUsername || t('state-detail.dashboard.roles.unassigned')}
                    </div>
                  </div>
                  <button
                    className="card-action"
                    onClick={() => setShowRolesModal(true)}
                  >
                    {t('state-detail.dashboard.roles.btn')}
                  </button>
                </div>
              </div>
            </div>
          )}

          {diplomacy.length > 0 && (
            <>
              <h3 className="state-detail-page__section-title">
                {t('state-detail.diplomacyTitle')}
              </h3>
              <div className="state-detail-page__diplomacy-grid">
                {diplomacy.map((d) => (
                  <div key={d.id} className="state-detail-page__diplomacy-item">
                    <DiplomacyBadge status={d.status} />
                  </div>
                ))}
              </div>
            </>
          )}

          {elections.length > 0 && (
            <>
              <h3 className="state-detail-page__section-title">
                {t('state-detail.electionsTitle')}
              </h3>
              {elections.map((el) => (
                <ElectionsWidget
                  key={el.id}
                  election={el}
                  onVote={(candId) => handleVote(el.id, candId)}
                  onNominate={(progText) => handleNominate(el.id, progText)}
                />
              ))}
            </>
          )}

          <div className="state-detail-page__section-title">
            <span>{t('state-detail.settlementsTitle')} ({state.settlements?.length || 0})</span>
            <button
              className="state-detail-page__btn"
              onClick={() => navigate(`/settlements?stateId=${state.id}`)}
            >
              {t('state-detail.allSettlementsBtn')}
            </button>
          </div>

          <div className="state-detail-page__settlements-grid">
            {state.settlements && state.settlements.length > 0 ? (
              state.settlements.map((settlement) => <SettlementCard key={settlement.id} settlement={settlement} />)
            ) : (
              <div className="state-detail-page__empty-card">
                <div className="empty-icon">🏙️</div>
                <div className="empty-text">
                  <strong>
                    {t('state-detail.settlementsEmpty.title')}
                  </strong>
                  <span>
                    {t('state-detail.settlementsEmpty.desc')}
                  </span>
                </div>
                {canPublishDecree && (
                  <button
                    className="empty-btn"
                    onClick={() => setShowCreateSettlementModal(true)}
                  >
                    {t('state-detail.settlementsEmpty.btn')}
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="state-detail-page__section-title">
            <span>
              {t('state-detail.citizensTitle')} ({state.citizens?.length || 0})
            </span>
          </div>

          <div className="state-detail-page__citizens-grid">
            {state.citizens && state.citizens.length > 0 ? (
              state.citizens.map((citizen) => {
                const isLeader =
                  state.leaderUsername &&
                  citizen.username.toLowerCase() ===
                    state.leaderUsername.toLowerCase();
                const isMe =
                  currentUsername &&
                  citizen.username.toLowerCase() ===
                    currentUsername.toLowerCase();

                return (
                  <div
                    key={citizen.id}
                    className={`state-citizen-card ${
                      isMe ? 'state-citizen-card--me' : ''
                    }`}
                  >
                    <img
                      src={`https://minotar.net/helm/${citizen.username}/48.png`}
                      alt={citizen.username}
                      className="state-citizen-card__avatar"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          'https://minotar.net/helm/MHF_Steve/48.png';
                      }}
                    />
                    <div className="state-citizen-card__info">
                      <div className="state-citizen-card__name">
                        {citizen.username}{' '}
                        {isMe && <span className="tag-me">{t('state-detail.citizensCard.me')}</span>}
                      </div>
                      <div
                        className={`state-citizen-card__role ${
                          isLeader ? 'state-citizen-card__role--leader' : ''
                        }`}
                      >
                        {isLeader ? t('state-detail.citizensCard.leader') : t('state-detail.citizensCard.citizen')}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="state-detail-page__empty-card">
                <div className="empty-icon">👥</div>
                <div className="empty-text">
                  <strong>
                    {t('state-detail.citizensEmpty.title')}
                  </strong>
                  <span>
                    {t('state-detail.citizensEmpty.desc')}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="state-detail-page__section-title">
            <span>
              {t('state-detail.goldReserve.title')}
            </span>
            {canPublishDecree && (
              <button
                className="state-detail-page__btn"
                onClick={handleDigitizeTreasury}
                style={{ marginLeft: 'auto', background: '#3b82f6', color: '#fff' }}
              >
                {t('state-detail.goldReserve.btn')}
              </button>
            )}
          </div>
          <div className="state-detail-page__treasury-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '16px', marginBottom: '32px' }}>
            {treasury.length > 0 ? (
              treasury.map((item) => {
                const info = getMinecraftItemInfo(item.minecraftItemId);
                return (
                  <div key={item.id} className="state-detail-page__treasury-item">
                    <div className="treasury-icon">{info ? info.icon : '📦'}</div>
                    <div className="treasury-info">
                      <div className="treasury-name">{info ? info.name : item.minecraftItemId}</div>
                      <div className="treasury-count">{t('state-detail.goldReserve.count')}<strong>{item.quantity}{t('state-detail.goldReserve.pcs')}</strong></div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="state-detail-page__empty-card" style={{ gridColumn: '1 / -1' }}>
                <div className="empty-icon">📦</div>
                <div className="empty-text">
                  <strong>{t('state-detail.goldReserve.emptyTitle')}</strong>
                  <span>{t('state-detail.goldReserve.emptyDesc')}</span>
                </div>
              </div>
            )}
          </div>

          <div className="state-detail-page__section-title">
            <span>{t('state-detail.currenciesTitle')} ({currencies.length})</span>
            <button
              className="state-detail-page__btn"
              onClick={() => navigate('/economy?tab=currencies')}
            >
              {t('state-detail.allCurrenciesBtn')}
            </button>
          </div>

          <div className="state-detail-page__currencies-grid">
            {currencies.length > 0 ? (
              currencies.map((curr) => (
                <div key={curr.id} className="state-currency-card">
                  <div>
                    <div className="state-currency-card__header">
                      <span className="code">{curr.code}</span>
                      <span className="name">{curr.name}</span>
                    </div>
                    <div className="state-currency-card__meta">
                      <div>
                        <span>{t('state-detail.currencyCard.rate')}</span>
                        <strong>{t('stateDetailMissed.exchangeRateInfo', { code: curr.code, rate: Number(curr.exchangeRate || 1).toFixed(4) })}</strong>
                      </div>
                      <div>
                        <span>{t('state-detail.currencyCard.issued')}</span>
                        <strong>{Number(curr.totalIssued || 0).toLocaleString('ru-RU')} {curr.code}</strong>
                      </div>
                      <div className="state-detail__currency-stat">
                        <span>{t('state-detail.currencyCard.power')}</span>
                        <strong>{calculateStatePower()}{t('stateDetailMissed.powerUnit')}</strong>
                      </div>
                    </div>
                  </div>
                  <button
                    className="state-currency-card__link-btn"
                    onClick={() => navigate('/economy?tab=currencies')}
                  >
                    {t('state-detail.currencyCard.btn')}
                  </button>
                </div>
              ))
            ) : (
              <div className="state-detail-page__empty-card">
                <div className="empty-icon">💰</div>
                <div className="empty-text">
                  <strong>{t('state-detail.currenciesEmpty.title')}</strong>
                  <span>
                    {t('state-detail.currenciesEmpty.desc')}
                  </span>
                </div>
                {canPublishDecree && (
                  <button
                    className="empty-btn"
                    onClick={() => setShowCreateCurrencyModal(true)}
                  >
                    {t('state-detail.currenciesEmpty.btn')}
                  </button>
                )}
              </div>
            )}
          </div>

          <h3 className="state-detail-page__section-title">
            {t('state-detail.decreesTitle')}
          </h3>
          <DecreesFeed
            decrees={decrees}
            canCreate={canPublishDecree}
            onCreateDecree={handleCreateDecree}
          />

          <div className="state-detail-page__section" style={{ marginTop: '30px' }}>
            <TerritoriesList ownerType="state" ownerId={state.id} />
          </div>

          {showCreateSettlementModal && (
            <CreateSettlementModal
              stateId={state.id}
              settlementTypes={settlementTypes}
              onClose={() => setShowCreateSettlementModal(false)}
              onCreated={loadData}
            />
          )}

          {showCreateCurrencyModal && (
            <CreateCurrencyModal
              stateId={state.id}
              onClose={() => setShowCreateCurrencyModal(false)}
              onCreated={loadData}
            />
          )}

          {showCreateBankModal && (
            <CreateBankModal
              stateId={state.id}
              stateName={state.name}
              onClose={() => setShowCreateBankModal(false)}
              onCreated={loadData}
            />
          )}

          {showTaxModal && (
            <StateTaxModal
              state={state}
              onClose={() => setShowTaxModal(false)}
              onSaved={loadData}
            />
          )}

          {showRolesModal && (
            <StateRolesModal
              state={state}
              onClose={() => setShowRolesModal(false)}
              onSaved={loadData}
            />
          )}

          {showEditStateModal && (
            <EditStateModal
              state={state}
              onClose={() => setShowEditStateModal(false)}
              onSave={handleEditState}
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default StateDetailPage;
