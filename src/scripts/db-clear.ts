import { spawn } from "child_process";
import "dotenv/config";
import path from "path";
import readline from "readline";
import { fileURLToPath } from "url";

import prisma from "@/lib/prisma";
import { config } from "@/utils/config";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function askQuestion(query: string): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) =>
    rl.question(query, (answer) => {
      rl.close();
      resolve(answer.trim());
    }),
  );
}

async function runPermissionsSeeder(): Promise<void> {
  return new Promise((resolve, reject) => {
    const seederPath = path.join(
      __dirname,
      "../database/seeders/seed-permissions.ts",
    );
    console.log("\n=== Running Permissions Seeder ===");
    const child = spawn("npx", ["tsx", seederPath], { stdio: "inherit" });
    child.on("close", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Permissions seeder failed with exit status ${code}`));
      }
    });
  });
}

async function main() {
  const currentEnv = (
    config("app.env") ||
    process.env.APP_ENV ||
    process.env.NODE_ENV ||
    ""
  )
    .toLowerCase()
    .trim();

  // Guard: strictly require app.env to be "local"
  if (currentEnv !== "local") {
    console.error(`\n❌ [ERROR] Command blocked: app.env is "${currentEnv}".`);
    console.error(
      `This command can only be executed when app.env is "local".\n`,
    );
    process.exit(1);
  }

  const args = process.argv.slice(2);
  const isForce = args.includes("--force") || args.includes("-f");
  const autoSeedPermissions = args.includes("--seed-permissions");

  let confirmClear = isForce;
  let shouldSeedPermissions = autoSeedPermissions;

  if (!isForce) {
    console.log(
      "\n⚠️  WARNING: This action will permanently drop ALL data from the database.",
    );
    console.log(`Target Environment: ${currentEnv}`);
    const clearAnswer = await askQuestion(
      "Are you sure you want to clear/wipe all database data? (yes/no): ",
    );
    confirmClear = ["yes", "y"].includes(clearAnswer.toLowerCase());

    if (confirmClear && !autoSeedPermissions) {
      const seedAnswer = await askQuestion(
        "Do you want to run the permissions seeder after clearing the database? (yes/no): ",
      );
      shouldSeedPermissions = ["yes", "y"].includes(seedAnswer.toLowerCase());
    }
  }

  if (!confirmClear) {
    console.log("\n❌ Database clear operation aborted by user.");
    return;
  }

  // Double check environment before performing truncation
  if (currentEnv !== "local") {
    console.error(
      `\n❌ [ERROR] Security check failed: app.env is "${currentEnv}". Aborting data drop.`,
    );
    process.exit(1);
  }

  console.log("\n🧹 Clearing database tables (preserving schema)...");

  const tablenames = await prisma.$queryRaw<Array<{ tablename: string }>>`
    SELECT tablename 
    FROM pg_tables 
    WHERE schemaname = 'public' 
      AND tablename != '_prisma_migrations';
  `;

  if (tablenames.length > 0) {
    const formattedTables = tablenames
      .map((t) => `"${t.tablename}"`)
      .join(", ");
    await prisma.$executeRawUnsafe(
      `TRUNCATE TABLE ${formattedTables} RESTART IDENTITY CASCADE;`,
    );
    console.log(
      `✅ Successfully cleared data from ${tablenames.length} table(s).`,
    );
  } else {
    console.log("ℹ️ No tables found to clear.");
  }

  if (shouldSeedPermissions) {
    await runPermissionsSeeder();
  } else {
    console.log("ℹ️ Skipping permissions seeder.");
  }

  console.log("\n🎉 Database fresh complete!");
}

main()
  .catch((error) => {
    console.error("\n❌ Database clear failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
