import { deleteLearnerIdentity, getIdentityByLearnerId } from './identityStore';
import {
  sessionStorage,
  type DeleteLearnerCascadeResult,
  type LearnerExportData,
  type SessionStoragePort,
} from './sessionStore';

/**
 * FACILITATOR-ONLY PRIVACY CONTROLS (Stage 10)
 *
 * Bridges GurshaSessionDB and GurshaIdentityVault ONLY for explicit
 * facilitator-initiated learner deletion cascade and learner data export.
 * Never imported by analytics, eventLogger, or student lesson views.
 */

export interface LearnerPrivacyExportBundle extends LearnerExportData {
  localVaultRecordPresent: boolean;
  localVaultBoundaryNotice: string;
}

export async function deleteLearnerEverywhere(
  learnerId: string,
  storage: SessionStoragePort = sessionStorage,
  activeSessionStorageKey = 'gursha_active_session_id'
): Promise<{
  cascade: DeleteLearnerCascadeResult;
  deletedIdentityMapping: boolean;
}> {
  const cascade = await storage.deleteLearnerCascade(learnerId);
  const deletedIdentityMapping = await deleteLearnerIdentity(learnerId);

  if (typeof window !== 'undefined') {
    const activeId = window.localStorage.getItem(activeSessionStorageKey);
    if (activeId && activeId.includes(learnerId.replace(/^LRN-/, ''))) {
      window.localStorage.removeItem(activeSessionStorageKey);
    }
  }

  await storage.appendFacilitatorAccessLog({
    timestampIso: new Date().toISOString(),
    action: 'delete_learner_data',
    scope: learnerId,
    outcome: 'ok',
  });

  return {
    cascade,
    deletedIdentityMapping,
  };
}

export async function exportLearnerPrivacyBundle(
  learnerId: string,
  storage: SessionStoragePort = sessionStorage
): Promise<LearnerPrivacyExportBundle> {
  const data = await storage.exportLearnerData(learnerId);
  const vaultRow = await getIdentityByLearnerId(learnerId);

  await storage.appendFacilitatorAccessLog({
    timestampIso: new Date().toISOString(),
    action: 'export_learner_data',
    scope: learnerId,
    outcome: 'ok',
  });

  return {
    ...data,
    localVaultRecordPresent: Boolean(vaultRow),
    localVaultBoundaryNotice:
      'Local display name in GurshaIdentityVault is intentionally omitted from portable JSON exports; erase locally via Delete Learner (Cascade).',
  };
}
