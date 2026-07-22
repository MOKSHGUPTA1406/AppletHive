import { createContext, useContext, ReactNode } from "react";
import { useSettings } from "./SettingsContext";

interface PersonalizationContextType {
    compactMode: boolean;
    setCompactMode: (value: boolean) => void;
}

const PersonalizationContext = createContext<PersonalizationContextType | undefined>(undefined);

export function PersonalizationProvider({ children }: { children: ReactNode }) {
    const { settings, updateSettings } = useSettings();

    const setCompactMode = (value: boolean) => {
        updateSettings({ compactMode: value });
    };

    return (
        <PersonalizationContext.Provider value={{ compactMode: settings.compactMode, setCompactMode }}>
            {children}
        </PersonalizationContext.Provider>
    );
}

export function usePersonalization() {
    const context = useContext(PersonalizationContext);
    if (context === undefined) {
        // Fallback to useSettings directly if provider omitted
        try {
            const { settings, updateSettings } = useSettings();
            return {
                compactMode: settings.compactMode,
                setCompactMode: (value: boolean) => updateSettings({ compactMode: value }),
            };
        } catch {
            throw new Error("usePersonalization must be used within a PersonalizationProvider or SettingsProvider");
        }
    }
    return context;
}
