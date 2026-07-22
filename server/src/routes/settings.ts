import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

const validFields = [
    'emailNotifications',
    'executionAlerts',
    'marketplaceUpdates',
    'securityAlerts',
    'showBalance',
    'showActivity',
    'analyticsEnabled',
    'network',
    'autoGasOptimization',
    'maxGasPrice',
    'slippageTolerance',
    'transactionDeadline',
];

const sanitizeData = (data: any) => {
    const clean: Record<string, any> = {};
    for (const key of validFields) {
        if (data[key] !== undefined) {
            clean[key] = data[key];
        }
    }
    return clean;
};

// GET /api/settings
router.get('/', async (req, res) => {
    const walletAddress = req.headers['x-wallet-address'] as string;

    if (!walletAddress) {
        res.status(400).json({ error: 'Wallet address required' });
        return;
    }

    try {
        const user = await prisma.user.findUnique({
            where: { walletAddress },
            include: { settings: true },
        });

        if (!user) {
            res.status(404).json({ error: 'User not found' });
            return;
        }

        if (!user.settings) {
            const newSettings = await prisma.settings.create({
                data: { userId: user.id },
            });
            res.json(newSettings);
            return;
        }

        res.json(user.settings);
    } catch (error) {
        console.error('Error fetching settings:', error);
        res.status(500).json({ error: 'Failed to fetch settings' });
    }
});

// PUT /api/settings
router.put('/', async (req, res) => {
    const walletAddress = req.headers['x-wallet-address'] as string;
    const settingsData = req.body;

    if (!walletAddress) {
        res.status(400).json({ error: 'Wallet address required' });
        return;
    }

    try {
        const user = await prisma.user.findUnique({
            where: { walletAddress },
            include: { settings: true },
        });

        if (!user) {
            res.status(404).json({ error: 'User not found' });
            return;
        }

        const cleanData = sanitizeData(settingsData);

        const updatedSettings = await prisma.settings.upsert({
            where: { userId: user.id },
            update: cleanData,
            create: {
                ...cleanData,
                userId: user.id,
            },
        });

        res.json(updatedSettings);
    } catch (error) {
        console.error('Error saving settings:', error);
        res.status(500).json({ error: 'Failed to save settings' });
    }
});

export default router;
