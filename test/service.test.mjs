import { describe, expect, it } from 'vitest';
import { ManifestCustodyService } from '../src/domain.mjs';

class MemoryStore {
  constructor() {
    this.snapshot = { records: [], requestIds: [] };
  }

  async load() {
    return structuredClone(this.snapshot);
  }

  async save(snapshot) {
    this.snapshot = structuredClone(snapshot);
  }
}

const actors = {
  generator: { id: 'generator-001', role: 'waste_generator_coordinator' },
  transporter: { id: 'transporter-001', role: 'licensed_transporter_dispatcher' },
  receiver: { id: 'receiver-001', role: 'receiving_facility_reconciler' },
  manager: { id: 'manager-001', role: 'environmental_compliance_manager' },
  records: { id: 'records-001', role: 'hazardous_waste_records_officer' }
};

const manifest = {
  manifestReference: 'EHWM-2026-0042',
  wasteProfileReference: 'PROFILE-SLUDGE-17',
  transporterReference: 'TRANSPORT-88',
  receivingFacilityReference: 'FACILITY-12',
  containerCount: 10,
  receivedContainerCount: 12,
  manifestWeightKg: 1000,
  receivedWeightKg: 1110,
  sourceEvidenceReference: 'EVID-MANIFEST-2026-0042'
};

function serviceForTest() {
  let index = 0;
  return new ManifestCustodyService(new MemoryStore(), {
    idGenerator: () => `00000000-0000-4000-8000-${String(++index).padStart(12, '0')}`,
    now: () => '2026-08-27T12:00:00.000Z'
  });
}

async function createRecord(service, requestId = 'request-create-0001') {
  return service.create(manifest, actors.generator, requestId);
}

describe('ManifestCustodyService', () => {
  it('classifies a material custody variance and stores original evidence', async () => {
    const record = await createRecord(serviceForTest());
    expect(record.status).toBe('manifest_registered');
    expect(record.reconciliationPolicy).toMatchObject({
      reconciliationRisk: 'critical',
      containerVariancePercent: 20,
      weightVariancePercent: 11,
      discrepancyPresent: true,
      managerDispositionRequired: true,
      targetReviewMinutes: 30
    });
    expect(record.events[0]).toMatchObject({
      actorRole: 'waste_generator_coordinator',
      evidenceReference: manifest.sourceEvidenceReference,
      requestId: 'request-create-0001'
    });
  });

  it('enforces the complete forward-only manifest lifecycle', async () => {
    const service = serviceForTest();
    const record = await createRecord(service);
    await service.action(record.id, 'acceptTransport', {
      summary: 'Accepted controlled transport custody with licensed dispatcher review.',
      transportEvidenceReference: 'EVID-TRANSPORT-2026-0042'
    }, actors.transporter, 'request-transport-0001');
    await service.action(record.id, 'reconcileReceipt', {
      summary: 'Reconciled inbound receipt against receiving facility intake controls.',
      reconciliationEvidenceReference: 'EVID-RECONCILE-2026-0042'
    }, actors.receiver, 'request-reconcile-0001');
    await service.action(record.id, 'dispositionDiscrepancy', {
      summary: 'Dispositioned the manifest discrepancy with environmental management approval.',
      dispositionEvidenceReference: 'EVID-DISPOSITION-2026-0042'
    }, actors.manager, 'request-disposition-0001');
    const closed = await service.action(record.id, 'closeManifest', {
      summary: 'Closed reconciled hazardous waste manifest under records retention control.',
      closureEvidenceReference: 'EVID-CLOSE-2026-0042'
    }, actors.records, 'request-close-0001');

    expect(closed.status).toBe('closed');
    expect(closed.events).toHaveLength(5);
    expect(closed.events.at(-1)).toMatchObject({
      name: 'closeManifest',
      actorRole: 'hazardous_waste_records_officer',
      evidenceReference: 'EVID-CLOSE-2026-0042'
    });
  });

  it('rejects unauthorized roles, replayed requests, duplicate manifests, and invalid input', async () => {
    const service = serviceForTest();
    const record = await createRecord(service, 'request-replay-0001');

    await expect(service.action(record.id, 'acceptTransport', {
      summary: 'Unauthorized person attempts to accept transport custody.',
      transportEvidenceReference: 'EVID-TRANSPORT-2026-0042'
    }, actors.manager, 'request-wrong-role-0001')).rejects.toMatchObject({ code: 'forbidden', status: 403 });

    await expect(createRecord(service, 'request-replay-0001')).rejects.toMatchObject({ code: 'conflict', status: 409 });
    await expect(createRecord(service, 'request-duplicate-0001')).rejects.toMatchObject({ code: 'conflict', status: 409 });
    await expect(service.create({ ...manifest, manifestWeightKg: 0 }, actors.generator, 'request-invalid-0001')).rejects.toMatchObject({ code: 'invalid_input', status: 422 });
  });
});
