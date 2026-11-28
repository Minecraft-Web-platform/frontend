import type { PropertyOwnerType } from '../../types/economy.types';

export interface PropertyTerritoryOption {
  id: string;
  ownerType: string;
  ownerId: string;
  minX: number;
  minZ: number;
  maxX: number;
  maxZ: number;
  property?: { id: string } | null;
  settlement?: { name: string; state?: { id: string } | null } | null;
}

export function filterAvailableTerritories(
  territories: PropertyTerritoryOption[],
  params: {
    ownerType: PropertyOwnerType;
    ownerId?: string | null;
    myUuid?: string | null;
    stateId?: string | null;
    allowedPropertyId?: string | null;
  }
): PropertyTerritoryOption[] {
  const { ownerType, ownerId, myUuid, stateId, allowedPropertyId } = params;
  const expectedTerritoryType =
    ownerType === 'personal' ? 'player' : ownerType === 'company' ? 'company' : undefined;
  const ownerIdToCheck =
    ownerType === 'personal' ? myUuid : ownerType === 'company' ? ownerId : undefined;

  return territories.filter((territory) => {
    if (territory.property && territory.property.id !== allowedPropertyId) {
      return false;
    }
    if (expectedTerritoryType) {
      return territory.ownerType === expectedTerritoryType && territory.ownerId === ownerIdToCheck;
    }
    if (ownerType === 'government') {
      return (
        (territory.ownerType === 'state' || territory.ownerType === 'settlement') &&
        (territory.ownerId === stateId || territory.settlement?.state?.id === stateId)
      );
    }
    return false;
  });
}
