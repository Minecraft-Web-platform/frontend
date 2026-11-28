import useSWR from 'swr';
import { economyService } from '../../economy/services/economy.service';
import { statesService } from '../services/states.service';

export const STATES_KEYS = {
  all: 'states/all',
  detail: (id: string) => `states/detail/${id}`,
  settlements: (stateId?: string) =>
    stateId ? `settlements?stateId=${stateId}` : 'settlements/all',
  settlementDetail: (id: string) => `settlements/detail/${id}`,
  settlementTypes: 'settlements/types',
  territories: 'states/territories',
  nationalBank: (stateId: string) => `states/national-bank/${stateId}`,
};

export const useStatesList = () => {
  return useSWR(STATES_KEYS.all, () => statesService.getStates());
};

export const useStateDetail = (id: string | undefined) => {
  return useSWR(
    id ? STATES_KEYS.detail(id) : null,
    async () => {
      const [
        state,
        decrees,
        diplomacy,
        elections,
        currencies,
        treasury,
        settlementTypes,
      ] = await Promise.all([
        statesService.getStateById(id!),
        statesService.getDecrees(id!),
        statesService.getDiplomacy(id!),
        statesService.getElections('state', id!),
        economyService.getAllCurrencies(),
        statesService.getStateTreasury(id!).catch(() => []),
        statesService.getSettlementTypes().catch(() => []),
      ]);
      return {
        state,
        decrees,
        diplomacy,
        elections,
        currencies,
        treasury,
        settlementTypes,
      };
    },
  );
};

export const useSettlementsList = (stateId?: string) => {
  return useSWR(
    STATES_KEYS.settlements(stateId),
    async () => {
      const [settlements, states, settlementTypes] = await Promise.all([
        statesService.getSettlements(stateId),
        statesService.getStates(),
        statesService.getSettlementTypes().catch(() => []),
      ]);
      return { settlements, states, settlementTypes };
    },
  );
};

export const useSettlementDetail = (id: string | undefined) => {
  return useSWR(
    id ? STATES_KEYS.settlementDetail(id) : null,
    async () => {
      const [settlement, requests, elections] = await Promise.all([
        statesService.getSettlementById(id!),
        statesService.getRequests(id!),
        statesService.getElections('settlement', id!),
      ]);
      return { settlement, requests, elections };
    },
  );
};

export const useNationalBank = (
  stateId: string | undefined,
  currentUsername: string | null,
  isAdmin: boolean,
) => {
  return useSWR(
    stateId && currentUsername ? STATES_KEYS.nationalBank(stateId) : null,
    async () => {
      const stateData = await statesService.getStateById(stateId!);
      const userIsPresident =
        stateData.leaderUsername?.toLowerCase() === currentUsername!.toLowerCase();
      const userIsTreasurer =
        stateData.treasurerUsername?.toLowerCase() === currentUsername!.toLowerCase();

      if (!userIsPresident && !userIsTreasurer && !isAdmin) {
        return {
          state: stateData,
          accessDenied: true as const,
          treasuryAccount: null,
          ipoRequests: [],
        };
      }

      const [allCurrencies, ipoRequests] = await Promise.all([
        economyService.getAllCurrencies(),
        economyService.getIpoRequests(stateData.id).catch(() => []),
      ]);
      const stateCurr = allCurrencies.find((c) => c.stateId === stateData.id);

      let treasuryAccount = null;
      if (stateCurr && stateData.treasuryAccountNumber) {
        const { accounts } = await economyService.getMyAccounts();
        treasuryAccount =
          accounts.find((acc) => acc.accountNumber === stateData.treasuryAccountNumber) ||
          null;
      }

      return {
        state: stateData,
        accessDenied: false as const,
        treasuryAccount,
        ipoRequests,
      };
    },
  );
};

export const useTerritories = () => {
  return useSWR(STATES_KEYS.territories, () => statesService.getTerritories());
};
