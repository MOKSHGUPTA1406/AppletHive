import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useTheme } from "next-themes";
import { endpoints } from "@/services/api";
import { toast } from "sonner";

export interface CustomNetwork {
  name: string;
  rpcUrl: string;
  chainId: string;
  symbol: string;
  blockExplorer: string;
}

export interface SettingsState {
  // Appearance
  theme: string;
  compactMode: boolean;

  // Notifications
  emailNotifications: boolean;
  executionAlerts: boolean;
  marketplaceUpdates: boolean;
  securityAlerts: boolean;

  // Privacy
  showBalance: boolean;
  showActivity: boolean;
  analyticsEnabled: boolean;

  // Network
  network: string;
  customNetworks: CustomNetwork[];
  autoGasOptimization: boolean;
  maxGasPrice: number;

  // Advanced
  slippageTolerance: number;
  transactionDeadline: number;
}

export const defaultSettings: SettingsState = {
  theme: "system",
  compactMode: false,

  emailNotifications: true,
  executionAlerts: true,
  marketplaceUpdates: false,
  securityAlerts: true,

  showBalance: true,
  showActivity: true,
  analyticsEnabled: true,

  network: "mainnet",
  customNetworks: [],
  autoGasOptimization: true,
  maxGasPrice: 500,

  slippageTolerance: 0.5,
  transactionDeadline: 20,
};

interface SettingsContextType {
  settings: SettingsState;
  updateSettings: (newSettings: Partial<SettingsState>) => Promise<void>;
  resetSettings: () => Promise<void>;
  addCustomNetwork: (network: CustomNetwork) => Promise<void>;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const STORAGE_KEY = "weilchain_app_settings";

export function SettingsProvider({ children }: { children: ReactNode }) {
  const { setTheme } = useTheme();

  const [settings, setSettingsState] = useState<SettingsState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...defaultSettings, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.error("Failed to parse settings from localStorage", e);
    }
    return defaultSettings;
  });

  // Apply side-effects (compact mode class, theme)
  useEffect(() => {
    // Compact mode class on document element
    if (settings.compactMode) {
      document.documentElement.classList.add("compact-mode");
      document.body.classList.add("compact-mode");
    } else {
      document.documentElement.classList.remove("compact-mode");
      document.body.classList.remove("compact-mode");
    }

    // Persist to localStorage
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (e) {
      console.error("Failed to save settings to localStorage", e);
    }
  }, [settings]);

  // Sync settings with backend on wallet connection
  useEffect(() => {
    const walletAddress = localStorage.getItem("walletAddress");
    if (walletAddress) {
      endpoints.settings.get()
        .then((remoteSettings) => {
          if (remoteSettings && typeof remoteSettings === "object") {
            setSettingsState((prev) => ({
              ...prev,
              ...remoteSettings,
              // Keep local custom networks if backend doesn't return them
              customNetworks: remoteSettings.customNetworks || prev.customNetworks,
            }));
          }
        })
        .catch((err) => {
          console.warn("Could not sync remote settings, using local settings", err);
        });
    }
  }, []);

  const updateSettings = async (newSettings: Partial<SettingsState>) => {
    const updated = { ...settings, ...newSettings };
    setSettingsState(updated);

    // Apply theme if provided
    if (newSettings.theme) {
      setTheme(newSettings.theme);
    }

    // Save to backend if connected
    const walletAddress = localStorage.getItem("walletAddress");
    if (walletAddress) {
      try {
        await endpoints.settings.save(updated);
      } catch (err) {
        console.warn("Failed to push settings to server, saved locally", err);
      }
    }
  };

  const resetSettings = async () => {
    setSettingsState(defaultSettings);
    setTheme(defaultSettings.theme);
    localStorage.removeItem(STORAGE_KEY);

    const walletAddress = localStorage.getItem("walletAddress");
    if (walletAddress) {
      try {
        await endpoints.settings.save(defaultSettings);
      } catch (err) {
        console.warn("Failed to reset settings on server", err);
      }
    }
  };

  const addCustomNetwork = async (newNetwork: CustomNetwork) => {
    const existing = settings.customNetworks.filter(n => n.name !== newNetwork.name);
    const updatedNetworks = [...existing, newNetwork];
    await updateSettings({
      customNetworks: updatedNetworks,
      network: newNetwork.name,
    });
    toast.success(`Network "${newNetwork.name}" added and selected`);
  };

  return (
    <SettingsContext.Provider
      value={{
        settings,
        updateSettings,
        resetSettings,
        addCustomNetwork,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return context;
}
