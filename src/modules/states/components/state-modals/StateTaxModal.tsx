import { FC, FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../../../shared/hooks/use-toast.hook';
import { getErrorMessage } from '../../../../shared/utils/error.util';
import { statesService } from '../../services/states.service';
import { IState } from '../../types/states.types';

interface StateTaxModalProps {
  state: IState;
  onClose: () => void;
  onSaved: () => void;
}

export const StateTaxModal: FC<StateTaxModalProps> = ({
  state,
  onClose,
  onSaved,
}) => {
  const { t } = useTranslation('states');
  const toast = useToast();
  const [playerToPlayerTax, setPlayerToPlayerTax] = useState(
    String(state.playerToPlayerTransferFee || 0)
  );
  const [playerToCompanyTax, setPlayerToCompanyTax] = useState(
    String(state.playerToCompanyTransferFee || 5)
  );
  const [exchangeFee, setExchangeFee] = useState(
    String(state.exchangeTradingFee || 2)
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const p2p = parseFloat(playerToPlayerTax);
      const p2c = parseFloat(playerToCompanyTax);
      const ex = parseFloat(exchangeFee);
      if (
        isNaN(p2p) || p2p < 0 || p2p > 100 ||
        isNaN(p2c) || p2c < 0 || p2c > 100 ||
        isNaN(ex) || ex < 0 || ex > 100
      ) {
        toast.warning(t('state-detail.alerts.taxInvalid'));
        return;
      }
      await statesService.updateState(state.id, {
        playerToPlayerTransferFee: p2p,
        playerToCompanyTransferFee: p2c,
        exchangeTradingFee: ex,
      });
      onClose();
      toast.success(t('state-detail.alerts.taxSuccess'));
      onSaved();
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, t('state-detail.alerts.taxError')));
    }
  };

  return (
    <div className="economy-modal-overlay">
      <div className="economy-modal">
        <h3 className="modal-title">{t('state-detail.modals.tax.title')}</h3>
        <form onSubmit={handleSubmit} className="modal-form">
          <label>
            <span>{t('state-detail.modals.tax.p2pLabel')}</span>
            <input
              type="number"
              value={playerToPlayerTax}
              onChange={(e) => setPlayerToPlayerTax(e.target.value)}
              placeholder="0"
              min="0"
              max="100"
              step="0.1"
              required
            />
          </label>
          <label>
            <span>{t('state-detail.modals.tax.p2cLabel')}</span>
            <input
              type="number"
              value={playerToCompanyTax}
              onChange={(e) => setPlayerToCompanyTax(e.target.value)}
              placeholder="5"
              min="0"
              max="100"
              step="0.1"
              required
            />
          </label>
          <label>
            <span>{t('state-detail.modals.tax.exchangeLabel')}</span>
            <input
              type="number"
              value={exchangeFee}
              onChange={(e) => setExchangeFee(e.target.value)}
              placeholder="2"
              min="0"
              max="100"
              step="0.1"
              required
            />
          </label>
          <div className="modal-actions">
            <button
              type="button"
              onClick={onClose}
              className="economy-btn economy-btn--secondary"
            >
              {t('state-detail.modals.tax.cancelBtn')}
            </button>
            <button
              type="submit"
              className="economy-btn economy-btn--primary"
            >
              {t('state-detail.modals.tax.submitBtn')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
