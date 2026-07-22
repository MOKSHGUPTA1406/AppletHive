import { useState } from "react";
import { ArrowLeft, Star, Zap, CheckCircle2, Play, Code, FileText, Lock } from "lucide-react";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { AppletManifest } from "../types/applet";
import Playground from "../components/Playground";
import CodeSnippets from "../components/CodeSnippets";

interface AppletDetailsPageProps {
    applet: AppletManifest;
    onBack: () => void;
    onExecute: (applet: AppletManifest) => void;
}

export default function AppletDetailsPage({ applet, onBack, onExecute }: AppletDetailsPageProps) {
    const [activeTab, setActiveTab] = useState<"playground" | "docs" | "sdk" | "security">("playground");
    const [selectedVersion, setSelectedVersion] = useState(applet.version);

    const getBackendBadgeLabel = (backend: string) => {
        if (backend === "publisher_infra") return "PUBLISHER INFRA";
        if (backend === "community_compute") return "COMMUNITY COMPUTE";
        if (backend === "external_api") return "EXTERNAL API";
        if (backend === "client_wasm") return "CLIENT WASM";
        return backend.toUpperCase();
    };

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            {/* Back Button */}
            <Button
                variant="ghost"
                size="sm"
                onClick={onBack}
                className="gap-2 text-xs text-muted-foreground hover:text-foreground h-8 px-2"
            >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Marketplace
            </Button>

            {/* Documentation Layout: Main Content Area + Sticky Execution Panel */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* Main Content Area (Left 2 Columns) */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Header Summary */}
                    <div className="space-y-3">
                        <div className="flex items-center gap-2 flex-wrap">
                            <Badge variant="outline" className="bg-muted font-mono text-[10px] text-foreground border-border/60">
                                {applet.runtime.toUpperCase()}
                            </Badge>
                            <Badge variant="outline" className="bg-muted/60 text-muted-foreground border-border/60 text-[10px]">
                                {getBackendBadgeLabel(applet.executionBackend)}
                            </Badge>
                            {applet.isVerifiedPublisher && (
                                <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-[10px] gap-1">
                                    <CheckCircle2 className="w-3 h-3" /> Verified Publisher
                                </Badge>
                            )}
                        </div>

                        <h1 className="text-2xl font-bold text-foreground tracking-tight">{applet.name}</h1>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            Published by <strong className="text-foreground">{applet.publisher}</strong> • Version {selectedVersion}
                        </p>
                    </div>

                    {/* Navigation Sub-Tabs */}
                    <div className="flex border-b border-border/60 gap-1 text-xs">
                        {[
                            { id: "playground", label: "Playground", icon: Play },
                            { id: "docs", label: "Documentation", icon: FileText },
                            { id: "sdk", label: "SDK Snippets", icon: Code },
                            { id: "security", label: "Security & Sandbox", icon: Lock },
                        ].map((t) => {
                            const Icon = t.icon;
                            return (
                                <button
                                    key={t.id}
                                    onClick={() => setActiveTab(t.id as any)}
                                    className={`flex items-center gap-1.5 px-3 py-2 font-medium border-b-2 transition-colors ${activeTab === t.id
                                            ? "border-primary text-primary font-semibold"
                                            : "border-transparent text-muted-foreground hover:text-foreground"
                                        }`}
                                >
                                    <Icon className="w-3.5 h-3.5" />
                                    <span>{t.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Tab Views */}
                    {activeTab === "playground" && (
                        <Playground applet={applet} selectedVersion={selectedVersion} />
                    )}

                    {activeTab === "docs" && (
                        <div className="bg-card border border-border/70 rounded-lg p-5 space-y-4 text-xs">
                            <h3 className="text-sm font-bold text-foreground">Technical Specification & Documentation</h3>
                            <div className="prose prose-invert text-xs text-muted-foreground leading-relaxed whitespace-pre-line">
                                {applet.fullDocsMarkdown || applet.description}
                            </div>
                        </div>
                    )}

                    {activeTab === "sdk" && (
                        <div className="space-y-3">
                            <p className="text-xs text-muted-foreground">Integrate this applet programmatically using your Consumer API Key:</p>
                            <CodeSnippets applet={applet} />
                        </div>
                    )}

                    {activeTab === "security" && (
                        <div className="bg-card border border-border/70 rounded-lg p-5 space-y-4 text-xs">
                            <h3 className="text-sm font-bold text-foreground">Automated Security Audit & Boundaries</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div className="bg-muted/40 p-3 rounded-md border border-border/50">
                                    <div className="font-semibold text-foreground">Container & Runtime Binary Audit</div>
                                    <div className="text-emerald-400 font-mono mt-1">{applet.securityScan.containerScan}</div>
                                </div>
                                <div className="bg-muted/40 p-3 rounded-md border border-border/50">
                                    <div className="font-semibold text-foreground">Sandbox Boundary</div>
                                    <div className="text-emerald-400 font-mono mt-1">{applet.securityScan.permissionAudit}</div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Sticky Right Execution & Pricing Panel */}
                <div className="space-y-4 sticky top-6">
                    <div className="bg-card border border-border/70 rounded-lg p-5 space-y-4 shadow-sm">
                        <div className="space-y-1">
                            <div className="text-xs text-muted-foreground">Total Execution Cost</div>
                            <div className="text-2xl font-bold font-mono text-primary">
                                {applet.pricing.totalCost === 0 ? "Free ($0)" : `${applet.pricing.totalCost} WEI`}
                            </div>
                        </div>

                        <Button
                            onClick={() => onExecute(applet)}
                            size="sm"
                            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-9 gap-1.5"
                        >
                            <Play className="w-4 h-4 fill-current" /> Execute Applet
                        </Button>

                        <div className="space-y-2 pt-2 border-t border-border/60 text-xs">
                            <div className="flex justify-between items-center text-muted-foreground">
                                <span>Version</span>
                                <Select value={selectedVersion} onValueChange={setSelectedVersion}>
                                    <SelectTrigger className="w-24 h-7 text-xs font-mono bg-muted/50 border-border/60">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {applet.versions?.map((v) => (
                                            <SelectItem key={v.version} value={v.version} className="text-xs font-mono">
                                                {v.version}
                                            </SelectItem>
                                        )) || <SelectItem value={applet.version}>{applet.version}</SelectItem>}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex justify-between items-center text-muted-foreground">
                                <span>Uptime</span>
                                <span className="font-semibold text-emerald-400">{applet.health.availability}%</span>
                            </div>

                            <div className="flex justify-between items-center text-muted-foreground">
                                <span>Avg Latency</span>
                                <span className="font-mono text-foreground">{applet.health.avgLatencyMs} ms</span>
                            </div>

                            <div className="flex justify-between items-center text-muted-foreground">
                                <span>Rating</span>
                                <span className="flex items-center gap-1 text-foreground font-semibold">
                                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                                    {applet.rating} ({applet.reviewCount})
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
