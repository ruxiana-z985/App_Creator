import Dexie, { type Table } from 'dexie';

/**
 * ISOLATED IDENTITY MAPPING STORE (D009 + Privacy Rule)
 *
 * HARD ARCHITECTURAL BOUNDARY:
 * Analytics, session, and event modules MUST NEVER import this file.
 * Maps classroom roster display names to pseudonymous learner_id values locally only.
 */
export interface IdentityMappingRecord {
  learnerId: string;
  cohortId: string;
  seatLabel: string;
  displayName: string;
  isFakeSeed: boolean; // Clearly flags synthetic demo seed names
  createdAtIso: string;
}

export interface LocalFacilitatorPinRecord {
  id: 'primary';
  saltHex: string;
  hashHex: string;
  updatedAtIso: string;
}

class GurshaIdentityDatabase extends Dexie {
  identityMappings!: Table<IdentityMappingRecord, string>;
  facilitatorLocalPin!: Table<LocalFacilitatorPinRecord, string>;

  constructor() {
    super('GurshaIdentityVault');
    this.version(2).stores({
      identityMappings: 'learnerId, cohortId, seatLabel',
      facilitatorLocalPin: 'id',
    });
  }
}

export const identityVaultDb = new GurshaIdentityDatabase();

export const CLEARLY_FAKE_DEMO_COHORT = 'ADDIS-DEMO';

export const CLEARLY_FAKE_DEMO_ROSTER: ReadonlyArray<Omit<IdentityMappingRecord, 'createdAtIso'>> = [
  {
    learnerId: 'LRN-ADDIS-DEMO-SEAT-01',
    cohortId: 'ADDIS-DEMO',
    seatLabel: 'Seat-01',
    displayName: '[DEMO FAKE] Abebe Sample-01',
    isFakeSeed: true,
  },
  {
    learnerId: 'LRN-ADDIS-DEMO-SEAT-02',
    cohortId: 'ADDIS-DEMO',
    seatLabel: 'Seat-02',
    displayName: '[DEMO FAKE] Tigist Sample-02',
    isFakeSeed: true,
  },
  {
    learnerId: 'LRN-ADDIS-DEMO-SEAT-03',
    cohortId: 'ADDIS-DEMO',
    seatLabel: 'Seat-03',
    displayName: '[DEMO FAKE] Dawit Sample-03',
    isFakeSeed: true,
  },
  {
    learnerId: 'LRN-ADDIS-DEMO-SEAT-04',
    cohortId: 'ADDIS-DEMO',
    seatLabel: 'Seat-04',
    displayName: '[DEMO FAKE] Selam Sample-04',
    isFakeSeed: true,
  },
];

export async function ensureFakeDemoRosterSeeded(): Promise<IdentityMappingRecord[]> {
  const existing = await identityVaultDb.identityMappings
    .where('cohortId')
    .equals(CLEARLY_FAKE_DEMO_COHORT)
    .toArray();
  if (existing.length > 0) {
    return existing.sort((a, b) => a.seatLabel.localeCompare(b.seatLabel));
  }
  const now = new Date().toISOString();
  const rows: IdentityMappingRecord[] = CLEARLY_FAKE_DEMO_ROSTER.map((item) => ({
    ...item,
    createdAtIso: now,
  }));
  await identityVaultDb.identityMappings.bulkPut(rows);
  return rows;
}

export async function listRosterForCohort(cohortId: string): Promise<IdentityMappingRecord[]> {
  const normalized = cohortId.trim().toUpperCase();
  const rows = await identityVaultDb.identityMappings
    .where('cohortId')
    .equals(normalized)
    .toArray();
  return rows.sort((a, b) => a.seatLabel.localeCompare(b.seatLabel));
}

export async function addRosterEntry(input: {
  cohortId: string;
  seatLabel: string;
  displayName: string;
  isFakeSeed?: boolean;
}): Promise<IdentityMappingRecord> {
  const cohortId = input.cohortId.trim().toUpperCase();
  const seatLabel = input.seatLabel.trim();
  const learnerId = `LRN-${cohortId}-${seatLabel.toUpperCase()}`;
  const record: IdentityMappingRecord = {
    learnerId,
    cohortId,
    seatLabel,
    displayName: input.displayName.trim(),
    isFakeSeed: Boolean(input.isFakeSeed),
    createdAtIso: new Date().toISOString(),
  };
  await identityVaultDb.identityMappings.put(record);
  return record;
}

export async function getIdentityByLearnerId(
  learnerId: string
): Promise<IdentityMappingRecord | undefined> {
  return identityVaultDb.identityMappings.get(learnerId);
}

export async function deleteLearnerIdentity(learnerId: string): Promise<boolean> {
  const existing = await identityVaultDb.identityMappings.get(learnerId);
  if (!existing) return false;
  await identityVaultDb.identityMappings.delete(learnerId);
  return true;
}

async function hashPinWithSalt(pin: string, saltHex: string): Promise<string> {
  const data = new TextEncoder().encode(`${saltHex}:${pin}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function hasLocalFacilitatorPin(): Promise<boolean> {
  const rec = await identityVaultDb.facilitatorLocalPin.get('primary');
  return Boolean(rec);
}

export async function setLocalFacilitatorPin(pin: string): Promise<void> {
  const saltBytes = crypto.getRandomValues(new Uint8Array(16));
  const saltHex = Array.from(saltBytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  const hashHex = await hashPinWithSalt(pin.trim(), saltHex);
  await identityVaultDb.facilitatorLocalPin.put({
    id: 'primary',
    saltHex,
    hashHex,
    updatedAtIso: new Date().toISOString(),
  });
}

export async function verifyLocalFacilitatorPin(pin: string): Promise<boolean> {
  const rec = await identityVaultDb.facilitatorLocalPin.get('primary');
  if (!rec) return false;
  const candidate = await hashPinWithSalt(pin.trim(), rec.saltHex);
  return candidate === rec.hashHex;
}
