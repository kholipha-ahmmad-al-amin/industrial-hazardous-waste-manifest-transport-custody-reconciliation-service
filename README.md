# Industrial Hazardous Waste Manifest Transport Custody Reconciliation Service

## The Problem

Industrial hazardous waste movements must remain traceable from manifest creation through transport acceptance, receiving reconciliation, discrepancy disposition, and records closure. When container counts, received weights, and approval evidence are spread across informal logs, it becomes difficult to defend custody integrity and prove that discrepancies were resolved under accountable control.

## The Solution

This service creates one controlled manifest record per manifest reference and derives a reconciliation risk classification from container and weight variance. It validates all input, enforces role-separated workflow stages, retains evidence for every action, rejects request replay, and persists complete state through an atomic write. The lifecycle moves forward from manifest registration to controlled closure.

## Live Demo and Tech Stack

The public source repository is available at [GitHub](https://github.com/kholipha-ahmmad-al-amin/industrial-hazardous-waste-manifest-transport-custody-reconciliation-service). A running instance exposes `GET /health` at `http://localhost:65093/health`.

| Layer | Technology | Responsibility |
| --- | --- | --- |
| Runtime | Node.js 22 | Runs the process and graceful signal handling. |
| HTTP API | Express 5 | Provides JSON endpoints and correlation middleware. |
| Domain controls | Native ESM modules | Enforces manifest policy and role-gated transitions. |
| Persistence | Atomic JSON file store | Persists records and globally consumed request identifiers. |
| Quality assurance | Vitest and Supertest | Validates service and HTTP behavior. |
| Automation | GitHub Actions | Runs installation, syntax checks, tests, and production audit. |

## Local Setup and Run Instructions

Use Node.js 22 or later. The following commands install the locked dependency set, verify the service, and run it on the default local network port.

```bash
git clone https://github.com/kholipha-ahmmad-al-amin/industrial-hazardous-waste-manifest-transport-custody-reconciliation-service.git
cd industrial-hazardous-waste-manifest-transport-custody-reconciliation-service
npm ci
npm run check
npm test
npm audit --omit=dev --audit-level=high
PORT=65093 npm start
```

Every mutation requires `x-actor-id`, `x-actor-role`, and a unique `x-request-id`.

```bash
curl -X POST http://127.0.0.1:65093/records \
  -H 'content-type: application/json' \
  -H 'x-actor-id: generator-001' \
  -H 'x-actor-role: waste_generator_coordinator' \
  -H 'x-request-id: request-create-0001' \
  --data '{"manifestReference":"EHWM-2026-0042","wasteProfileReference":"PROFILE-SLUDGE-17","transporterReference":"TRANSPORT-88","receivingFacilityReference":"FACILITY-12","containerCount":10,"receivedContainerCount":12,"manifestWeightKg":1000,"receivedWeightKg":1110,"sourceEvidenceReference":"EVID-MANIFEST-2026-0042"}'
```

## System Documentation

### System Architecture Diagram

```mermaid
flowchart TD
    Client[Approved Industrial Client] --> API[Express API]
    API --> Validation[Validation and Correlation Controls]
    Validation --> Domain[Manifest Domain Service]
    Domain --> Policy[Reconciliation Policy]
    Domain --> Store[Atomic JSON Store]
    Store --> Data[(Manifest Data File)]
```

### Entity-Relationship Diagram

```mermaid
erDiagram
    MANIFEST_RECORD ||--o{ MANIFEST_EVENT : contains
    MANIFEST_RECORD {
        string id PK
        string manifestReference
        string wasteProfileReference
        string status
        string reconciliationRisk
    }
    MANIFEST_EVENT {
        string name
        string actorId
        string actorRole
        string requestId
        string evidenceReference
    }
```

### Data Flow Diagram

```mermaid
flowchart LR
    Manifest[Manifest Registration] --> Register[Log Manifest]
    Register --> Validate[Validate Payload and Headers]
    Validate --> Classify[Derive Reconciliation Policy]
    Classify --> Persist[Atomically Persist Manifest Record]
    Persist --> Audit[Return Correlated Audit State]
```

### Use Case Diagram

```mermaid
flowchart TD
    Generator[Waste Generator Coordinator] --> Register[Register Manifest]
    Transporter[Licensed Transporter Dispatcher] --> Accept[Accept Transport]
    Receiver[Receiving Facility Reconciler] --> Reconcile[Reconcile Receipt]
    Manager[Environmental Compliance Manager] --> Disposition[Disposition Discrepancy]
    Records[Hazardous Waste Records Officer] --> Close[Close Manifest]
    Register --> Record[Manifest Record]
    Accept --> Record
    Reconcile --> Record
    Disposition --> Record
    Close --> Record
```

### Sequence Diagram

```mermaid
sequenceDiagram
    participant C as Approved Client
    participant A as API
    participant S as Manifest Service
    participant D as Atomic Data Store
    C->>A: POST manifest with actor and request id
    A->>S: Validate and create manifest record
    S->>D: Load snapshot and save atomically
    D-->>S: Persisted manifest record
    S-->>A: Record with audit event
    A-->>C: 201 response with request id
```

## Owner

Created and maintained by Kholipha Ahmmad Al-Amin.

Software Engineer and AI Specialist

Founder and CEO of EquiSaaS BD

Principal Consultant at AR IT Consultancy

Full Stack Developer and SaaS Product Builder

Official links

Portfolio: https://kholipha-ahmmad-al-amin.equisaas-bd.com/

GitHub: https://github.com/kholipha-ahmmad-al-amin

LinkedIn: https://www.linkedin.com/in/kholipha-ahmmad-al-amin

X: https://x.com/al_amin5519

Facebook: https://www.facebook.com/kholipha.ahmmad.al.amin

Instagram: https://www.instagram.com/kholipha.ahmmad.al.amin

## Ownership

This project was created and is maintained by Kholipha Ahmmad Al-Amin.
