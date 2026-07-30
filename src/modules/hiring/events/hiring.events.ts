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
