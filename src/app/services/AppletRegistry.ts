import {
    AppletManifest,
    JobExecution,
    ApiKeyItem,
    SecretItem,
    AuditLogItem
} from "../types/applet";
import { calculateExecutionCosts } from "../utils/costCalculator";

const STORAGE_KEYS = {
    APPLETS: "applethive_registry_applets_v3",
    LIBRARY: "applethive_user_library_v3",
    API_KEYS: "applethive_consumer_api_keys_v3",
    SECRETS: "applethive_publisher_secrets_v3",
    JOBS: "applethive_job_executions_v3",
    AUDIT_LOGS: "applethive_audit_logs_v3",
};

// Seed 4 Curated Applet Manifests with Separated Runtime and Execution Backend
const DEFAULT_REGISTRY_APPLETS: AppletManifest[] = [
    {
        manifestVersion: "2.0",
        id: "applet-ai-trainer",
        name: "AI Model Training",
        publisher: "Neural Networks Inc.",
        publisherId: "pub-01",
        isVerifiedPublisher: true,
        shortSummary: "Distributed deep learning model training with multi-source dataset support",
        description: "Distributed neural network model training & forward-pass matrix kernel execution with privacy-preserving sandboxing.",
        fullDocsMarkdown: `### AI Model Training Service
Execute distributed deep learning model training with hardware-accelerated tensor kernels.

#### Execution Architecture
- **Runtime**: Python (PyTorch 2.3)
- **Execution Backend**: Community Compute Network (Decentralized Node Operators)
- **Resource Requirements**: 4 vCPU, 128 MB RAM, CUDA GPU

#### Mutually Exclusive Dataset Sources
Select one dataset source: Upload Dataset, HuggingFace Dataset, S3 Bucket, IPFS CID, or SQL Database.`,
        category: "AI & ML",
        tags: ["neural-network", "pytorch", "cuda", "huggingface"],
        version: "v2.3.0",
        versions: [
            { version: "v2.3.0", releaseNotes: "Added PyTorch ResNet vision kernel support.", publishedAt: "2026-06-15", manifest: {} as any, isCurrent: true, status: "published" }
        ],
        state: "published",
        visibility: "public",
        icon: "brain",
        runtime: "python",
        runtimeDetails: {
            pythonVersion: "3.11",
            pythonEntryScript: "train.py",
            pythonRequirements: "torch>=2.2.0, transformers, pandas",
            framework: "PyTorch"
        },
        executionBackend: "community_compute",
        resourceRequirements: {
            cpuCores: 4,
            memoryMb: 128,
            gpuRequirement: "cuda",
            storageMb: 256,
            timeoutSeconds: 60,
            preferredRegion: "us-east"
        },
        permissions: { internet: true, filesystem: false, gpu: true, storage: true, environmentVariables: false, publisherSecrets: true, apiKeys: false, databaseCredentials: false },
        inputs: [
            {
                name: "datasetSource",
                label: "Dataset Source *",
                type: "dataset_selector",
                required: true,
                defaultValue: "demo",
                helpText: "Select exactly one dataset source for training."
            }
        ],
        outputs: [
            { name: "loss", label: "Training Loss", type: "metrics", description: "Epoch loss metrics" },
            { name: "accuracy", label: "Precision Score", type: "metrics", description: "Model accuracy score" },
            { name: "checksum", label: "Weight Checksum", type: "text", description: "SHA-256 weight hash" }
        ],
        pricing: calculateExecutionCosts(200, "community_compute", "python", { cpuCores: 4, memoryMb: 128, gpuRequirement: "cuda", storageMb: 256, timeoutSeconds: 60 }),
        health: {
            availability: 99.98,
            successRate: 99.4,
            avgLatencyMs: 142,
            lastIncident: "All Systems Operational",
            lastUpdated: "2 mins ago"
        },
        securityScan: {
            status: "passed",
            score: 99,
            containerScan: "Clean Container Image",
            cveVulnerabilities: 0,
            secretDetection: "No Leaked Keys",
            malwareCheck: "Passed Static Audit",
            permissionAudit: "Isolated CUDA Memory Boundary",
            timestamp: "2026-07-20"
        },
        executionCount: 14280,
        rating: 4.9,
        reviewCount: 342,
        createdAt: "2026-01-15",
        wasmPath: "/applets/example_applet.wasm"
    },
    {
        manifestVersion: "2.0",
        id: "applet-oracle-feed",
        name: "Decentralized Price Oracle",
        publisher: "Data Streams Ltd.",
        publisherId: "pub-02",
        isVerifiedPublisher: true,
        shortSummary: "Real-time cryptographic token price feeds & Secp256k1 signature aggregation",
        description: "Real-time price feeds and off-chain TWAP data aggregation across decentralized network nodes.",
        fullDocsMarkdown: `### Decentralized Price Oracle
Aggregates time-weighted median price feeds across decentralized oracle nodes.`,
        category: "DeFi & Oracles",
        tags: ["oracle", "twap", "price-feed", "crypto"],
        version: "v1.0.5",
        versions: [
            { version: "v1.0.5", releaseNotes: "Optimized signature verification latency.", publishedAt: "2026-07-01", manifest: {} as any, isCurrent: true, status: "published" }
        ],
        state: "published",
        visibility: "public",
        icon: "radio",
        runtime: "custom",
        executionBackend: "external_api",
        externalApiConfig: {
            baseUrl: "https://api.oracle.weilchain.org/v1/feed",
            authType: "api_key"
        },
        resourceRequirements: {
            cpuCores: 1,
            memoryMb: 64,
            gpuRequirement: "none",
            storageMb: 0,
            timeoutSeconds: 15
        },
        permissions: { internet: true, filesystem: false, gpu: false, storage: false, environmentVariables: false, publisherSecrets: true, apiKeys: true, databaseCredentials: false },
        inputs: [
            { name: "pair", label: "Token Pair *", type: "multifeed_selector", required: true, defaultValue: "ETH/USD", options: ["ETH/USD", "BTC/USD", "LINK/USD", "SOL/USD"] },
            { name: "strategy", label: "Aggregation Strategy", type: "select", required: true, defaultValue: "Median TWAP", options: ["Median TWAP", "Volume-Weighted", "Multi-Sig Signature"] }
        ],
        outputs: [
            { name: "priceUsd", label: "Aggregated Price (USD)", type: "metrics" },
            { name: "signature", label: "Secp256k1 Proof", type: "text" }
        ],
        pricing: calculateExecutionCosts(150, "external_api", "custom", { cpuCores: 1, memoryMb: 64, gpuRequirement: "none", storageMb: 0, timeoutSeconds: 15 }),
        health: { availability: 99.99, successRate: 99.8, avgLatencyMs: 48, lastIncident: "All Systems Operational", lastUpdated: "Just now" },
        securityScan: { status: "passed", score: 100, containerScan: "Verified REST Gateway HTTPS", cveVulnerabilities: 0, secretDetection: "No Leaked Keys", malwareCheck: "Clean", permissionAudit: "Restricted Outbound Network", timestamp: "2026-07-21" },
        executionCount: 89400,
        rating: 5.0,
        reviewCount: 912,
        createdAt: "2026-02-01",
        wasmPath: "/applets/example_applet.wasm"
    },
    {
        manifestVersion: "2.0",
        id: "applet-contract-auditor",
        name: "Smart Contract Auditor",
        publisher: "Security Experts",
        publisherId: "pub-03",
        isVerifiedPublisher: true,
        shortSummary: "Automated Solidity AST static vulnerability scanner checking Reentrancy & SafeMath",
        description: "Automated vulnerability scanning and security static analysis on smart contract source code.",
        fullDocsMarkdown: `### Smart Contract Auditor
Performs static IR analysis on smart contract source code.`,
        category: "Security & Audit",
        tags: ["security", "solidity", "audit", "ast"],
        version: "v4.1.2",
        versions: [
            { version: "v4.1.2", releaseNotes: "Added ERC-4337 Account Abstraction audit rules.", publishedAt: "2026-05-20", manifest: {} as any, isCurrent: true, status: "published" }
        ],
        state: "published",
        visibility: "public",
        icon: "shield",
        runtime: "wasm",
        runtimeDetails: {
            wasmModuleUrl: "/applets/auditor.wasm",
            wasmExportFunction: "audit_contract"
        },
        executionBackend: "client_wasm",
        clientWasmConfig: {
            wasmModuleUrl: "/applets/auditor.wasm",
            exportFunction: "audit_contract",
            memoryLimitMb: 64,
            browserPermissions: []
        },
        resourceRequirements: { cpuCores: 1, memoryMb: 64, gpuRequirement: "none", storageMb: 0, timeoutSeconds: 30 },
        permissions: { internet: false, filesystem: false, gpu: false, storage: false, environmentVariables: false, publisherSecrets: false, apiKeys: false, databaseCredentials: false },
        inputs: [
            { name: "soliditySource", label: "Smart Contract Code Source *", type: "solidity_selector", required: true, defaultValue: "paste" }
        ],
        outputs: [
            { name: "auditScore", label: "Security Score", type: "metrics" },
            { name: "vulnerabilities", label: "Scan Breakdown", type: "json" }
        ],
        pricing: calculateExecutionCosts(300, "client_wasm", "wasm", { cpuCores: 1, memoryMb: 64, gpuRequirement: "none", storageMb: 0, timeoutSeconds: 30 }),
        health: { availability: 99.95, successRate: 99.1, avgLatencyMs: 42, lastIncident: "All Systems Operational", lastUpdated: "5 mins ago" },
        securityScan: { status: "passed", score: 98, containerScan: "Browser WASM In-Memory Runtime", cveVulnerabilities: 0, secretDetection: "No Keys Found", malwareCheck: "Clean", permissionAudit: "Zero Syscall Permissions", timestamp: "2026-07-18" },
        executionCount: 5210,
        rating: 4.8,
        reviewCount: 128,
        createdAt: "2026-03-01",
        wasmPath: "/applets/example_applet.wasm"
    },
    {
        manifestVersion: "2.0",
        id: "applet-zk-prover",
        name: "Zero-Knowledge Compute",
        publisher: "Privacy Labs",
        publisherId: "pub-04",
        isVerifiedPublisher: true,
        shortSummary: "Privacy-preserving Groth16 SNARK proof generation & BN254 constraint validation",
        description: "Execute sensitive privacy-preserving computations with Groth16 zero-knowledge proofs.",
        fullDocsMarkdown: `### Zero-Knowledge Prover
Generates succinct zero-knowledge non-interactive arguments of knowledge (zk-SNARKs).`,
        category: "Developer Tools",
        tags: ["zk-proof", "snark", "groth16", "privacy"],
        version: "v1.1.0",
        versions: [
            { version: "v1.1.0", releaseNotes: "Upgraded BN254 pairing library speed.", publishedAt: "2026-06-30", manifest: {} as any, isCurrent: true, status: "published" }
        ],
        state: "published",
        visibility: "public",
        icon: "code",
        runtime: "rust",
        runtimeDetails: {
            provingSystem: "Groth16"
        },
        executionBackend: "publisher_infra",
        publisherInfraConfig: {
            endpointUrl: "https://zk-prover.privacylabs.io/v1/prove",
            healthCheckUrl: "https://zk-prover.privacylabs.io/health",
            authType: "api_key",
            retryPolicy: "exponential_backoff_3x"
        },
        resourceRequirements: { cpuCores: 8, memoryMb: 512, gpuRequirement: "cuda", storageMb: 1024, timeoutSeconds: 120 },
        permissions: { internet: true, filesystem: false, gpu: true, storage: true, environmentVariables: false, publisherSecrets: true, apiKeys: false, databaseCredentials: false },
        inputs: [
            { name: "secret", label: "Private Secret Reference *", type: "secret", required: true, defaultValue: "${ZK_SECRET_KEY}" },
            { name: "targetHash", label: "Public Target Hash *", type: "text", required: true, defaultValue: "0x8f3a91c2049b74ef" },
            { name: "proofType", label: "Proving System *", type: "select", required: true, defaultValue: "Groth16", options: ["Groth16", "PLONK", "Halo2", "STARK"] }
        ],
        outputs: [
            { name: "proof", label: "SNARK Proof A/B/C", type: "json" },
            { name: "status", label: "Verification Result", type: "text" }
        ],
        pricing: calculateExecutionCosts(400, "publisher_infra", "rust", { cpuCores: 8, memoryMb: 512, gpuRequirement: "cuda", storageMb: 1024, timeoutSeconds: 120 }),
        health: { availability: 99.90, successRate: 98.9, avgLatencyMs: 180, lastIncident: "All Systems Operational", lastUpdated: "12 mins ago" },
        securityScan: { status: "passed", score: 100, containerScan: "Publisher Infrastructure Isolated Runtime", cveVulnerabilities: 0, secretDetection: "No Leaked Secrets", malwareCheck: "Clean", permissionAudit: "Secure Encrypted Channel Active", timestamp: "2026-07-19" },
        executionCount: 3410,
        rating: 4.9,
        reviewCount: 94,
        createdAt: "2026-04-10",
        wasmPath: "/applets/example_applet.wasm"
    }
];

