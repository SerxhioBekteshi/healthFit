// Development only: gives every client that has not had it yet a starter credit (10000 ALL, 1000 EUR
// or 1000 GBP, by the gym's currency). Run it again any time to credit the clients added since.
//   npm run db:credit
import { PrismaClient, type Currency } from '@prisma/client';

const STARTER_CREDIT: Record<Currency, string> = {
  ALL: '10000.00',
  EUR: '1000.00',
  GBP: '1000.00',
};

const DESCRIPTION = 'Dev starter credit';

const main = async (): Promise<void> => {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('This script is for development databases only.');
  }
  const prisma = new PrismaClient();
  try {
    const clients = await prisma.client.findMany({
      where: {
        balanceTransactions: { none: { description: DESCRIPTION } },
      },
      select: { id: true, gymId: true, gym: { select: { currency: true } } },
    });
    if (clients.length === 0) {
      console.log('Every client already has the starter credit.');
      return;
    }
    await prisma.balanceTransaction.createMany({
      data: clients.map((client) => ({
        gymId: client.gymId,
        clientId: client.id,
        type: 'deposit' as const,
        amount: STARTER_CREDIT[client.gym.currency],
        paymentMethod: 'online' as const,
        providerStatus: 'paid' as const,
        description: DESCRIPTION,
        referenceId: `DEV-${client.id}`,
      })),
    });
    console.log(`Added the starter credit to ${clients.length} client(s).`);
  } finally {
    await prisma.$disconnect();
  }
};

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
