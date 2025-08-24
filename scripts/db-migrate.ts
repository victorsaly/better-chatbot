import { colorize } from "consola/utils";
import "load-env";

const { runMigrate } = await import("../src/lib/db/sqlite/migrate.sqlite");

await runMigrate()
  .then(() => {
    console.info("🚀 DB Migration completed");
  })
  .catch((err) => {
    console.error(err);

    console.warn(
      `\n${colorize("red", "🚨 Migration failed due to incompatible schema.")}\n\n❗️DB Migration failed – incompatible schema detected.\n\nThis version introduces a complete rework of the database schema.\nAs a result, your existing database structure may no longer be compatible.\n\n**To resolve this:**\n\n1. Delete or move your existing SQLite file (e.g., ./db.sqlite).\n2. Then run the following command to apply the latest schema:\n\n${colorize("green", "pnpm db:migrate")}\n\n**Note:** This schema overhaul lays the foundation for more stable updates moving forward.\nYou shouldn’t have to do this kind of reset again in future releases.\n\nNeed help? Open an issue on GitHub 🙏\n      `.trim(),
    );
    process.exit(1);
  });