export const AppletRegistry = {
    validateManifest: (manifest: Partial<AppletManifest>): { valid: boolean; errors: string[] } => {
        const errors: string[] = [];

        if (!manifest.name || manifest.name.trim().length < 3) {
            errors.push("Applet name must be at least 3 characters long.");
        }
        if (!manifest.inputs || manifest.inputs.length === 0) {
            errors.push("Manifest must define at least one input parameter.");
        }

        const nameLower = (manifest.name || "").toLowerCase();
        const categoryLower = (manifest.category || "").toLowerCase();

        if (categoryLower.includes("ai") || nameLower.includes("ai") || nameLower.includes("model")) {
            const hasDataset = manifest.inputs?.some(i => i.type === "dataset_selector" || i.name.toLowerCase().includes("dataset"));
            if (!hasDataset) {
                errors.push("AI Model Training applets require exactly one dataset source (Upload, HuggingFace, S3, IPFS, or SQL Database).");
            }
        }

        return { valid: errors.length === 0, errors };
    },

    getAllApplets: (): AppletManifest[] => {
        try {
            const saved = localStorage.getItem(STORAGE_KEYS.APPLETS);
            if (saved) {
                const parsed: AppletManifest[] = JSON.parse(saved);
                if (parsed && parsed.length > 0) return parsed;
            }
        } catch { }
        localStorage.setItem(STORAGE_KEYS.APPLETS, JSON.stringify(DEFAULT_REGISTRY_APPLETS));
        return DEFAULT_REGISTRY_APPLETS;
    },

    getAppletById: (id: string): AppletManifest | undefined => {
        return AppletRegistry.getAllApplets().find(a => a.id === id);
    },

    saveApplet: (manifest: AppletManifest): void => {
        const all = AppletRegistry.getAllApplets();
        const existingIdx = all.findIndex(a => a.id === manifest.id);
        let updated: AppletManifest[];
        if (existingIdx >= 0) {
            updated = [...all];
            updated[existingIdx] = manifest;
        } else {
            updated = [manifest, ...all];
        }
        localStorage.setItem(STORAGE_KEYS.APPLETS, JSON.stringify(updated));
        AppletRegistry.addAuditLog("Applet Published", "Publisher", manifest.name, `Published version ${manifest.version}`);
    },

    getLibraryAppletIds: (): string[] => {
        try {
            const saved = localStorage.getItem(STORAGE_KEYS.LIBRARY);
            return saved ? JSON.parse(saved) : ["applet-ai-trainer", "applet-oracle-feed"];
        } catch {
            return ["applet-ai-trainer", "applet-oracle-feed"];
        }
    },

    toggleLibraryApplet: (appletId: string): boolean => {
        const current = AppletRegistry.getLibraryAppletIds();
        let updated: string[];
        let added = false;
        if (current.includes(appletId)) {
            updated = current.filter(id => id !== appletId);
        } else {
            updated = [appletId, ...current];
            added = true;
        }
        localStorage.setItem(STORAGE_KEYS.LIBRARY, JSON.stringify(updated));
        return added;
    },

    getApiKeys: (): ApiKeyItem[] => {
        try {
            const saved = localStorage.getItem(STORAGE_KEYS.API_KEYS);
            if (saved) return JSON.parse(saved);
        } catch { }
        const defaultKeys: ApiKeyItem[] = [
            { id: "key-1", name: "Consumer Production Key", key: "ah_live_8f3a91c2049b74ef92c81d", type: "consumer", scopes: ["applets:execute", "jobs:read"], createdAt: "2026-05-01", lastUsed: "10 mins ago", status: "active" },
            { id: "key-2", name: "CI/CD Publisher Key", key: "ah_pub_7c4992e10f39a284c001a", type: "publisher", scopes: ["applets:publish", "versions:create"], createdAt: "2026-06-10", lastUsed: "1 hour ago", status: "active" }
        ];
        localStorage.setItem(STORAGE_KEYS.API_KEYS, JSON.stringify(defaultKeys));
        return defaultKeys;
    },

    createApiKey: (name: string, type: "consumer" | "publisher" | "organization"): ApiKeyItem => {
        const keys = AppletRegistry.getApiKeys();
        const prefix = type === "publisher" ? "ah_pub_" : type === "organization" ? "ah_org_" : "ah_live_";
        const newKey: ApiKeyItem = {
            id: "key-" + Date.now(),
            name: name || "New Key",
            key: prefix + Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join(""),
            type,
            scopes: type === "publisher" ? ["applets:publish", "applets:manage"] : ["applets:execute"],
            createdAt: new Date().toISOString().split("T")[0],
            lastUsed: "Just created",
            status: "active"
        };
        localStorage.setItem(STORAGE_KEYS.API_KEYS, JSON.stringify([newKey, ...keys]));
        AppletRegistry.addAuditLog("API Key Created", "User", newKey.name, `Created ${type} API Key`);
        return newKey;
    },

    revokeApiKey: (keyId: string): void => {
        const keys = AppletRegistry.getApiKeys();
        const updated = keys.map(k => k.id === keyId ? { ...k, status: "revoked" as const } : k);
        localStorage.setItem(STORAGE_KEYS.API_KEYS, JSON.stringify(updated));
    },

    getPublisherSecrets: (): SecretItem[] => {
        try {
            const saved = localStorage.getItem(STORAGE_KEYS.SECRETS);
            if (saved) return JSON.parse(saved);
        } catch { }
        const defaultSecrets: SecretItem[] = [
            { id: "sec-1", name: "ORACLE_NODE_API_KEY", description: "Node feed authentication key", maskedValue: "sk_live_••••••••91c2", environment: "production", usedByApplets: ["Decentralized Price Oracle"], updatedAt: "2026-06-12" },
            { id: "sec-2", name: "ZK_SECRET_KEY", description: "ZK prover private verification key", maskedValue: "zk_sec_••••••••74EF", environment: "production", usedByApplets: ["Zero-Knowledge Compute"], updatedAt: "2026-05-18" }
        ];
        localStorage.setItem(STORAGE_KEYS.SECRETS, JSON.stringify(defaultSecrets));
        return defaultSecrets;
    },

    createPublisherSecret: (name: string, value: string, environment: "production" | "staging" | "development", description: string): SecretItem => {
        const secrets = AppletRegistry.getPublisherSecrets();
        const masked = value.length > 8 ? value.slice(0, 4) + "••••••••" + value.slice(-4) : "••••••••";
        const newSecret: SecretItem = {
            id: "sec-" + Date.now(),
            name,
            description: description || "Environment secret credential",
            maskedValue: masked,
            environment,
            usedByApplets: [],
            updatedAt: new Date().toISOString().split("T")[0]
        };
        localStorage.setItem(STORAGE_KEYS.SECRETS, JSON.stringify([newSecret, ...secrets]));
        AppletRegistry.addAuditLog("Secret Created", "Publisher", name, `Added ${environment} environment secret`);
        return newSecret;
    },

    getJobExecutions: (): JobExecution[] => {
        try {
            const saved = localStorage.getItem(STORAGE_KEYS.JOBS);
            if (saved) return JSON.parse(saved);
        } catch { }
        return [];
    },

    saveJobExecution: (job: JobExecution): void => {
        const jobs = AppletRegistry.getJobExecutions();
        const existingIdx = jobs.findIndex(j => j.id === job.id);
        let updated: JobExecution[];
        if (existingIdx >= 0) {
            updated = [...jobs];
            updated[existingIdx] = job;
        } else {
            updated = [job, ...jobs];
        }
        localStorage.setItem(STORAGE_KEYS.JOBS, JSON.stringify(updated));
    },

    getAuditLogs: (): AuditLogItem[] => {
        try {
            const saved = localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS);
            if (saved) return JSON.parse(saved);
        } catch { }
        const defaults: AuditLogItem[] = [
            { id: "log-1", event: "Applet Published", actor: "Neural Networks Inc.", target: "AI Model Training v2.3.0", timestamp: "2026-07-20 14:22", details: "Security Audit Passed (100/100)" },
            { id: "log-2", event: "Secret Rotated", actor: "Data Streams Ltd.", target: "ORACLE_NODE_API_KEY", timestamp: "2026-07-21 09:10", details: "Rotated production secret token" }
        ];
        localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(defaults));
        return defaults;
    },

    addAuditLog: (event: string, actor: string, target: string, details: string): void => {
        const logs = AppletRegistry.getAuditLogs();
        const newLog: AuditLogItem = {
            id: "log-" + Date.now(),
            event,
            actor,
            target,
            timestamp: new Date().toISOString().replace("T", " ").substring(0, 16),
            details
        };
        localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify([newLog, ...logs]));
    }
};
