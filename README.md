# ClinicUp

[![CI](https://github.com/dungnt9/clinicup/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/dungnt9/clinicup/actions/workflows/ci.yml)

A clinic appointment service that stays up when a server dies: highly available
on-premises VMs, configured with Ansible.

**Status: in development.** On every push, CI builds the whole platform on six containers,
then kills a load balancer, an application server and the primary database in turn, and
checks that booking works again. Nothing runs on VMs yet, so the targets below have not
been measured there.

![Booking page, with the status strip showing which server answered](docs/images/website.png)

## The problem

A clinic keeps its booking system on its own servers. One server failure should
not stop patients from booking, and deleted appointments must be recoverable.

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
    db1 -- backups + WAL --> repo[(pgBackRest repository on lb2)]
```

| Failure | Planned response | Target |
|---|---|---|
| Load balancer down | Keepalived moves the virtual IP | 5 s or less |
| App server down | HAProxy removes it from rotation | 10 s or less |
| Primary database down | Operator promotes the replica from a runbook | RTO 10 min or less |
| Data deleted | Point-in-time restore from backup | 15 min or less |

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
| Find out before patients call | Prometheus, Alertmanager (optional Telegram messages), Grafana |
| Catch mistakes before they reach a server | Molecule, GitHub Actions |

The application is a small React and .NET booking page. It exists to give the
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

Detailed documents are in Vietnamese.

- [Architecture](docs/ARCHITECTURE.md)
- [Acceptance criteria](docs/ACCEPTANCE_CRITERIA.md)
- [Workstation setup](docs/SETUP.md)
- [Runbook: promote the replica](docs/runbooks/promote-replica.md)
- [Runbook: restore the database](docs/runbooks/restore-database.md)
- [Incident log](docs/INCIDENT_LOG.md)
- [Learning progress](docs/LEARNING_PROGRESS.md)
