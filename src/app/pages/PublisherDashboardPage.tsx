import { useState, useMemo } from "react";
import { LayoutDashboard, Plus, DollarSign, Zap, Star, ShieldCheck, TrendingUp, AlertTriangle, ArrowUpRight, CheckCircle2, Box } from "lucide-react";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { AppletManifest } from "../types/applet";
import { AppletRegistry } from "../services/AppletRegistry";

interface PublisherDashboardPageProps {
    onNavigatePublish: () => void;
    onSelectApplet: (applet: AppletManifest) => void;
}

export default function PublisherDashboardPage({ onNavigatePublish, onSelectApplet }: PublisherDashboardPageProps) {
    const applets = useMemo(() => AppletRegistry.getAllApplets(), []);

    const totalRevenue = applets.reduce((acc, a) => acc + (a.executionCount * a.pricing.basePrice), 0);
    const totalExecutions = applets.reduce((acc, a) => acc + a.executionCount, 0);

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-border pb-6">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Publisher Studio Dashboard</h1>
                    <p className="text-xs text-muted-foreground">Overview of your published applet services, revenue conversions, security alerts, and performance metrics.</p>
                </div>

                <Button onClick={onNavigatePublish} className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold gap-2">
                    <Plus className="w-4 h-4" /> Create New Applet
                </Button>
            </div>

            {/* Core Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-card border border-border p-5 rounded-xl space-y-1 shadow-sm">
                    <div className="text-xs text-muted-foreground">Total Publisher Revenue</div>
                    <div className="text-2xl font-bold text-primary font-mono">{totalRevenue.toLocaleString()} WEI</div>
                    <div className="text-[10px] text-emerald-400 font-medium">85% Payout Split • Pending Payout: 1,400 WEI</div>
                </div>

                <div className="bg-card border border-border p-5 rounded-xl space-y-1 shadow-sm">
                    <div className="text-xs text-muted-foreground">Total Executions</div>
                    <div className="text-2xl font-bold text-foreground font-mono">{totalExecutions.toLocaleString()}</div>
                    <div className="text-[10px] text-emerald-400 font-medium">↑ +22.4% compute growth this week</div>
                </div>

                <div className="bg-card border border-border p-5 rounded-xl space-y-1 shadow-sm">
                    <div className="text-xs text-muted-foreground">Marketplace Conversion Rate</div>
                    <div className="text-2xl font-bold text-emerald-400 font-mono">14.8%</div>
                    <div className="text-[10px] text-muted-foreground">Views to Paid Execution</div>
                </div>

                <div className="bg-card border border-border p-5 rounded-xl space-y-1 shadow-sm">
                    <div className="text-xs text-muted-foreground">Publisher Status</div>
                    <div className="text-lg font-bold text-foreground flex items-center gap-1.5 pt-1">
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        <span>Verified Publisher</span>
                    </div>
                    <div className="text-[10px] text-emerald-400">0 Security Alerts Pending</div>
                </div>
            </div>

            {/* Publisher Performance Summary & Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Active Published Applets Overview */}
                <div className="lg:col-span-2 bg-card border border-border rounded-xl p-6 space-y-4 shadow-sm">
                    <div className="flex justify-between items-center border-b border-border pb-3">
                        <h3 className="font-bold text-base text-foreground flex items-center gap-2">
                            <Box className="w-5 h-5 text-primary" /> Active Applets Performance
                        </h3>
                    </div>

                    <div className="space-y-3">
                        {applets.map((applet) => (
                            <div key={applet.id} className="bg-muted/50 p-4 rounded-xl border border-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <h4 onClick={() => onSelectApplet(applet)} className="font-bold text-sm text-foreground hover:text-primary cursor-pointer">{applet.name}</h4>
                                        <Badge variant="outline" className="font-mono text-[10px] bg-background">{applet.version}</Badge>
                                        <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-400 border-emerald-500/20">{applet.state}</Badge>
                                    </div>
                                    <p className="text-muted-foreground text-xs">{applet.shortSummary}</p>
                                </div>

                                <div className="flex items-center gap-5">
                                    <div className="text-right">
                                        <div className="text-muted-foreground text-[10px]">Executions</div>
                                        <div className="font-bold font-mono text-foreground">{applet.executionCount.toLocaleString()}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-muted-foreground text-[10px]">Revenue</div>
                                        <div className="font-bold font-mono text-primary">{(applet.executionCount * applet.pricing.basePrice).toLocaleString()} WEI</div>
                                    </div>
                                    <Button size="sm" variant="outline" onClick={() => onSelectApplet(applet)} className="text-xs h-8">
                                        Manage
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right Column: Security Alerts & Recent Reviews */}
                <div className="space-y-6">
                    <div className="bg-card border border-border rounded-xl p-6 space-y-4 shadow-sm">
                        <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4 text-emerald-400" /> Security Audit Status
                        </h3>
                        <div className="bg-emerald-950/40 border border-emerald-800 p-3 rounded-lg text-xs space-y-1">
                            <div className="font-bold text-emerald-400">All 4 Applet Manifests Clean</div>
                            <p className="text-emerald-300 text-[11px]">0 CVE vulnerabilities detected across container & WASM runtimes.</p>
                        </div>
                    </div>

                    <div className="bg-card border border-border rounded-xl p-6 space-y-4 shadow-sm">
                        <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
                            <Star className="w-4 h-4 text-amber-400 fill-amber-400" /> Recent Consumer Reviews
                        </h3>
                        <div className="space-y-3 text-xs">
                            <div className="bg-muted/50 p-3 rounded-lg border border-border space-y-1">
                                <div className="flex justify-between items-center">
                                    <span className="font-semibold text-foreground">0x91c2...49b7</span>
                                    <span className="text-amber-400 font-bold">★★★★★ 5.0</span>
                                </div>
                                <p className="text-muted-foreground text-[11px]">"Extremely fast execution latency and clean output JSON payload."</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
