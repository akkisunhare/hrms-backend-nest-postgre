import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import pg from 'pg';
import { seedDefaultRolesAndPermissions } from '../src/modules/roles/rbac.seeder.js';

async function main(): Promise<void> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is required to seed.');
  }

  const pool = new pg.Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    await prisma.$connect();
    const result = await seedDefaultRolesAndPermissions(prisma);
    console.log(
      `RBAC seed complete -> roles: ${result.rolesUpserted}, permissions: ${result.permissionsUpserted}, role-permission mappings synced: ${result.mappingsSynced}`,
    );
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error('RBAC seed failed:', error);
  process.exitCode = 1;
});
