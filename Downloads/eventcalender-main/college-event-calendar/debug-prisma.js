const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');
const adapter = new PrismaBetterSqlite3({
    url: "file:./dev.db"
});
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log('Testing Bcrypt...');
    const hash = await bcrypt.hash('123456', 10);
    console.log('Bcrypt hash:', hash);

    console.log('Testing Prisma connection...');
    const count = await prisma.user.count();
    console.log('User count:', count);
}

main()
    .catch((e) => {
        console.error('Error:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
