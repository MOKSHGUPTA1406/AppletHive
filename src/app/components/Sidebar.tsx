import { useState } from "react";
import { motion } from "motion/react";
import {
  Store,
  Bookmark,
  PlusCircle,
  Briefcase,
  Box,
  BarChart3,
  User,
  Settings,
  Wallet,
  LogOut,
  Zap,
  Eye,
  EyeOff,
  Building,
  CreditCard,
  LayoutDashboard
} from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useSettings } from "@/app/context/SettingsContext";

interface SidebarProps {
  currentPage: string;
  onPageChange: (page: string) => void;
  isWalletConnected: boolean;
  walletAddress: string;
  onConnectWallet: () => void;
  onDisconnectWallet: () => void;
}

export default function Sidebar({
  currentPage,
  onPageChange,
  isWalletConnected,
  walletAddress,
  onConnectWallet,
  onDisconnectWallet,
}: SidebarProps) {
  const { settings } = useSettings();
  const [isAddressVisible, setIsAddressVisible] = useState(false);

  const formatAddress = (addr: string) => {
    if (!addr) return "";
    if (isAddressVisible) return addr;
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

  const getNetworkLabel = (net: string) => {
    if (net === "mainnet") return "Mainnet";
    if (net === "testnet") return "Testnet";
    if (net === "devnet") return "Devnet";
    return net;
  };

  const renderNavGroup = (title: string, items: { id: string; label: string; icon: any }[]) => (
    <div className="space-y-1">
      <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80">{title}</div>
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = currentPage === item.id;

        return (
          <button
            key={item.id}
            onClick={() => onPageChange(item.id)}
            className={`
              w-full flex items-center gap-2.5 px-3 py-1.5 rounded-md text-xs font-medium
              transition-colors duration-150 text-left
              ${isActive
                ? "bg-primary/15 text-primary font-semibold border-l-2 border-primary pl-2.5"
                : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              }
            `}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="truncate">{item.label}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <aside className="w-60 bg-card/60 border-r border-border/60 flex flex-col h-screen text-xs select-none">
      {/* Logo & Workspace Pill */}
      <div className="p-4 space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-primary text-primary-foreground rounded-lg flex items-center justify-center font-bold text-sm shadow-sm shrink-0">
            <Zap className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h1 className="font-bold text-sm text-foreground tracking-tight leading-none">AppletHive</h1>
            <span className="text-[10px] text-muted-foreground">Developer Marketplace</span>
          </div>
        </div>

        {/* Lightweight Workspace Switcher */}
        <div className="bg-muted/40 p-2 rounded-md border border-border/50 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-foreground truncate">
            <Building className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            <span className="truncate font-medium">Personal Workspace</span>
          </div>
          <Badge variant="outline" className="text-[9px] h-3.5 px-1 bg-background text-muted-foreground border-border/50">
            Dev
          </Badge>
        </div>
      </div>

      <div className="h-px bg-border/60 mx-4" />

      {/* Wallet Connection Pill */}
      <div className="p-3">
        {!isWalletConnected ? (
          <Button
            onClick={onConnectWallet}
            className="w-full h-8 text-xs bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
            size="sm"
          >
            <Wallet className="w-3.5 h-3.5 mr-1.5" />
            Connect Wallet
          </Button>
        ) : (
          <div className="bg-muted/40 border border-border/50 rounded-md p-2.5 space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-muted-foreground">Wallet Connected</span>
              <button onClick={() => setIsAddressVisible(!isAddressVisible)} className="text-muted-foreground hover:text-foreground">
                {isAddressVisible ? <EyeOff size={11} /> : <Eye size={11} />}
              </button>
            </div>
            <div className="font-mono text-xs text-foreground truncate">{formatAddress(walletAddress)}</div>
            <Button
              onClick={onDisconnectWallet}
              variant="outline"
              size="sm"
              className="w-full h-6 text-[10px] border-border/60 hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="w-3 h-3 mr-1" /> Disconnect
            </Button>
          </div>
        )}
      </div>

      <div className="h-px bg-border/60 mx-4" />

      {/* Navigation Groups */}
      <nav className="flex-1 p-3 space-y-4 overflow-y-auto">
        {renderNavGroup("Consumer", [
          { id: "marketplace", label: "Marketplace", icon: Store },
          { id: "library", label: "My Library", icon: Bookmark },
          { id: "jobs", label: "My Jobs", icon: Briefcase },
        ])}

        {renderNavGroup("Publisher", [
          { id: "publisher-dashboard", label: "Studio Dashboard", icon: LayoutDashboard },
          { id: "publish", label: "Create Applet", icon: PlusCircle },
          { id: "my-applets", label: "My Applets", icon: Box },
          { id: "analytics", label: "Analytics", icon: BarChart3 },
          { id: "billing", label: "Billing & Revenue", icon: CreditCard },
        ])}

        {renderNavGroup("Developer Account", [
          { id: "profile", label: "Profile & Keys", icon: User },
          { id: "settings", label: "Settings", icon: Settings },
        ])}
      </nav>

      {/* Footer Info */}
      <div className="p-3 border-t border-border/60 text-[10px] text-muted-foreground flex justify-between items-center">
        <span>AppletHive v2.5</span>
        <span className="font-mono">{getNetworkLabel(settings.network)}</span>
      </div>
    </aside>
  );
}
