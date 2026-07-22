import { useState, useEffect } from "react";
import { Applet, appletService } from "@/services/applets";
import { toast } from "sonner";

export function useApplets() {
    const [applets, setApplets] = useState<Applet[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchApplets = async () => {
        try {
            setIsLoading(true);
            const data = await appletService.getAll();

            // Transform Prisma JSON metrics to array if needed, though backend should handle parsing
            // Check if data is array
            if (Array.isArray(data)) {
                setApplets(data);
            } else {
                setApplets([]);
                console.error("API returned non-array for applets:", data);
            }
            setError(null);
        } catch (err) {
            console.error("Failed to fetch applets", err);
            setError("Failed to load applets");
            toast.error("Could not load marketplace data");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchApplets();
    }, []);

    const refreshApplets = () => {
        fetchApplets();
    };

    return { applets, isLoading, error, refreshApplets };
}
