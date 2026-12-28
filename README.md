# Clinic Booking, highly available

[![CI](https://github.com/dungnt9/clinic-booking-ha/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/dungnt9/clinic-booking-ha/actions/workflows/ci.yml)

A clinic appointment website that keeps taking bookings when a server dies. It runs on six on-premises VMs
configured with Ansible.

<p>
  <img src="docs/images/booking.png" width="67%" alt="Booking page: choose a day and a time, with the next free time beside it">
  <img src="docs/images/booking-phone.png" width="20%" alt="The same page on a phone, with the chosen time and the button at the bottom">
</p>

## What happens when something breaks

| Failure | Response | Target | Measured on the VMs |
|---|---|---|---|
| Load balancer down | Keepalived moves the virtual IP | 5 s or less | 4.2 s, worst of 3 |
| App server down | HAProxy removes it from rotation | 10 s or less | 6.1 s, worst of 3 |
| Primary database down | Operator promotes the replica from a runbook | RTO 10 min or less | 14 s with the steps scripted, 0 of 68 confirmed bookings lost |
| Data deleted | Point-in-time restore from backup | 15 min or less | 24 s with 30 MB of data |
| Data deleted, first backup server dead too | Restore from the second, encrypted repository | 15 min or less | 32 s, every row back |
| Broken release deployed | Deployment stops at the first server, the old release keeps serving | No failed requests | 0 of 745 failed, rollback included |

Light load, one laptop. A lab rebuilt from nothing the next day gave 3.3 s, 6.4 s, and 12.6, 14.2 and 42.8 s for the
three database runs; the last one counts a single late request that never reached the load balancer. Full results: [acceptance results](docs/ACCEPTANCE_RESULTS.md). Measuring on real VMs
also exposed two outages that the container tests had missed:
[a dead database that took the site down](docs/postmortems/2026-12-27-dead-database-took-the-site-down.md) and
[a restore that created two primaries](docs/postmortems/2026-12-27-restore-created-two-primaries.md).

The page explains this to visitors too, and shows which server is answering right now:

<img src="docs/images/failures.png" width="88%" alt="The page breaks a part on paper and shows what takes over, with the measured time">

On every push, CI builds the platform on six containers, kills a load balancer, an application server and the
primary database in turn, and checks that booking works again.

## The problem

A clinic keeps its booking system on its own servers. One server failure should
not stop patients from booking, and deleted appointments must be recoverable.

The short name `clinicup` in paths, host files and database names is this system's internal identifier.

## Design

```mermaid
flowchart TB
    client([Client]) --> vip{{Virtual IP}}
    vip --> lb1[lb1: HAProxy + Keepalived]
    vip -.failover.-> lb2[lb2: HAProxy + Keepalived]
    lb1 --> app1[app1: .NET API]
    lb1 --> app2[app2: .NET API]
    lb2 -.-> app1
    lb2 -.-> app2
    app1 --> db1[(db1: PostgreSQL primary)]
    app2 --> db1
    db1 -- streaming replication --> db2[(db2: PostgreSQL replica)]
    db1 -- backups + WAL --> repo[(Encrypted backups on lb2 and on app2)]
```

Database failover is deliberately manual: with only two database nodes there is
no quorum, so automatic promotion would risk split-brain.

## Stack, and why each part is here

| Need | Choice |
|---|---|
| Six servers configured the same way every time | Ansible |
| Keep serving when an application server dies, over HTTPS | HAProxy |
| Keep serving when a load balancer dies | Keepalived |
| Keep the data when the database server dies | PostgreSQL streaming replication |
| Undo an accidental delete, which replication copies too | pgBackRest |
| Release without downtime, and go back | Ansible, draining each server from HAProxy first |
| Find out before patients call | Prometheus, Alertmanager (optional Telegram messages), Grafana |
| Catch mistakes before they reach a server | Molecule, GitHub Actions |

The application is a small React and .NET booking page in Vietnamese and English. It exists to give the
infrastructure something real to protect.

### Left out on purpose

| Not used | Reason |
|---|---|
| Kubernetes | Six fixed VMs and one service do not need a scheduler |
| Patroni, etcd | Automatic failover needs a third node for a quorum. The clinic accepts a ten-minute manual promotion |
| Log aggregation | With six servers, `journalctl` is enough for now |
| HashiCorp Vault | One operator and three passwords fit in Ansible Vault |
| fail2ban | SSH accepts keys only and the firewall admits only known addresses, so there is nobody left to ban |

## Documentation

Detailed documents are in Vietnamese, one topic per file.

- **[Learn it from the start](docs/learn/README.md)**
- [Architecture](docs/ARCHITECTURE.md) and [design decisions](docs/DECISIONS.md)
- [The website and the story behind it](docs/WEBSITE.md)
- [Setup from an empty Windows computer](docs/setup/README.md)
- [Acceptance criteria](docs/ACCEPTANCE_CRITERIA.md) and [results](docs/ACCEPTANCE_RESULTS.md)
- Runbooks: [deploy and roll back](docs/runbooks/deploy-and-roll-back.md), [errors or a slow site](docs/runbooks/site-errors-or-slow.md),
  [promote the replica](docs/runbooks/promote-replica.md), [restore the database](docs/runbooks/restore-database.md)
- [Incidents](docs/incidents/README.md) and [post-mortems](docs/postmortems/)
- [Learning progress](docs/LEARNING_PROGRESS.md)
