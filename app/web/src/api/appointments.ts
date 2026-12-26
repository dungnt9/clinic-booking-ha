export interface BookedSlot {
  id: number;
  scheduledAt: string;
}

export class SlotTakenError extends Error {}

const URL = '/api/appointments';
const TIMEOUT_MS = 8000;

export async function getBookedSlots(from: Date, to: Date, signal: AbortSignal): Promise<BookedSlot[]> {
  const query = new URLSearchParams({ from: from.toISOString(), to: to.toISOString() });
  const response = await fetch(`${URL}?${query}`, { signal });
  if (!response.ok) {
    throw new Error(`Loading times failed with status ${response.status}`);
  }
  return response.json();
}

export async function bookAppointment(patientName: string, scheduledAt: Date): Promise<BookedSlot> {
  const response = await fetch(URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ patientName, scheduledAt: scheduledAt.toISOString() }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (response.status === 409) {
    throw new SlotTakenError();
  }
  if (!response.ok) {
    throw new Error(`Booking failed with status ${response.status}`);
  }
  return response.json();
}
