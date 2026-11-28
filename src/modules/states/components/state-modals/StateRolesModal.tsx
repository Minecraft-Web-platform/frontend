import { FC, FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../../../shared/hooks/use-toast.hook';
import { getErrorMessage } from '../../../../shared/utils/error.util';
import { statesService } from '../../services/states.service';
import { IState } from '../../types/states.types';

interface StateRolesModalProps {
  state: IState;
  onClose: () => void;
  onSaved: () => void;
}

export const StateRolesModal: FC<StateRolesModalProps> = ({
  state,
  onClose,
  onSaved,
}) => {
  const { t } = useTranslation('states');
  const toast = useToast();
  const [treasurer, setTreasurer] = useState(state.treasurerUsername || '');
  const [voivode, setVoivode] = useState(state.voivodeUsername || '');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await statesService.assignRoles(state.id, {
        treasurerUsername: treasurer || undefined,
        voivodeUsername: voivode || undefined,
      });
      onClose();
      toast.success(t('state-detail.alerts.rolesSuccess'));
      onSaved();
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, t('state-detail.alerts.rolesError')));
    }
  };

  return (
    <div className="economy-modal-overlay">
      <div className="economy-modal">
        <h3 className="modal-title">{t('state-detail.modals.roles.title')}</h3>
        <form onSubmit={handleSubmit} className="modal-form">
          <label>
            <span>{t('state-detail.modals.roles.treasurerLabel')}</span>
            <select
              value={treasurer}
              onChange={(e) => setTreasurer(e.target.value)}
            >
              <option value="">{t('state-detail.modals.roles.unassign')}</option>
              {state.citizens
                ?.filter(
                  (c) =>
                    c.username !== state.leaderUsername &&
                    (c.username === treasurer || c.username !== voivode)
                )
                .map((c) => (
                  <option key={c.id} value={c.username}>
                    {c.username}
                  </option>
                ))}
            </select>
          </label>
          <label>
            <span>{t('state-detail.modals.roles.voivodeLabel')}</span>
            <select
              value={voivode}
              onChange={(e) => setVoivode(e.target.value)}
            >
              <option value="">{t('state-detail.modals.roles.unassign')}</option>
              {state.citizens
                ?.filter(
                  (c) =>
                    c.username !== state.leaderUsername &&
                    (c.username === voivode || c.username !== treasurer)
                )
                .map((c) => (
                  <option key={c.id} value={c.username}>
                    {c.username}
                  </option>
                ))}
            </select>
          </label>
          <div className="modal-actions">
            <button
              type="button"
              onClick={onClose}
              className="economy-btn economy-btn--secondary"
            >
              {t('state-detail.modals.roles.cancelBtn')}
            </button>
            <button
              type="submit"
              className="economy-btn economy-btn--primary"
            >
              {t('state-detail.modals.roles.submitBtn')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
