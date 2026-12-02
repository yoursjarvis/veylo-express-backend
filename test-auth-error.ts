import { auth } from "./src/lib/auth/auth";
import { basePrisma } from "./src/lib/prisma";

async function main() {
  try {
    const session = await basePrisma.session.findFirst();
    if (!session) {
      console.log("No session found");
      return;
    }
    const req = new Request("http://localhost/api/v1/auth/organization/set-active", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "cookie": `better-auth.session_token=${session.token}`,
        "Origin": "http://localhost:3000"
      },
      body: JSON.stringify({ organizationId: null })
    });
    
    const res = await auth.handler(req);
    console.log(res.status);
    console.log(await res.text());
  } catch (e) {
    console.error(e);
  }
}

main().catch(console.error);
