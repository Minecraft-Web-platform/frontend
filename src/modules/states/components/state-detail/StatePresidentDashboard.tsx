import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { ICurrency } from '../../../economy/types/economy.types';
import { IState } from '../../types/states.types';

interface StatePresidentDashboardProps {
  state: IState;
  stateCurrency?: ICurrency;
  onOpenCreateSettlement: () => void;
  onResignPresident: () => void;
  onOpenCreateBank: () => void;
  onOpenCreateCurrency: () => void;
  onOpenTaxModal: () => void;
  onOpenRolesModal: () => void;
}

export const StatePresidentDashboard: FC<StatePresidentDashboardProps> = ({
  state,
  stateCurrency,
  onOpenCreateSettlement,
  onResignPresident,
  onOpenCreateBank,
  onOpenCreateCurrency,
  onOpenTaxModal,
  onOpenRolesModal,
}) => {
  const { t } = useTranslation('states');

  return (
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
            onClick={onOpenCreateSettlement}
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
            onClick={onResignPresident}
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
              onClick={onOpenCreateBank}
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
                  ? t('state-detail.dashboard.currency.active', {
                      name: stateCurrency.name,
                      code: stateCurrency.code,
                    })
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
              onClick={onOpenCreateCurrency}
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
              {t('state-detail.dashboard.taxes.p2p')}{state.playerToPlayerTransferFee || 0}%<br />
              {t('state-detail.dashboard.taxes.p2c')}{state.playerToCompanyTransferFee || 5}%<br />
              {t('state-detail.dashboard.taxes.exchange')}{state.exchangeTradingFee || 2}%
            </div>
          </div>
          <button
            className="card-action"
            onClick={onOpenTaxModal}
          >
            {t('state-detail.dashboard.taxes.btn')}
          </button>
        </div>

        <div className="state-dashboard__card">
          <div>
            <div className="card-title">{t('state-detail.dashboard.roles.title')}</div>
            <div className="card-subtitle">
              {t('state-detail.dashboard.roles.treasurer')}
              {state.treasurerUsername || t('state-detail.dashboard.roles.unassigned')}<br />
              {t('state-detail.dashboard.roles.voivode')}
              {state.voivodeUsername || t('state-detail.dashboard.roles.unassigned')}
            </div>
          </div>
          <button
            className="card-action"
            onClick={onOpenRolesModal}
          >
            {t('state-detail.dashboard.roles.btn')}
          </button>
        </div>
      </div>
    </div>
  );
};
