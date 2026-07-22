const API_BASE_URL = '/api';

export const getHeaders = () => {
    const walletAddress = localStorage.getItem('walletAddress');
    return {
        'Content-Type': 'application/json',
        ...(walletAddress ? { 'x-wallet-address': walletAddress } : {}),
    };
};

const DEFAULT_APPLETS = [
    {
        id: "applet-ai-1",
        name: "AI Model Training",
        provider: "Neural Networks Inc.",
        category: "AI",
        description: "Distributed AI model training with privacy-preserving techniques",
        gasCost: 250,
        icon: "brain",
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
        id: "applet-oracle-1",
        name: "Decentralized Oracle",
        provider: "Data Streams Ltd.",
        category: "Oracle",
        description: "Real-time price feeds and off-chain TWAP data aggregation",
        gasCost: 200,
        icon: "radio",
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
        id: "applet-audit-1",
        name: "Smart Contract Auditor",
        provider: "Security Experts",
        category: "Audit",
        description: "Automated vulnerability scanning and security static analysis",
        gasCost: 350,
        icon: "shield",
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
        id: "applet-zk-1",
        name: "Zero-Knowledge Compute",
        provider: "Privacy Labs",
        category: "Compute",
        description: "Execute sensitive computations with Groth16 ZK proofs",
        gasCost: 500,
        icon: "code",
        metrics: [
            { label: "Proof", value: "SNARK" },
            { label: "Privacy", value: "High" }
        ],
        estTime: "~2-4 sec",
        securityStatus: "ZK-Proven",
        version: "v1.1.0",
        compliance: "HIPAA"
    }
];

const getLocalExecutions = (): any[] => {
    try {
        const saved = localStorage.getItem('weilchain_local_executions');
        return saved ? JSON.parse(saved) : [];
    } catch {
        return [];
    }
};

const saveLocalExecution = (execution: any) => {
    try {
        const existing = getLocalExecutions();
        const updated = [execution, ...existing];
        localStorage.setItem('weilchain_local_executions', JSON.stringify(updated));
        return updated;
    } catch (e) {
        console.error("Failed to save local execution", e);
        return [];
    }
};

export const api = {
    get: async (endpoint: string) => {
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                headers: getHeaders(),
            });
            if (!response.ok) throw new Error('API request failed');
            return await response.json();
        } catch (err) {
            console.warn(`[API Fallback] GET ${endpoint} offline or server unavailable. Using local fallback.`);
            if (endpoint.startsWith('/applets')) {
                const parts = endpoint.split('/');
                if (parts.length === 3 && parts[2]) {
                    const found = DEFAULT_APPLETS.find(a => a.id === parts[2]);
                    if (found) return found;
                }
                return DEFAULT_APPLETS;
            }
            if (endpoint.startsWith('/executions')) {
                return getLocalExecutions();
            }
            if (endpoint.startsWith('/settings')) {
                const saved = localStorage.getItem('weilchain_app_settings');
                return saved ? JSON.parse(saved) : null;
            }
            throw err;
        }
    },

    post: async (endpoint: string, data: any) => {
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(data),
            });
            if (!response.ok) throw new Error('API request failed');
            return await response.json();
        } catch (err) {
            console.warn(`[API Fallback] POST ${endpoint} offline or server unavailable. Using local fallback.`);
            if (endpoint === '/auth/login') {
                return { id: "local-user", walletAddress: data.walletAddress || "0x0000" };
            }
            if (endpoint === '/executions') {
                const applet = DEFAULT_APPLETS.find(a => a.id === data.appletId) || {
                    id: data.appletId,
                    name: "Custom Applet",
                    gasCost: 200,
                };
                const newExec = {
                    id: "exec-" + Date.now() + "-" + Math.random().toString(36).substring(2, 7),
                    status: 'success',
                    fee: applet.gasCost || 200,
                    timestamp: new Date().toISOString(),
                    appletId: data.appletId,
                    applet: applet,
                    userId: "local-user",
                    txHash: data.txHash || "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(""),
                    platformFee: data.platformFee || 0.001,
                };
                saveLocalExecution(newExec);
                return newExec;
            }
            throw err;
        }
    },

    put: async (endpoint: string, data: any) => {
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'PUT',
                headers: getHeaders(),
                body: JSON.stringify(data),
            });
            if (!response.ok) throw new Error('API request failed');
            return await response.json();
        } catch (err) {
            console.warn(`[API Fallback] PUT ${endpoint} offline. Saved locally.`);
            if (endpoint === '/settings') {
                localStorage.setItem('weilchain_app_settings', JSON.stringify(data));
                return data;
            }
            throw err;
        }
    },

    delete: async (endpoint: string) => {
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'DELETE',
                headers: getHeaders(),
            });
            if (!response.ok) throw new Error('API request failed');
            return await response.json();
        } catch (err) {
            console.warn(`[API Fallback] DELETE ${endpoint} offline. Cleared locally.`);
            if (endpoint === '/executions') {
                localStorage.removeItem('weilchain_local_executions');
                return { message: 'Local history cleared' };
            }
            throw err;
        }
    },
};

export const endpoints = {
    auth: {
        login: (walletAddress: string) => api.post('/auth/login', { walletAddress }),
    },
    applets: {
        list: () => api.get('/applets'),
        get: (id: string) => api.get(`/applets/${id}`),
    },
    executions: {
        list: (limit?: number) => api.get(`/executions${limit ? `?limit=${limit}` : ''}`),
        create: (appletId: string, walletAddress: string, txHash?: string, platformFee?: number) =>
            api.post('/executions', { appletId, walletAddress, txHash, platformFee }),
        clear: () => api.delete('/executions'),
    },
    settings: {
        get: () => api.get('/settings'),
        save: (settings: any) => api.put('/settings', settings),
    },
};
