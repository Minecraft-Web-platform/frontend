import {  } from 'axios';
import { FC, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import './settlement-detail.page.scss';
import {
  ICitizenshipRequest,
  ISettlement,
  IElection,
  ICreateSettlementRequest,
} from '../../types/states.types';
import { statesService } from '../../services/states.service';
import CitizenshipRequestsModal from '../../components/citizenship-requests-modal/citizenship-requests-modal.component';
import ElectionsWidget from '../../components/elections-widget/elections-widget.component';
import { EditSettlementModal } from '../../components/edit-settlement-modal/EditSettlementModal';
import { SettlementCitizensSection } from '../../components/settlement-detail/SettlementCitizensSection';
import { SettlementImagesSection } from '../../components/settlement-detail/SettlementImagesSection';
import { SettlementPassportCard } from '../../components/settlement-detail/SettlementPassportCard';
import StreetsManager from '../../components/streets-manager/streets-manager.component';
import { TerritoriesList } from '../../components/territories-list/TerritoriesList';
import useAuthStore from '../../../../store/auth.store';
import { useMe } from '../../../../shared/hooks/use-me.hook';
import { useToast } from '../../../../shared/hooks/use-toast.hook';
import Sidebar from '../../../../shared/ui/sidebar/sidebar.component';
import { useTranslation } from 'react-i18next';


const SettlementDetailPage: FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [settlement, setSettlement] = useState<ISettlement | null>(null);
  const [requests, setRequests] = useState<ICitizenshipRequest[]>([]);
  const [elections, setElections] = useState<IElection[]>([]);
  const [loading, setLoading] = useState(true);
  const [showRequestsModal, setShowRequestsModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [applying, setApplying] = useState(false);
  const { t } = useTranslation('states');
  const toast = useToast();

  const isAdmin = useAuthStore(state => state.isAdmin);
  const { data: me } = useMe();
  const currentUsername = me?.username ?? null;

  const isMayor =
    Boolean(settlement?.mayorUsername) &&
    Boolean(currentUsername) &&
    settlement?.mayorUsername?.toLowerCase() === currentUsername?.toLowerCase();

  const isStatePresident =
    Boolean(settlement?.state?.leaderUsername) &&
    Boolean(currentUsername) &&
    settlement?.state?.leaderUsername?.toLowerCase() === currentUsername?.toLowerCase();

  const isMayorOrAdmin = Boolean(isMayor) || isAdmin || isStatePresident;

  const isCitizenOfThisSettlement =
    Boolean(currentUsername) &&
    Boolean(
      settlement?.citizens?.some(
        (c) => c.username.toLowerCase() === currentUsername?.toLowerCase(),
      ),
    );

  const loadData = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [settlementData, requestsData, electionsData] = await Promise.all([
        statesService.getSettlementById(id),
        statesService.getRequests(id),
        statesService.getElections('settlement', id),
      ]);
      setSettlement(settlementData);
      setRequests(requestsData);
      setElections(electionsData);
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

  const handleApplyForCitizenship = async () => {
    if (!id) return;
    setApplying(true);
    try {
      await statesService.createRequest(id, { settlementId: id });
      toast.success(t('settlementDetail.alerts.applySuccess'));
      await loadData();
// eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      console.error(err);
      const msg = err?.response?.data?.message || t('settlementDetail.alerts.applyError');
      toast.error(msg);
    } finally {
      setApplying(false);
    }
  };

  const handleLeaveSettlement = async () => {
    if (!id) return;
    if (!window.confirm(t('settlementDetail.alerts.confirmLeave'))) return;
    setApplying(true);
    try {
      await statesService.leaveSettlement(id);
      toast.success(t('settlementDetail.alerts.leaveSuccess'));
      await loadData();
// eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      console.error(err);
      const msg = err?.response?.data?.message || t('settlementDetail.alerts.leaveError');
      toast.error(msg);
    } finally {
      setApplying(false);
    }
  };

  const handleEditSettlement = async (data: Partial<ICreateSettlementRequest> & { images?: string[] }) => {
    if (!id) return;
    try {
      await statesService.updateSettlement(id, data);
      await loadData();
// eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      console.error(err);
      throw err; // throw so the modal can handle it
    }
  };

  const handleDeleteSettlement = async () => {
    if (!id) return;
    if (!window.confirm(t('settlementDetail.alerts.confirmDelete'))) return;
    try {
      await statesService.deleteSettlement(id);
      navigate('/states');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      console.error(err);
      toast.error(err?.response?.data?.message || t('settlementDetail.alerts.deleteError'));
    }
  };

  const handleResignMayor = async () => {
    if (!id) return;
    if (!window.confirm(t('settlementDetail.alerts.confirmResign'))) return;
    try {
      await statesService.resignMayor(id);
      await loadData();
// eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      console.error(err);
      toast.error(err?.response?.data?.message || t('settlementDetail.alerts.resignError'));
    }
  };

  const handleSetCapital = async () => {
    if (!id) return;
    if (!window.confirm(t('settlementDetail.alerts.confirmCapital'))) return;
    try {
      await statesService.setCapital(id);
      toast.success(t('settlementDetail.alerts.capitalSuccess'));
      await loadData();
// eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      console.error(err);
      toast.error(err?.response?.data?.message || t('settlementDetail.alerts.capitalError'));
    }
  };


  const handleReviewRequest = async (requestId: string, status: 'approved' | 'rejected') => {
    if (!id) return;
    await statesService.reviewRequest(id, requestId, { status });
    await loadData();
  };

  const handleVote = async (electionId: string, candidateId: string) => {
    await statesService.voteInElection(electionId, { candidateId });
    if (id) {
      const updated = await statesService.getElections('settlement', id);
      setElections(updated);
    }
  };

  const handleNominate = async (electionId: string, programText: string) => {
    await statesService.nominateCandidate(electionId, { programText });
    if (id) {
      const updated = await statesService.getElections('settlement', id);
      setElections(updated);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <Sidebar />
        <main className="content">
          <div className="settlement-detail-page">{t('settlementDetail.loading')}</div>
        </main>
      </div>
    );
  }

  if (!settlement) {
    return (
      <div className="page">
        <Sidebar />
        <main className="content">
          <div className="settlement-detail-page">
            {t('settlementDetail.notFound')}{' '}
            <button
              className="settlement-detail-page__back"
              onClick={() => navigate('/settlements')}
            >
              {t('settlementDetail.backToList')}
            </button>
          </div>
        </main>
      </div>
    );
  }

  const pendingCount = requests.filter((r) => r.status === 'pending').length;

  return (
    <div className="page">
      <Sidebar />
      <main className="content">
        <div className="settlement-detail-page">
          <button
            className="settlement-detail-page__back"
            onClick={() => {
              const targetStateId = settlement?.stateId || settlement?.state?.id;
              if (targetStateId) {
                navigate(`/settlements?stateId=${targetStateId}`);
              } else {
                navigate('/settlements');
              }
            }}
          >
            {t('settlementDetail.backToStatesList')} {settlement?.state?.name ? `(${settlement.state.name})` : ''}
          </button>

          <div className="settlement-detail-page__hero">
            <div className="settlement-detail-page__hero-main">
              <div className="settlement-detail-page__header-row">
                <div className="settlement-detail-page__emblem-wrap">
                  {settlement.flagUrl ? (
                    <img
                      src={settlement.flagUrl}
                      alt={`${settlement.name} flag`}
                      className="settlement-detail-page__flag"
                    />
                  ) : (
                    <div className="settlement-detail-page__flag-placeholder">
                      <span>🏛️</span>
                    </div>
                  )}
                </div>

                <div className="settlement-detail-page__info">
                  <h1 className="settlement-detail-page__title">
                    {settlement.name}
                    {settlement.status === 'capital' && (
                      <span style={{marginLeft: '12px', fontSize: '14px', padding: '4px 10px', background: '#fef3c7', color: '#92400e', border: '1px solid #fde68a', borderRadius: '14px', verticalAlign: 'middle', textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.5px'}}>{t('settlementDetail.capitalBadge')}</span>
                    )}
                    {settlement.status === 'rural' && (
                      <span style={{marginLeft: '12px', fontSize: '14px', padding: '4px 10px', background: '#dcfce7', color: '#166534', border: '1px solid #bbf7d0', borderRadius: '14px', verticalAlign: 'middle', textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.5px'}}>{t('settlementDetail.ruralBadge')}</span>
                    )}
                  </h1>
                  <p className="settlement-detail-page__desc">
                    {settlement.description || t('settlementDetail.noDesc')}
                  </p>
                </div>
              </div>

              <div className="settlement-detail-page__meta">
                <div className="settlement-detail-page__stat-pill">
                  <span>{t('settlementDetail.mayor')}</span>{' '}
                  <strong>{settlement.mayorUsername || t('settlementDetail.vacant')}</strong>
                </div>
                {settlement.state ? (
                  <div
                    className="settlement-detail-page__stat-pill settlement-detail-page__stat-pill--state"
                    onClick={() => navigate(`/states/${settlement.state?.id}`)}
                  >
                    <span>{t('settlementDetail.state')}</span>{' '}
                    <strong>{settlement.state.name} →</strong>
                  </div>
                ) : (
                  <div className="settlement-detail-page__stat-pill">
                    <span>{t('settlementDetail.state')}</span> <strong>{t('settlementDetail.independent')}</strong>
                  </div>
                )}
                <div className="settlement-detail-page__stat-pill">
                  <span>{t('settlementDetail.population')}</span>{' '}
                  <strong>{t('settlementDetail.citizensCount', { count: settlement.citizens?.length || 0 })}</strong>
                </div>
                <div
                  className="settlement-detail-page__stat-pill settlement-detail-page__stat-pill--power"
                >
                  <span>{t('settlementDetail.powerContribution')}</span>{' '}
                  <strong>
                    {(settlement.citizens?.length || 0) >= 1
                      ? t('settlementDetail.powerValue')
                      : t('settlementDetail.zeroPower')}
                  </strong>
                </div>
              </div>

              <div className="settlement-detail-page__actions">
                {isCitizenOfThisSettlement ? (
                  <>
                    <button
                      className="settlement-detail-page__btn settlement-detail-page__btn--resident"
                      disabled
                    >
                      {t('settlementDetail.buttons.isResident')}
                    </button>
                    {!isMayor ? (
                      <button
                        className="settlement-detail-page__btn settlement-detail-page__btn--danger"
                        onClick={handleLeaveSettlement}
                        disabled={applying}
                      >
                        {t('settlementDetail.buttons.leave')}
                      </button>
                    ) : (
                      <button
                        className="settlement-detail-page__btn settlement-detail-page__btn--danger"
                        disabled
                      >
                        {t('settlementDetail.buttons.leave')}
                      </button>
                    )}
                  </>
                ) : (
                  <button
                    className="settlement-detail-page__btn settlement-detail-page__btn--primary"
                    onClick={handleApplyForCitizenship}
                    disabled={applying}
                  >
                    <span>🏠</span>{' '}
                    {applying
                      ? t('settlementDetail.buttons.applying')
                      : t('settlementDetail.buttons.apply')}
                  </button>
                )}
                {isMayorOrAdmin && (
                  <>
                    {currentUsername === settlement.mayorUsername?.toLowerCase() && (
                      <button
                        className="settlement-detail-page__btn settlement-detail-page__btn--danger"
                        onClick={handleResignMayor}
                      >
                        {t('settlementDetail.buttons.resignMayor')}
                      </button>
                    )}
                    <button
                      className="settlement-detail-page__btn settlement-detail-page__btn--primary"
                      onClick={() => setShowEditModal(true)}
                    >
                      {t('settlementDetail.buttons.edit')}
                    </button>
                    <button
                      className="settlement-detail-page__btn settlement-detail-page__btn--secondary"
                      onClick={() => setShowRequestsModal(true)}
                    >
                      {t('settlementDetail.buttons.requests', { count: pendingCount })}
                    </button>
                    {settlement.status !== 'capital' && (
                      <button
                        className="settlement-detail-page__btn settlement-detail-page__btn--primary"
                        onClick={handleSetCapital}
                      >
                        {t('settlementDetail.buttons.setCapital')}
                      </button>
                    )}
                    <button
                      className="settlement-detail-page__btn settlement-detail-page__btn--danger"
                      onClick={handleDeleteSettlement}
                    >
                      {t('settlementDetail.buttons.delete')}
                    </button>
                  </>
                )}
              </div>
            </div>

            <SettlementPassportCard settlement={settlement} />
          </div>

          <SettlementImagesSection images={settlement.images} />

          {elections.length > 0 && (
            <div className="settlement-detail-page__section">
              <h2 className="settlement-detail-page__section-title">
                {t('settlementDetail.elections.title')}
              </h2>
              <div className="settlement-detail-page__elections-list">
                {elections.map((el) => (
                  <ElectionsWidget
                    key={el.id}
                    election={el}
                    onVote={(candId) => handleVote(el.id, candId)}
                    onNominate={(progText) => handleNominate(el.id, progText)}
                  />
                ))}
              </div>
            </div>
          )}

          <SettlementCitizensSection
            citizens={settlement.citizens}
            mayorUsername={settlement.mayorUsername}
            currentUsername={currentUsername}
          />

          <StreetsManager settlementId={settlement.id} isMayorOrAdmin={isMayorOrAdmin} />

          <div className="settlement-detail-page__section">
            <TerritoriesList ownerType="settlement" ownerId={settlement.id} />
          </div>

          {showRequestsModal && (
            <CitizenshipRequestsModal
              requests={requests}
              onClose={() => setShowRequestsModal(false)}
              onReview={handleReviewRequest}
            />
          )}

          {showEditModal && (
            <EditSettlementModal
              settlement={settlement}
              onClose={() => setShowEditModal(false)}
              onSave={handleEditSettlement}
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default SettlementDetailPage;
