// Worst results measured on the VMs, from docs/ACCEPTANCE_RESULTS.md: B1, B4, C2 and D2.
export type MachineId = 'lb1' | 'lb2' | 'app1' | 'app2' | 'db1' | 'db2' | 'backup';
export type FailureId = 'balancer' | 'app' | 'database' | 'deletion';

interface Failure {
  seconds: number;
  down: MachineId[];
  takesOver: MachineId;
}

export const FAILURES: Record<FailureId, Failure> = {
  balancer: { seconds: 4.2, down: ['lb1'], takesOver: 'lb2' },
  app: { seconds: 6.1, down: ['app1'], takesOver: 'app2' },
  database: { seconds: 14.1, down: ['db1'], takesOver: 'db2' },
  deletion: { seconds: 24, down: ['db1', 'db2'], takesOver: 'backup' },
};
