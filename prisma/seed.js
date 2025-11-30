import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function seed() {
    const roles = [
        { name: "User", permission: ["view-profile"] },
        { name: "Admin", permission: ["create-user", "delete-user", "update-role"] },
    ];

    for (const r of roles) {
        const exists = await prisma.role.findUnique({
            where: { name: r.name },
        });

        if (!exists) {
            await prisma.role.create({ data: r });
            console.log(`✔ Created role: ${r.name}`);
        } else {
            console.log(`⚠ Role already exists: ${r.name}, skipping...`);
        }
    }
}

seed()
    .then(() => {
        console.log("Seed completed.");
        process.exit(0);
    })
    .catch((err) => {
        console.error("Seed error:", err);
        process.exit(1);
    });
