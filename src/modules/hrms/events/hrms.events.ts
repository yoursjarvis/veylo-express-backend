export interface EmployeeOnboardedEvent {
  eventType: "hrms.employee.onboarded";
  orgId: string;
  employeeId: string;
  userId?: string;
  email: string;
}
