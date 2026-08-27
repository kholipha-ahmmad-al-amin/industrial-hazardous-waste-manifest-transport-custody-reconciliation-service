# Service Scope

## Purpose

This service records and controls hazardous waste manifest transfer and reconciliation decisions across generator, transporter, receiving, compliance, and records functions. It provides a focused workflow boundary for an industrial environmental compliance platform or local facility operations service.

## In Scope

| Capability | Description |
| --- | --- |
| Manifest registration | Records a unique hazardous waste manifest with transporter, facility, container, and weight context. |
| Variance classification | Calculates reconciliation risk using container and weight variance. |
| Controlled lifecycle | Requires a defined sequence from manifest registration to record closure. |
| Separation of duties | Restricts every action to an accountable operational role. |
| Evidence retention | Stores summaries and evidence references with all lifecycle actions. |
| Replay prevention | Rejects any previously consumed mutation request identifier. |
| Atomic persistence | Replaces the persisted JSON snapshot through a temporary-file rename. |
| LAN operation | Binds to all host interfaces for approved industrial network deployment. |

## Out of Scope

The service does not replace legal manifest filing, transporter licensing, treatment operations, billing, or statutory reporting systems. Those responsibilities remain with the approved facility personnel and integrated systems.

## API Boundary

The API includes health, record creation, record retrieval, and named lifecycle actions. Mutations require `x-actor-id`, `x-actor-role`, and a unique `x-request-id`. Unknown payload fields are rejected to maintain a precise integration boundary.
