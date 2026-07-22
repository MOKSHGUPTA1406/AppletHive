import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const mockApplets = [
    {
        name: 'AI Model Training',
        provider: 'Neural Networks Inc.',
        category: 'AI',
        description: 'Distributed AI model training with privacy-preserving techniques',
        gasCost: 250,
        icon: 'brain',
        metrics: [
            { label: "Accuracy", value: "99.8%" },
            { label: "Params", value: "1.2B" }
        ],
        estTime: "~5-10 sec",
        securityStatus: "Audited",
        version: "v2.3.0",
        compliance: "GDPR"
    },
    {
        name: 'Decentralized Oracle',
        provider: 'Data Streams Ltd.',
        category: 'Oracle',
        description: 'Real-time price feeds and off-chain TWAP data aggregation',
        gasCost: 200,
        icon: 'radio',
        metrics: [
            { label: "Uptime", value: "99.99%" },
            { label: "Feeds", value: "50+" }
        ],
        estTime: "~1-2 sec",
        securityStatus: "Verified",
        version: "v1.0.5",
        compliance: "ISO27001"
    },
    {
        name: 'Smart Contract Auditor',
        provider: 'Security Experts',
        category: 'Audit',
        description: 'Automated vulnerability scanning and security static analysis',
        gasCost: 350,
        icon: 'shield',
        metrics: [
            { label: "Speed", value: "<1 min" },
            { label: "Vulns", value: "Top 10" }
        ],
        estTime: "~2-3 sec",
        securityStatus: "High Assurance",
        version: "v4.1.2",
        compliance: "NIST"
    },
    {
        name: 'Zero-Knowledge Compute',
        provider: 'Privacy Labs',
        category: 'Compute',
        description: 'Execute sensitive computations with Groth16 ZK proofs',
        gasCost: 500,
        icon: 'code',
        metrics: [
            { label: "Proof", value: "SNARK" },
            { label: "Privacy", value: "High" }
        ],
        estTime: "~2-4 sec",
        securityStatus: "ZK-Proven",
        version: "v1.1.0",
        compliance: "HIPAA"
    },
];

async function main() {
    console.log('Seeding curated working applets...');

    await prisma.execution.deleteMany();
    await prisma.applet.deleteMany();

    for (const applet of mockApplets) {
        const { metrics, ...appletData } = applet;
        await prisma.applet.create({
            data: {
                ...appletData,
                metrics: JSON.stringify(metrics),
            },
        });
    }

    console.log('Seeding complete.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
