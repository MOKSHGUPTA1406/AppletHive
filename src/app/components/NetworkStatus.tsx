import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Wifi, WifiOff, AlertCircle } from "lucide-react";
import { Badge } from "./ui/badge";
import { useSettings } from "@/app/context/SettingsContext";

type NetworkStatus = "online" | "offline" | "slow";

export default function NetworkStatus() {
  const { settings } = useSettings();
  const [status, setStatus] = useState<NetworkStatus>("online");

  useEffect(() => {
    const handleOnline = () => setStatus("online");
    const handleOffline = () => setStatus("offline");

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const config = {
    online: {
      icon: Wifi,
      label: `Connected to ${settings.network}`,
      color: "bg-success/90 text-success-foreground",
    },
    offline: {
      icon: WifiOff,
      label: "Network Offline",
      color: "bg-destructive text-destructive-foreground",
    },
    slow: {
      icon: AlertCircle,
      label: "Slow Connection",
      color: "bg-warning text-warning-foreground",
    },
  };

  const current = config[status];
  const Icon = current.icon;

  return (
    <AnimatePresence>
      {status !== "online" && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-6 right-6 z-50"
        >
          <Badge className={`${current.color} px-4 py-2 shadow-lg gap-2 backdrop-blur-sm`}>
            <Icon className="w-4 h-4" />
            <span className="font-medium">{current.label}</span>
          </Badge>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
