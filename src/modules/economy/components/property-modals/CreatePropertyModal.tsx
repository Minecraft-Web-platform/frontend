import { AxiosError } from 'axios';
import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../../../shared/hooks/use-toast.hook';
import { ImageUploader } from '../../../../shared/ui/image-uploader/ImageUploader';
import { statesService } from '../../../states/services/states.service';
import type { ISettlement, IStreet } from '../../../states/types/states.types';
import { economyService } from '../../services/economy.service';
import type {
  ICompany,
  ICurrency,
  PropertyCategory,
  PropertyOwnerType,
} from '../../types/economy.types';
import {
  filterAvailableTerritories,
  type PropertyTerritoryOption,
} from './filter-territories.util';

interface CreatePropertyModalProps {
  myUuid: string | null;
  myStateId: string | null;
  myStateCurrency: ICurrency | null;
  myCompanies: ICompany[];
  settlements: ISettlement[];
  territories: PropertyTerritoryOption[];
  onClose: () => void;
  onCreated: () => void;
}

export const CreatePropertyModal: React.FC<CreatePropertyModalProps> = ({
  myUuid,
  myStateId,
  myStateCurrency,
  myCompanies,
  settlements,
  territories,
  onClose,
  onCreated,
}) => {
  const { t } = useTranslation('economy');
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [streets, setStreets] = useState<IStreet[]>([]);
  const [form, setForm] = useState({
    name: '',
    description: '',
    propertyCategory: 'real_estate' as PropertyCategory,
    type: 'land_plot',
    subType: '',
    settlementId: '',
    stateId: myStateId || '',
    ownerType: 'personal' as PropertyOwnerType,
    ownerId: '',
    centerCoordinates: '',
    photoUrls: [] as string[],
    parentPropertyId: '',
    streetId: '',
    houseNumber: '',
    area: '',
    territoryId: '',
  });

  useEffect(() => {
    if (form.settlementId) {
      statesService
        .getStreets(form.settlementId)
        .then((streetsData) => {
          setStreets(streetsData);
          setForm((prev) => ({ ...prev, streetId: '' }));
        })
        .catch(console.error);
    } else {
      setStreets([]);
      setForm((prev) => ({ ...prev, streetId: '' }));
    }
  }, [form.settlementId]);

  const availableTerritories = useMemo(
    () =>
      filterAvailableTerritories(territories, {
        ownerType: form.ownerType,
        ownerId: form.ownerId,
        myUuid,
        stateId: form.stateId,
      }),
    [territories, form.ownerType, form.ownerId, myUuid, form.stateId]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!myUuid) return;

    const finalOwnerId =
      form.ownerType === 'government' ? form.stateId : myUuid;

    try {
      setSubmitting(true);
      await economyService.createProperty({
        ...form,
        ownerId: form.ownerId || finalOwnerId,
        photoUrls: form.photoUrls.length > 0 ? form.photoUrls : undefined,
        parentPropertyId: form.parentPropertyId || undefined,
        streetId: form.streetId || undefined,
        houseNumber: form.houseNumber || undefined,
        area: form.area ? parseFloat(form.area) : undefined,
        territoryId: form.territoryId || undefined,
      });
      onClose();
      toast.success(t('properties.createModal.success'));
      onCreated();
    } catch (err) {
      toast.error(
        (err as AxiosError<{ message?: string }>).response?.data?.message ||
          t('properties.createModal.error')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
        <h3>{t('properties.createModal.title')}</h3>
        {form.ownerType === 'government' ? (
          <p className="modal-subtitle">{t('properties.createModal.taxZero')}</p>
        ) : myStateCurrency ? (
          <p className="modal-subtitle">
            {t('properties.createModal.taxAmount', {
              amount: (
                myStateCurrency.totalIssued /
                (myStateCurrency.propertyCreationFeeRate || 500)
              ).toFixed(2),
              code: myStateCurrency.code,
            })}
          </p>
        ) : (
          <p className="modal-subtitle">{t('properties.createModal.taxFormula')}</p>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>{t('properties.createModal.name')}</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>{t('properties.createModal.ownerType')}</label>
            <select
              value={form.ownerType}
              onChange={(e) => {
                const val = e.target.value as PropertyOwnerType;
                setForm({
                  ...form,
                  ownerType: val,
                  ownerId:
                    val === 'personal'
                      ? myUuid || ''
                      : val === 'government'
                        ? form.stateId
                        : '',
                });
              }}
            >
              <option value="personal">{t('properties.ownerTypes.personal')}</option>
              <option value="company">{t('properties.ownerTypes.company')}</option>
              <option value="government">{t('properties.ownerTypes.government')}</option>
            </select>
          </div>

          {form.ownerType === 'company' && (
            <div className="form-group">
              <label>{t('properties.createModal.selectCompany')}</label>
              <select
                required
                value={form.ownerId}
                onChange={(e) => setForm({ ...form, ownerId: e.target.value })}
              >
                <option value="" disabled>
                  {t('properties.createModal.selectCompanyPlaceholder')}
                </option>
                {myCompanies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="form-group">
            <label>{t('properties.createModal.category')}</label>
            <select
              value={form.propertyCategory}
              onChange={(e) => {
                const cat = e.target.value as PropertyCategory;
                setForm({
                  ...form,
                  propertyCategory: cat,
                  type: cat === 'real_estate' ? 'land_plot' : 'railway',
                });
              }}
            >
              <option value="real_estate">{t('properties.categories.real_estate')}</option>
              <option value="special_object">{t('properties.categories.special_object')}</option>
            </select>
          </div>

          <div className="form-group">
            <label>{t('properties.createModal.type')}</label>
            {form.propertyCategory === 'real_estate' ? (
              <select
                required
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                <option value="land_plot">{t('properties.types.land_plot')}</option>
                <option value="residential">{t('properties.types.residential')}</option>
                <option value="public_building">{t('properties.types.public_building')}</option>
                <option value="administrative">{t('properties.types.administrative')}</option>
              </select>
            ) : (
              <select
                required
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                <option value="railway">{t('properties.types.railway')}</option>
                <option value="airfield">{t('properties.types.airfield')}</option>
                <option value="seaport">{t('properties.types.seaport')}</option>
                <option value="military">{t('properties.types.military')}</option>
              </select>
            )}
          </div>

          {form.type === 'land_plot' && (
            <div className="form-group">
              <label>{t('properties.createModal.subtype')}</label>
              <select
                value={form.subType}
                onChange={(e) => setForm({ ...form, subType: e.target.value })}
              >
                <option value="">{t('properties.subtypes.none')}</option>
                <option value="ihs">{t('properties.subtypes.ihs')}</option>
                <option value="subsidiary">{t('properties.subtypes.subsidiary')}</option>
                <option value="agricultural">{t('properties.subtypes.agricultural')}</option>
                <option value="industrial">{t('properties.subtypes.industrial')}</option>
              </select>
            </div>
          )}

          <div className="form-group">
            <label>{t('properties.createModal.claim')}</label>
            <select
              value={form.territoryId}
              onChange={(e) => setForm({ ...form, territoryId: e.target.value })}
            >
              <option value="">{t('properties.createModal.noClaim')}</option>
              {availableTerritories.map((tItem) => (
                <option key={tItem.id} value={tItem.id}>
                  {tItem.settlement
                    ? t('properties.createModal.claimInSettlement', {
                        settlement: tItem.settlement.name,
                        id: `${tItem.minX}, ${tItem.minZ} - ${tItem.maxX}, ${tItem.maxZ}`,
                      })
                    : t('properties.createModal.claimStandalone', {
                        id: `${tItem.minX}, ${tItem.minZ} - ${tItem.maxX}, ${tItem.maxZ}`,
                      })}
                </option>
              ))}
            </select>
            <small>{t('properties.createModal.claimHint')}</small>
          </div>

          <div className="form-group">
            <label>{t('properties.createModal.stateId')}</label>
            <input required disabled value={form.stateId} />
            {!myStateId && (
              <small style={{ color: 'red' }}>{t('properties.createModal.mustBeCitizen')}</small>
            )}
          </div>

          {!form.territoryId && (
            <div className="form-group">
              <label>{t('properties.createModal.coords')}</label>
              <input
                placeholder={t('properties.createModal.coordsPlaceholder')}
                value={form.centerCoordinates}
                onChange={(e) => setForm({ ...form, centerCoordinates: e.target.value })}
              />
              <small>{t('properties.createModal.coordsHint')}</small>
            </div>
          )}

          {form.propertyCategory === 'real_estate' && form.type !== 'land_plot' && (
            <div className="form-group">
              <label>{t('properties.createModal.parentPlot')}</label>
              <input
                placeholder={t('properties.createModal.parentPlotPlaceholder')}
                value={form.parentPropertyId}
                onChange={(e) => setForm({ ...form, parentPropertyId: e.target.value })}
              />
            </div>
          )}

          {!form.territoryId && (
            <>
              <div className="form-group">
                <label>{t('properties.createModal.settlement')}</label>
                <select
                  value={form.settlementId}
                  onChange={(e) => setForm({ ...form, settlementId: e.target.value })}
                >
                  <option value="">{t('properties.createModal.outsideSettlement')}</option>
                  {settlements.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <small>{t('properties.createModal.settlementHint')}</small>
              </div>

              {form.settlementId && (
                <div className="form-group">
                  <label>{t('properties.createModal.street')}</label>
                  <select
                    value={form.streetId}
                    onChange={(e) => setForm({ ...form, streetId: e.target.value })}
                  >
                    <option value="">{t('properties.createModal.noStreet')}</option>
                    {streets.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="form-group">
                <label>{t('properties.createModal.area')}</label>
                <input
                  type="number"
                  placeholder={t('properties.createModal.areaPlaceholder')}
                  value={form.area}
                  onChange={(e) => setForm({ ...form, area: e.target.value })}
                />
                <small>{t('properties.createModal.areaHint')}</small>
              </div>
            </>
          )}

          <div className="form-group">
            <label>{t('properties.createModal.houseNumber')}</label>
            <input
              placeholder={t('properties.createModal.houseNumberPlaceholder')}
              value={form.houseNumber}
              onChange={(e) => setForm({ ...form, houseNumber: e.target.value })}
            />
          </div>

          <div className="form-group">
            <ImageUploader
              label={t('properties.createModal.photos')}
              multiple={true}
              maxFiles={10}
              folder="properties"
              value={form.photoUrls}
              onChange={(urls) =>
                setForm({ ...form, photoUrls: Array.isArray(urls) ? urls : [urls] })
              }
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="button button--secondary" onClick={onClose}>
              {t('properties.createModal.cancel')}
            </button>
            <button
              type="submit"
              className="button"
              disabled={
                submitting ||
                !myStateId ||
                (form.ownerType === 'company' && !form.ownerId)
              }
            >
              {t('properties.createModal.submit')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
