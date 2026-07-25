declare namespace Express {
  export interface Request {
    requestId?: string;
    user?: {
      id: string;
      email: string;
      name?: string;
      role?: string;
      permissions?: string[];
    };
    userOrg?: {
      id: string;
      userId: string;
      organizationId: string;
      role: string;
      hasPmAccess: boolean;
      hasHrmsAccess: boolean;
      hasHiringAccess: boolean;
      status: string;
    };
  }
}
