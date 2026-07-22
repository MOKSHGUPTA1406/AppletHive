import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Toaster } from "./components/ui/sonner";
import { toast } from "sonner";
import Sidebar from "./components/Sidebar";
import MarketplacePage from "./pages/MarketplacePage";
import AppletDetailsPage from "./pages/AppletDetailsPage";
import LibraryPage from "./pages/LibraryPage";
import PublishPage from "./pages/PublishPage";
import JobsPage from "./pages/JobsPage";
import PublisherDashboardPage from "./pages/PublisherDashboardPage";
import PublisherAppletsPage from "./pages/PublisherAppletsPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import BillingPage from "./pages/BillingPage";
import ProfilePage from "./pages/ProfilePage";
import SettingsPage from "./pages/SettingsPage";
import NetworkStatus from "./components/NetworkStatus";
import ExecuteModal from "./components/ExecuteModal";
import { AppletManifest } from "./types/applet";

type Page =
  | "marketplace"
  | "library"
  | "jobs"
  | "publisher-dashboard"
  | "publish"
  | "my-applets"
  | "analytics"
  | "billing"
  | "profile"
  | "settings"
  | "applet-details";

import { endpoints } from "@/services/api";
import { connectSocket, disconnectSocket } from "@/services/socket";

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>("marketplace");
  const [selectedApplet, setSelectedApplet] = useState<AppletManifest | null>(null);
  const [executingApplet, setExecutingApplet] = useState<AppletManifest | null>(null);

  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");

  useEffect(() => {
    const savedAddress = localStorage.getItem("walletAddress");
    if (savedAddress) {
      setWalletAddress(savedAddress);
      setIsWalletConnected(true);
      connectSocket(savedAddress);
    }

    if (window.ethereum) {
      const handleAccountsChanged = (accounts: any[]) => {
        if (accounts.length > 0) {
          const newAddress = accounts[0];
          endpoints.auth.login(newAddress).then((user) => {
            localStorage.setItem("walletAddress", user.walletAddress);
            setWalletAddress(user.walletAddress);
            setIsWalletConnected(true);
            connectSocket(user.walletAddress);
          });
        } else {
          handleDisconnectWallet();
        }
      };

      window.ethereum.on('accountsChanged', handleAccountsChanged);

      return () => {
        if (window.ethereum && window.ethereum.removeListener) {
          window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        }
      };
    }
  }, []);

  const handleConnectWallet = async () => {
    if (typeof window.ethereum === "undefined") {
      alert("Please install MetaMask to connect your wallet!");
      return;
    }

    try {
      await window.ethereum.request({
        method: "wallet_requestPermissions",
        params: [{ eth_accounts: {} }],
      });

      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      if (accounts && accounts.length > 0) {
        const address = accounts[0];
        const user = await endpoints.auth.login(address);

        localStorage.setItem("walletAddress", user.walletAddress);
        setWalletAddress(user.walletAddress);
        setIsWalletConnected(true);

        connectSocket(user.walletAddress);
        toast.success("Wallet Connected", {
          description: `Connected: ${address.slice(0, 6)}...${address.slice(-4)}`
        });
      }
    } catch (error) {
      console.error("Login failed", error);
      toast.error("Failed to connect wallet");
    }
  };

  const handleDisconnectWallet = () => {
    localStorage.removeItem("walletAddress");
    setIsWalletConnected(false);
    setWalletAddress("");
    disconnectSocket();
  };

  const handleSelectApplet = (applet: AppletManifest) => {
    setSelectedApplet(applet);
    setCurrentPage("applet-details");
  };

  const handleExecuteApplet = (applet: AppletManifest) => {
    setExecutingApplet(applet);
  };

  const renderPage = () => {
    switch (currentPage) {
      case "marketplace":
        return (
          <MarketplacePage
            onSelectApplet={handleSelectApplet}
            onExecuteApplet={handleExecuteApplet}
            onNavigatePublish={() => setCurrentPage("publish")}
          />
        );

      case "applet-details":
        if (!selectedApplet) return <MarketplacePage onSelectApplet={handleSelectApplet} onExecuteApplet={handleExecuteApplet} onNavigatePublish={() => setCurrentPage("publish")} />;
        return (
          <AppletDetailsPage
            applet={selectedApplet}
            onBack={() => setCurrentPage("marketplace")}
            onExecute={handleExecuteApplet}
          />
        );

      case "library":
        return (
          <LibraryPage
            onSelectApplet={handleSelectApplet}
            onExecuteApplet={handleExecuteApplet}
          />
        );

      case "jobs":
        return <JobsPage />;

      case "publisher-dashboard":
        return (
          <PublisherDashboardPage
            onNavigatePublish={() => setCurrentPage("publish")}
            onSelectApplet={handleSelectApplet}
          />
        );

      case "publish":
        return (
          <PublishPage
            onPublishSuccess={(manifest) => {
              setSelectedApplet(manifest);
              setCurrentPage("applet-details");
            }}
          />
        );

      case "my-applets":
        return (
          <PublisherAppletsPage
            onNavigatePublish={() => setCurrentPage("publish")}
            onSelectApplet={handleSelectApplet}
          />
        );

      case "analytics":
        return <AnalyticsPage />;

      case "billing":
        return <BillingPage />;

      case "profile":
        return <ProfilePage />;

      case "settings":
        return <SettingsPage isWalletConnected={isWalletConnected} walletAddress={walletAddress} />;

      default:
        return (
          <MarketplacePage
            onSelectApplet={handleSelectApplet}
            onExecuteApplet={handleExecuteApplet}
            onNavigatePublish={() => setCurrentPage("publish")}
          />
        );
    }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar Navigation */}
      <Sidebar
        currentPage={currentPage}
        onPageChange={(page) => setCurrentPage(page as Page)}
        isWalletConnected={isWalletConnected}
        walletAddress={walletAddress}
        onConnectWallet={handleConnectWallet}
        onDisconnectWallet={handleDisconnectWallet}
      />

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage + (selectedApplet?.id || "")}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{
              duration: 0.25,
              ease: [0.4, 0, 0.2, 1],
            }}
            className="min-h-full"
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* 100% Manifest-Driven Execution Modal */}
      {executingApplet && (
        <ExecuteModal
          applet={executingApplet}
          isOpen={!!executingApplet}
          onClose={() => setExecutingApplet(null)}
        />
      )}

      {/* Network Status Indicator */}
      <NetworkStatus />

      {/* Toast Notifications */}
      <Toaster />
    </div>
  );
}
