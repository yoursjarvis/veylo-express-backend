import { auth } from "./src/lib/auth/auth";
import { basePrisma } from "./src/lib/prisma";

async function main() {
  try {
    const session = await basePrisma.session.findFirst();
    if (!session) {
      console.log("No session found");
      return;
    }
    console.log("Updating session:", session.token);
    
    // We can call internalAdapter.updateSession directly
    const result = await auth.internalAdapter.updateSession(session.token, {
      activeOrganizationId: "12345678-1234-1234-1234-123456789012"
    });
    console.log("Update result:", result);
  } catch (e) {
    console.error("Internal Adapter Error:", e);
  }
}

main().catch(console.error);
