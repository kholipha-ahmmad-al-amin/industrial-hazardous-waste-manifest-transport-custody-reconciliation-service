# Controlled Manifest Workflow

The service permits a forward transition only when the expected current state, accountable role, action summary, evidence reference, and unused request identifier are present.

| Current status | Action | Accountable role | Next status |
| --- | --- | --- | --- |
| `manifest_registered` | `acceptTransport` | `licensed_transporter_dispatcher` | `transport_accepted` |
| `transport_accepted` | `reconcileReceipt` | `receiving_facility_reconciler` | `receiving_reconciled` |
| `receiving_reconciled` | `dispositionDiscrepancy` | `environmental_compliance_manager` | `discrepancy_dispositioned` |
| `discrepancy_dispositioned` | `closeManifest` | `hazardous_waste_records_officer` | `closed` |

Each audit event retains the actor identity, actor role, request identifier, timestamp, summary, evidence reference, and controlled action detail. The initial manifest event retains the full registration input context.
