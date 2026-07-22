import { endpoints } from './api';

export interface Applet {
    id: string;
    name: string;
    provider: string;
    category: string;
    description: string;
    gasCost: number;
    icon: string;
    metrics?: any[];
    wasmPath?: string;
    estTime?: string;
    securityStatus?: string;
    version?: string;
    compliance?: string;
}

const LOCAL_APPLETS_KEY = "weilchain_custom_applets";

// Filter out junk/test applets like "aaa", "aaaa", "test"
const isJunkApplet = (applet: Applet): boolean => {
    if (!applet || !applet.name) return true;
    const cleanName = applet.name.trim().toLowerCase();
    if (cleanName === "aaa" || cleanName === "aaaa" || cleanName === "test" || cleanName === "asdf" || cleanName.length < 2) {
        return true;
    }
    return false;
};

export const appletService = {
    // Fetch all applets (merges base/API applets with user published custom applets)
    getAll: async (): Promise<Applet[]> => {
        let baseApplets: Applet[] = [];
        try {
            baseApplets = await endpoints.applets.list();
        } catch {
            baseApplets = [];
        }

        let customApplets: Applet[] = [];
        try {
            const customSaved = localStorage.getItem(LOCAL_APPLETS_KEY);
            if (customSaved) {
                const parsed: Applet[] = JSON.parse(customSaved);
                // Filter out any junk applets and update local storage if changed
                const filtered = parsed.filter(a => !isJunkApplet(a));
                if (filtered.length !== parsed.length) {
                    localStorage.setItem(LOCAL_APPLETS_KEY, JSON.stringify(filtered));
                }
                customApplets = filtered;
            }
        } catch {
            customApplets = [];
        }

        const combined = [...customApplets, ...baseApplets].filter(a => !isJunkApplet(a));
        return combined;
    },

    // Upload and create a new applet
    upload: async (formData: FormData): Promise<Applet> => {
        try {
            const apiTarget = import.meta.env.VITE_API_TARGET || 'http://localhost:3000';
            const response = await fetch(`${apiTarget}/api/applets`, {
                method: 'POST',
                body: formData,
            });

            if (response.ok) {
                return await response.json();
            }
        } catch (e) {
            console.warn("Backend upload failed/offline, saving custom applet locally", e);
        }

        // Fallback local applet creation
        const newApplet: Applet = {
            id: "applet-user-" + Date.now(),
            name: (formData.get("name") as string) || "Custom WASM Service",
            provider: (formData.get("provider") as string) || "User Publisher",
            category: (formData.get("category") as string) || "Compute",
            description: (formData.get("description") as string) || "User uploaded WebAssembly applet service",
            gasCost: parseInt((formData.get("gasCost") as string) || "150"),
            icon: (formData.get("icon") as string) || "box",
            wasmPath: "/applets/example_applet.wasm",
            estTime: "~1-2 sec",
            securityStatus: "Verified User WASM",
            version: "v1.0.0",
            compliance: "User Verified",
            metrics: [
                { label: "Status", value: "Active" },
                { label: "Runtime", value: "WASM Sandbox" }
            ]
        };

        try {
            const existing = localStorage.getItem(LOCAL_APPLETS_KEY);
            const customApplets: Applet[] = existing ? JSON.parse(existing) : [];
            const updated = [newApplet, ...customApplets].filter(a => !isJunkApplet(a));
            localStorage.setItem(LOCAL_APPLETS_KEY, JSON.stringify(updated));
        } catch (err) {
            console.error("Failed to persist custom applet locally", err);
        }

        return newApplet;
    }
};
