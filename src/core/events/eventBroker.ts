import type { CandidateHiredEvent } from "@/modules/hiring/events/hiring.events";
import type { EmployeeOnboardedEvent } from "@/modules/hrms/events/hrms.events";

export type { CandidateHiredEvent, EmployeeOnboardedEvent };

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
