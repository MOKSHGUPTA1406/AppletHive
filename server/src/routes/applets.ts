import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router = Router();
const prisma = new PrismaClient();

// Configure multer for WASM uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, '../../uploads/applets');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + '-' + file.originalname);
    }
});

const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        if (path.extname(file.originalname) !== '.wasm') {
            return cb(new Error('Only .wasm files are allowed'));
        }
        cb(null, true);
    }
});

// GET /api/applets
router.get('/', async (req, res) => {
    try {
        const applets = await prisma.applet.findMany();
        const parsedApplets = applets.map(applet => ({
            ...applet,
            metrics: applet.metrics ? JSON.parse(applet.metrics) : undefined
        }));
        res.json(parsedApplets);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch applets' });
    }
});

// POST /api/applets
router.post('/', upload.single('wasmFile'), async (req, res) => {
    try {
        const { name, provider, category, description, gasCost, icon, estTime } = req.body;

        if (!req.file) {
            res.status(400).json({ error: 'WASM file is required' });
            return;
        }

        const applet = await prisma.applet.create({
            data: {
                name,
                provider,
                category,
                description,
                gasCost: parseInt(gasCost),
                icon: icon || 'box',
                wasmPath: req.file.path,
                estTime: estTime || '~2-3 seconds',
                metrics: JSON.stringify([]) // Initialize with empty metrics
            }
        });

        res.status(201).json(applet);
    } catch (error) {
        console.error('Create applet error:', error);
        res.status(500).json({ error: 'Failed to create applet' });
    }
});

// GET /api/applets/:id
router.get('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const applet = await prisma.applet.findUnique({
            where: { id },
        });
        if (!applet) {
            res.status(404).json({ error: 'Applet not found' });
            return;
        }
        res.json({
            ...applet,
            metrics: applet.metrics ? JSON.parse(applet.metrics) : undefined
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch applet' });
    }
});

export default router;
