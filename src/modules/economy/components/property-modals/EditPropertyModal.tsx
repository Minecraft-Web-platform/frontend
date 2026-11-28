import { AxiosError } from 'axios';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../../../shared/hooks/use-toast.hook';
import { ImageUploader } from '../../../../shared/ui/image-uploader/ImageUploader';
import { economyService } from '../../services/economy.service';
import type { IProperty } from '../../types/economy.types';
import {
  filterAvailableTerritories,
  type PropertyTerritoryOption,
} from './filter-territories.util';

interface EditPropertyModalProps {
  property: IProperty;
  myUuid: string | null;
  territories: PropertyTerritoryOption[];
  onClose: () => void;
  onSaved: () => void;
}

export const EditPropertyModal: React.FC<EditPropertyModalProps> = ({
  property,
  myUuid,
  territories,
  onClose,
  onSaved,
}) => {
  const { t } = useTranslation('economy');
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: property.name,
    description: property.description || '',
    photoUrls: property.photoUrls || [],
    territoryId: property.territoryId || '',
  });

  const availableTerritories = useMemo(
    () =>
      filterAvailableTerritories(territories, {
        ownerType: property.ownerType,
        ownerId: property.ownerId,
        myUuid,
        stateId: property.stateId,
        allowedPropertyId: property.id,
      }),
    [territories, property.ownerType, property.ownerId, myUuid, property.stateId, property.id]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await economyService.updateProperty(property.id, {
        name: form.name,
        description: form.description || undefined,
        photoUrls: form.photoUrls.length > 0 ? form.photoUrls : undefined,
        territoryId: form.territoryId || '',
      });
      onClose();
      toast.success(t('properties.editModal.success'));
      onSaved();
    } catch (err) {
      toast.error(
        (err as AxiosError<{ message?: string }>).response?.data?.message ||
          t('properties.editModal.error')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
        <h3>{t('properties.editModal.title')}</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>{t('properties.editModal.name')}</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>{t('properties.editModal.desc')}</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>{t('properties.editModal.claim')}</label>
            <select
              value={form.territoryId}
              onChange={(e) => setForm({ ...form, territoryId: e.target.value })}
            >
              <option value="">{t('properties.editModal.noClaim')}</option>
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
            <small>{t('properties.editModal.claimHint')}</small>
          </div>

          <div className="form-group">
            <ImageUploader
              label={t('properties.editModal.photos')}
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
              {t('properties.editModal.cancel')}
            </button>
            <button type="submit" className="button" disabled={submitting}>
              {submitting ? t('properties.editModal.saving') : t('properties.editModal.save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
