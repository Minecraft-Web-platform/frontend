import { FC, FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../../../shared/hooks/use-toast.hook';
import { statesService } from '../../services/states.service';
import { ISettlementType } from '../../types/states.types';

interface CreateSettlementModalProps {
  stateId: string;
  settlementTypes: ISettlementType[];
  onClose: () => void;
  onCreated: () => void;
}

export const CreateSettlementModal: FC<CreateSettlementModalProps> = ({
  stateId,
  settlementTypes,
  onClose,
  onCreated,
}) => {
  const { t } = useTranslation('states');
  const toast = useToast();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'capital' | 'settlement' | 'rural'>('settlement');
  const [centerX, setCenterX] = useState('');
  const [centerZ, setCenterZ] = useState('');
  const [subTypeId, setSubTypeId] = useState('');
  const [showProposeTypeModal, setShowProposeTypeModal] = useState(false);
  const [newTypeName, setNewTypeName] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await statesService.createSettlement({
        stateId,
        name,
        description,
        status,
        centerX: centerX ? parseInt(centerX, 10) : undefined,
        centerZ: centerZ ? parseInt(centerZ, 10) : undefined,
        ruralSubTypeId: status === 'rural' ? subTypeId : undefined,
      });
      onClose();
      onCreated();
// eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || t('state-detail.alerts.settlementError'));
    }
  };

  const handleProposeType = async (e: FormEvent) => {
    e.preventDefault();
    if (!newTypeName.trim()) return;
    try {
      await statesService.proposeSettlementType(newTypeName);
      toast.success(t('state-detail.alerts.proposeSuccess'));
      setShowProposeTypeModal(false);
      setNewTypeName('');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || t('state-detail.alerts.proposeError'));
    }
  };

  return (
    <>
      <div className="economy-modal-overlay">
        <div className="economy-modal">
          <h3 className="modal-title">{t('state-detail.modals.settlement.title')}</h3>
          <form onSubmit={handleSubmit} className="modal-form">
            <label>
              <span>{t('state-detail.modals.settlement.nameLabel')}</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('state-detail.modals.settlement.namePlaceholder')}
                required
              />
            </label>
            <label>
              <span>{t('state-detail.modals.settlement.descLabel')}</span>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t('state-detail.modals.settlement.descPlaceholder')}
              />
            </label>

            <div style={{ display: 'flex', gap: '10px' }}>
              <label style={{ flex: 1 }}>
                <span>{t('state-detail.modals.settlement.xLabel')}</span>
                <input
                  type="number"
                  value={centerX}
                  onChange={(e) => setCenterX(e.target.value)}
                  placeholder="0"
                />
              </label>
              <label style={{ flex: 1 }}>
                <span>{t('state-detail.modals.settlement.zLabel')}</span>
                <input
                  type="number"
                  value={centerZ}
                  onChange={(e) => setCenterZ(e.target.value)}
                  placeholder="0"
                />
              </label>
            </div>

            <label>
              <span>{t('state-detail.modals.settlement.statusLabel')}</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'capital' | 'settlement' | 'rural')}
                required
              >
                <option value="settlement">{t('state-detail.modals.settlement.statusOpts.settlement')}</option>
                <option value="rural">{t('state-detail.modals.settlement.statusOpts.rural')}</option>
              </select>
            </label>

            {status === 'rural' && (
              <label>
                <span>{t('state-detail.modals.settlement.subTypeLabel')}</span>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <select
                    value={subTypeId}
                    onChange={(e) => setSubTypeId(e.target.value)}
                    style={{ flex: 1 }}
                  >
                    <option value="">{t('state-detail.modals.settlement.subTypePlaceholder')}</option>
                    {settlementTypes.map((type) => (
                      <option key={type.id} value={type.id}>{type.name}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setShowProposeTypeModal(true)}
                    className="economy-btn economy-btn--secondary"
                    style={{ padding: '0 10px', whiteSpace: 'nowrap' }}
                  >
                    {t('state-detail.modals.settlement.proposeBtn')}
                  </button>
                </div>
              </label>
            )}

            <div className="modal-actions">
              <button
                type="button"
                onClick={onClose}
                className="economy-btn economy-btn--secondary"
              >
                {t('state-detail.modals.settlement.cancelBtn')}
              </button>
              <button
                type="submit"
                className="economy-btn economy-btn--primary"
              >
                {t('state-detail.modals.settlement.submitBtn')}
              </button>
            </div>
          </form>
        </div>
      </div>

      {showProposeTypeModal && (
        <div className="economy-modal-overlay" style={{ zIndex: 1100 }}>
          <div className="economy-modal" style={{ maxWidth: '400px' }}>
            <h3 className="modal-title">{t('state-detail.modals.propose.title')}</h3>
            <p style={{ marginBottom: '15px', fontSize: '14px', color: '#666' }}>
              {t('state-detail.modals.propose.desc')}
            </p>
            <form onSubmit={handleProposeType} className="modal-form">
              <label>
                <span>{t('state-detail.modals.propose.nameLabel')}</span>
                <input
                  type="text"
                  value={newTypeName}
                  onChange={(e) => setNewTypeName(e.target.value)}
                  placeholder={t('state-detail.modals.propose.namePlaceholder')}
                  required
                  minLength={3}
                />
              </label>
              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setShowProposeTypeModal(false)}
                  className="economy-btn economy-btn--secondary"
                >
                  {t('state-detail.modals.propose.cancelBtn')}
                </button>
                <button type="submit" className="economy-btn economy-btn--primary">
                  {t('state-detail.modals.propose.submitBtn')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
