import { AxiosError } from 'axios';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { PropagateLoader } from 'react-spinners';
import { useMe } from '../../../shared/hooks/use-me.hook';
import { useToast } from '../../../shared/hooks/use-toast.hook';
import { statesService } from '../../states/services/states.service';
import type { ISettlement } from '../../states/types/states.types';
import { CreatePropertyModal } from '../components/property-modals/CreatePropertyModal';
import { EditPropertyModal } from '../components/property-modals/EditPropertyModal';
import type { PropertyTerritoryOption } from '../components/property-modals/filter-territories.util';
import { SellPropertyModal } from '../components/property-modals/SellPropertyModal';
import { getMinecraftItemInfo } from '../constants/minecraft-items';
import { useMarketProperties, useMyProperties } from '../hooks/useEconomyData';
import { economyService } from '../services/economy.service';
import type { ICompany, ICurrency, IProperty } from '../types/economy.types';
import './PropertiesPage.scss';

export const PropertiesPage: React.FC = () => {
  const { t } = useTranslation('economy');
  const toast = useToast();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'market' | 'my'>('market');

  const { data: marketProperties = [], isLoading: loadingMarket, mutate: mutateMarket } = useMarketProperties();
  const { data: myProperties = [], isLoading: loadingMy, mutate: mutateMy } = useMyProperties();

  const properties = activeTab === 'market' ? marketProperties : myProperties;
  const isLoading = activeTab === 'market' ? loadingMarket : loadingMy;

  const [error, setError] = useState<string | null>(null);
  const [myUuid, setMyUuid] = useState<string | null>(null);
  const [myStateId, setMyStateId] = useState<string | null>(null);
  const [myStateCurrency, setMyStateCurrency] = useState<ICurrency | null>(null);
  const [myCompanies, setMyCompanies] = useState<ICompany[]>([]);
  const [settlements, setSettlements] = useState<ISettlement[]>([]);
  const [territories, setTerritories] = useState<PropertyTerritoryOption[]>([]);
  const [allCurrencies, setAllCurrencies] = useState<ICurrency[]>([]);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingProperty, setEditingProperty] = useState<IProperty | null>(null);
  const [sellingPropertyId, setSellingPropertyId] = useState<string | null>(null);

  const { data: me, error: meError } = useMe();

  useEffect(() => {
    if (meError) {
      console.error(meError);
      setError(t('properties.profileLoadError'));
    }
  }, [meError, t]);

  useEffect(() => {
    if (!me) return;
    loadUserData(me);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me]);

  const loadUserData = async (data: NonNullable<typeof me>) => {
    try {
      setMyUuid(data.uuid);
      if (data.stateId) {
        setMyStateId(data.stateId);
        statesService
          .getSettlements(data.stateId)
          .then((settlementsData) => setSettlements(settlementsData))
          .catch(console.error);
      }

      economyService
        .getAllCurrencies()
        .then((currencies) => {
          setAllCurrencies(currencies);
          if (data.stateId) {
            const stateCur = currencies.find((c) => c.stateId === data.stateId);
            if (stateCur) setMyStateCurrency(stateCur);
          }
        })
        .catch(console.error);

      if (data.username) {
        const companies = await economyService.getAllCompanies({
          ownerUsername: data.username,
        });
        setMyCompanies(companies);
      }

      statesService
        .getTerritories()
        .then((territoriesData) => setTerritories(territoriesData as PropertyTerritoryOption[]))
        .catch(console.error);
    } catch (err) {
      console.error(err);
      setError(t('properties.profileLoadError'));
    }
  };

  const reloadProperties = () => {
    mutateMarket();
    mutateMy();
  };

  const handleBuy = async (propertyId: string) => {
    if (!myUuid) return;
    if (!confirm(t('properties.confirmBuy', { price: '' }))) return;
    try {
      await economyService.buyProperty(propertyId, {
        newOwnerId: myUuid,
        newOwnerType: 'personal',
      });
      toast.success(t('properties.buySuccess'));
      reloadProperties();
    } catch (err) {
      toast.error(
        (err as AxiosError<{ message?: string }>).response?.data?.message ||
          t('properties.buyError')
      );
    }
  };

  const handleCancelSell = async (propertyId: string) => {
    try {
      await economyService.cancelListing(propertyId);
      toast.success(t('properties.delistSuccess'));
      reloadProperties();
    } catch (err) {
      toast.error(
        (err as AxiosError<{ message?: string }>).response?.data?.message ||
          t('properties.delistError')
      );
    }
  };

  if (isLoading && !properties.length) {
    return (
      <div className="properties-page" style={{ alignItems: 'center', justifyContent: 'center', height: '300px' }}>
        <PropagateLoader color="#4caf50" />
      </div>
    );
  }

  return (
    <div className="properties-page">
      <div className="properties-page__header">
        <div className="header-info">
          <h2>{t('properties.heroTitle')}</h2>
          <p>{t('properties.heroSubtitle')}</p>
        </div>
        <button className="button" onClick={() => setShowCreateModal(true)}>
          {t('properties.registerBtn')}
        </button>
      </div>

      <div className="properties-page__tabs">
        <button
          className={`tab-btn ${activeTab === 'market' ? 'active' : ''}`}
          onClick={() => setActiveTab('market')}
        >
          {t('properties.marketTab')}
        </button>
        <button
          className={`tab-btn ${activeTab === 'my' ? 'active' : ''}`}
          onClick={() => setActiveTab('my')}
        >
          {t('properties.myPropertiesTab')}
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="properties-page__list">
        {properties.length === 0 && !isLoading && (
          <div className="empty-state">{t('properties.empty')}</div>
        )}

        {properties.map((p) => (
          <div className="properties-page__card" key={p.id}>
            <div className="card-header">
              <div className="title">
                <h3>{p.name}</h3>
                <span className={`category-badge ${p.propertyCategory}`}>
                  {p.propertyCategory === 'real_estate'
                    ? t('properties.realEstate')
                    : t('properties.specialObject')}
                </span>
                {p.forSaleToId && p.forSaleToId === myUuid && (
                  <span
                    className="category-badge"
                    style={{ background: '#4caf50', color: 'white', marginLeft: '8px' }}
                  >
                    {t('properties.forYouBadge')}
                  </span>
                )}
                {p.forSaleToId && p.forSaleToId !== myUuid && (
                  <span
                    className="category-badge"
                    style={{ background: '#f44336', color: 'white', marginLeft: '8px' }}
                  >
                    {t('properties.targetedBadge')}
                  </span>
                )}
              </div>
              {p.isForSale &&
                p.price &&
                (() => {
                  const currency = allCurrencies.find((c) => c.stateId === p.stateId);
                  const currencyIcon = currency
                    ? getMinecraftItemInfo(currency.minecraftItemId)?.icon
                    : '';
                  return (
                    <div
                      className="price-tag"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        position: 'relative',
                      }}
                    >
                      {p.price.toFixed(2)}
                      {currencyIcon && <span>{currencyIcon}</span>}
                      {currency && (
                        <span className="custom-tooltip">
                          {currency.name} ({currency.code})
                        </span>
                      )}
                    </div>
                  );
                })()}
            </div>

            <div className="card-body">
              {p.description && <div className="description">{p.description}</div>}

              <div className="details">
                <div className="detail-item">
                  <span>{t('properties.labels.type')}</span>
                  <span>
                    {t(`properties.types.${p.type}`, { defaultValue: p.type })}{' '}
                    {p.subType
                      ? `(${t(`properties.subtypes.${p.subType}`, { defaultValue: p.subType })})`
                      : ''}
                  </span>
                </div>
                <div className="detail-item">
                  <span>{t('properties.labels.state')}</span>
                  <span>{p.state?.name || p.stateId}</span>
                </div>
                {p.settlementId && (
                  <div className="detail-item">
                    <span>{t('properties.labels.settlement')}</span>
                    <span>{p.settlement?.name || p.settlementId}</span>
                  </div>
                )}
                {p.centerCoordinates && (
                  <div className="detail-item">
                    <span>{t('properties.labels.coords')}</span>
                    <span>{p.centerCoordinates}</span>
                  </div>
                )}
                {p.photoUrls && p.photoUrls.length > 0 && (
                  <div className="detail-item">
                    <span>{t('properties.labels.photos')}</span>
                    <span>
                      {p.photoUrls.length} {t('properties.units.pcs')}
                    </span>
                  </div>
                )}
                {p.parentPropertyId && (
                  <div className="detail-item">
                    <span>{t('properties.labels.parentPlot')}</span>
                    <span>{p.parentPropertyId}</span>
                  </div>
                )}
                {(p.street || p.houseNumber) && (
                  <div className="detail-item">
                    <span>{t('properties.labels.address')}</span>
                    <span>
                      {p.street?.name || ''} {p.houseNumber || ''}
                    </span>
                  </div>
                )}
                {p.area != null && (
                  <div className="detail-item">
                    <span>{t('properties.labels.area')}</span>
                    <span>
                      {p.area} {t('properties.units.sqm')}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="card-actions">
              <button
                className="button button--secondary"
                onClick={() => navigate(`/economy/property/${p.id}`)}
              >
                {t('properties.detailsBtn')}
              </button>
              {activeTab === 'market' &&
                p.ownerId !== myUuid &&
                (!p.forSaleToId || p.forSaleToId === myUuid) && (
                  <button className="button" onClick={() => handleBuy(p.id)}>
                    {t('properties.buyBtn')}
                  </button>
                )}
              {activeTab === 'my' && !p.isForSale && (
                <button
                  className="button button--secondary"
                  onClick={() => setSellingPropertyId(p.id)}
                >
                  {t('properties.sellBtn')}
                </button>
              )}
              {activeTab === 'my' && (
                <button className="button" onClick={() => setEditingProperty(p)}>
                  {t('properties.editBtn')}
                </button>
              )}
              {activeTab === 'my' && p.isForSale && (
                <button
                  className="button button--secondary"
                  onClick={() => handleCancelSell(p.id)}
                >
                  {t('properties.delistBtn')}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {showCreateModal && (
        <CreatePropertyModal
          myUuid={myUuid}
          myStateId={myStateId}
          myStateCurrency={myStateCurrency}
          myCompanies={myCompanies}
          settlements={settlements}
          territories={territories}
          onClose={() => setShowCreateModal(false)}
          onCreated={reloadProperties}
        />
      )}

      {editingProperty && (
        <EditPropertyModal
          property={editingProperty}
          myUuid={myUuid}
          territories={territories}
          onClose={() => setEditingProperty(null)}
          onSaved={reloadProperties}
        />
      )}

      {sellingPropertyId && (
        <SellPropertyModal
          propertyId={sellingPropertyId}
          myUuid={myUuid}
          onClose={() => setSellingPropertyId(null)}
          onListed={reloadProperties}
        />
      )}
    </div>
  );
};
