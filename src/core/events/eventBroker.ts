export interface CandidateHiredEvent {
  eventType: "hiring.candidate.hired";
  orgId: string;
  candidateId: string;
  firstName: string;
  lastName: string;
  email: string;
  jobTitle?: string;
  department?: string;
}

export interface EmployeeOnboardedEvent {
  eventType: "hrms.employee.onboarded";
  orgId: string;
  employeeId: string;
  userId?: string;
  email: string;
}

export class EventBroker {
  private listeners: Map<string, Array<(event: unknown) => Promise<void>>> =
    new Map();

  subscribe<T>(eventType: string, handler: (event: T) => Promise<void>): void {
    const existing = this.listeners.get(eventType) || [];
    existing.push(handler as (event: unknown) => Promise<void>);
    this.listeners.set(eventType, existing);
  }

  async publish<T extends { eventType: string }>(event: T): Promise<void> {
    const handlers = this.listeners.get(event.eventType) || [];
    for (const handler of handlers) {
      await handler(event);
    }
  }
}

export const eventBroker = new EventBroker();
