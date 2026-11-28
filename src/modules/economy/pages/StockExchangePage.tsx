import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMe } from '../../../shared/hooks/use-me.hook';
import Sidebar from '../../../shared/ui/sidebar/sidebar.component';
import { ChangePriceModal } from '../components/ChangePriceModal';
import { ExchangeListGrid } from '../components/exchange/ExchangeListGrid';
import { PortfolioValueBadge } from '../components/exchange/PortfolioValueBadge';
import {
  TradeSharesModal,
  type TradeProfileOption,
} from '../components/exchange/TradeSharesModal';
import { MarketTab } from '../components/MarketTab';
import { PortfolioTab } from '../components/PortfolioTab';
import {
  useCurrencies,
  useMyCompanies,
  useMyPortfolio,
  usePublicCompanies,
  useStates,
} from '../hooks/useEconomyData';
import '../economy-shared.scss';

export const StockExchangePage: React.FC<{ embedded?: boolean }> = ({
  embedded = false,
}) => {
  const [activeTab, setActiveTab] = useState<'market' | 'portfolio'>('market');
  const [buyCompanyId, setBuyCompanyId] = useState<string | null>(null);
  const [sellCompanyId, setSellCompanyId] = useState<string | null>(null);
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null);
  const [changePriceCompanyId, setChangePriceCompanyId] = useState<string | null>(null);
  const [selectedExchangeId, setSelectedExchangeId] = useState<string | null>(null);

  const { t } = useTranslation('economy');
  const { data: me } = useMe();
  const currentUsername = me?.username?.toLowerCase() ?? '';

  const {
    data: companies = [],
    isLoading: loadingCompanies,
    error: compError,
    mutate: mutateCompanies,
  } = usePublicCompanies();
  const {
    data: portfolio = [],
    isLoading: loadingPortfolio,
    mutate: mutatePortfolio,
  } = useMyPortfolio();
  const { data: statesList = [] } = useStates();
  const { data: myCompanies = [] } = useMyCompanies();
  const { data: currencies = [] } = useCurrencies();

  const loading = loadingCompanies || loadingPortfolio;
  const error = compError ? (compError as Error).message : null;

  const reloadData = () => {
    mutateCompanies();
    mutatePortfolio();
  };

  useEffect(() => {
    if (companies.length > 0 && !selectedCompanyId && selectedExchangeId) {
      const publicCompanies = companies.filter(
        (c) => c.isPublic && c.exchangeStateId === selectedExchangeId
      );
      if (publicCompanies.length > 0) {
        setSelectedCompanyId(publicCompanies[0].id);
      }
    }
  }, [companies, selectedCompanyId, selectedExchangeId]);

  const buyerProfiles: TradeProfileOption[] = [
    { type: 'player', id: currentUsername, label: t('exchange.personalAccount') },
  ];

  statesList.forEach((st) => {
    const isTreasurer = st.treasurerUsername?.toLowerCase() === currentUsername;
    const isLeader = st.leaderUsername?.toLowerCase() === currentUsername;
    if (isTreasurer || isLeader) {
      buyerProfiles.push({
        type: 'state',
        id: st.id,
        label: t('exchange.treasuryState', { state: st.name }),
      });
    }
  });

  myCompanies.forEach((comp) => {
    if (comp.ownerUsername?.toLowerCase() === currentUsername) {
      buyerProfiles.push({
        type: 'company',
        id: comp.id,
        label: t('exchange.companyAccount', { company: comp.name }),
      });
    }
  });

  const getCurrencyCode = (company?: { exchangeStateId?: string | null }) => {
    if (!company?.exchangeStateId) return t('exchange.unit');
    return (
      currencies.find((curr) => curr.stateId === company.exchangeStateId)?.code ||
      t('exchange.unit')
    );
  };

  const portfolioValuesByCurrency = portfolio.reduce((acc, item) => {
    const comp = companies.find((c) => c.id === item.companyId);
    const price = comp?.sharePrice || item.boughtAtPrice;
    const currency = getCurrencyCode(comp);
    acc[currency] = (acc[currency] || 0) + item.sharesCount * price;
    return acc;
  }, {} as Record<string, number>);

  const tradeCompanyId = buyCompanyId || sellCompanyId;
  const tradeCompany = tradeCompanyId
    ? companies.find((c) => c.id === tradeCompanyId)
    : undefined;
  const changePriceCompany = changePriceCompanyId
    ? companies.find((c) => c.id === changePriceCompanyId)
    : undefined;

  const content = (
    <div className={embedded ? 'economy-page economy-page--embedded' : 'economy-page'}>
      {embedded ? (
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '24px' }}>
          <PortfolioValueBadge valuesByCurrency={portfolioValuesByCurrency} />
        </div>
      ) : (
        <div className="economy-hero">
          <div>
            <h1 className="hero-title">{t('exchange.heroTitle')}</h1>
            <p className="hero-subtitle">{t('exchange.heroSubtitle')}</p>
          </div>
          <PortfolioValueBadge valuesByCurrency={portfolioValuesByCurrency} />
        </div>
      )}

      {error && (
        <div
          style={{
            marginBottom: '24px',
            padding: '14px',
            background: 'rgba(239, 68, 68, 0.2)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '12px',
            color: '#fca5a5',
            fontSize: '14px',
          }}
        >
          {error}
        </div>
      )}

      <div className="economy-tabs">
        <button
          onClick={() => setActiveTab('market')}
          className={`economy-tab ${
            activeTab === 'market' ? 'economy-tab--active' : ''
          }`}
        >
          {t('exchange.tabs.market')}
        </button>
        <button
          onClick={() => setActiveTab('portfolio')}
          className={`economy-tab ${
            activeTab === 'portfolio' ? 'economy-tab--active' : ''
          }`}
        >
          {t('exchange.tabs.portfolio', { count: portfolio.length })}
        </button>
      </div>

      {loading ? (
        <div className="economy-empty">{t('exchange.loadingQuotes')}</div>
      ) : activeTab === 'market' ? (
        selectedExchangeId ? (
          <MarketTab
            companies={companies.filter((c) => c.exchangeStateId === selectedExchangeId)}
            statesList={statesList}
            currentUsername={currentUsername}
            getCurrencyCode={getCurrencyCode}
            selectedCompanyId={selectedCompanyId}
            setSelectedCompanyId={setSelectedCompanyId}
            setBuyCompanyId={setBuyCompanyId}
            setSellCompanyId={setSellCompanyId}
            setChangePriceCompanyId={setChangePriceCompanyId}
            onBack={() => {
              setSelectedExchangeId(null);
              setSelectedCompanyId(null);
            }}
          />
        ) : (
          <ExchangeListGrid
            statesList={statesList}
            companies={companies}
            onSelectExchange={setSelectedExchangeId}
          />
        )
      ) : (
        <PortfolioTab
          portfolio={portfolio}
          companies={companies}
          buyerProfiles={buyerProfiles}
          getCurrencyCode={getCurrencyCode}
          setSellCompanyId={setSellCompanyId}
        />
      )}

      {tradeCompany && (
        <TradeSharesModal
          mode={buyCompanyId ? 'buy' : 'sell'}
          company={tradeCompany}
          profiles={buyerProfiles}
          portfolio={portfolio}
          defaultProfileValue={`player:${currentUsername}`}
          currencyCode={getCurrencyCode(tradeCompany)}
          onClose={() => {
            setBuyCompanyId(null);
            setSellCompanyId(null);
          }}
          onSuccess={reloadData}
        />
      )}

      {changePriceCompany && (
        <ChangePriceModal
          company={changePriceCompany}
          onClose={() => setChangePriceCompanyId(null)}
          onSuccess={() => {
            setChangePriceCompanyId(null);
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
