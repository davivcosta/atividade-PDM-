const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('senha123', 10);

  const user = await prisma.user.upsert({
    where: { email: 'admin@local.test' },
    update: {},
    create: {
      email: 'admin@local.test',
      password: passwordHash,
      name: 'Admin'
    }
  });

  const account = await prisma.account.upsert({
    where: { id: 'default-account' },
    update: {},
    create: {
      id: 'default-account',
      name: 'Carteira Principal',
      balance: 1000,
      userId: user.id
    }
  });

  console.log('Seed concluído.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
