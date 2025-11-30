import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient({
    log: ['query', 'info', 'warn', 'error']
});


(async () => {
    try {
        await prisma.$connect();
        console.log("Prisma connected successfully");
    } catch (error) {
        console.error("Prisma connection failed:", error);
        process.exit(1);
    }
})();


async function gracefulShutdown(signal) {
    console.log(`\nReceived ${signal}. Closing database connection...`);

    try {
        await prisma.$disconnect();
        console.log("Prisma disconnected cleanly");
        process.exit(0);
    } catch (error) {
        console.error("Error disconnecting Prisma:", error);
        process.exit(1);
    }
}


['SIGINT', 'SIGTERM'].forEach(signal => {
    process.on(signal, () => gracefulShutdown(signal));
});

export default prisma;
