import { BarChart3, TrendingUp, Zap, Clock, ShieldCheck, Globe, Users } from "lucide-react";
import { Badge } from "../components/ui/badge";

export default function AnalyticsPage() {
    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
            {/* Header */}
            <div className="border-b border-border pb-6">
                <h1 className="text-2xl font-bold text-foreground">Publisher & Marketplace Analytics</h1>
                <p className="text-xs text-muted-foreground">Real-time revenue telemetry, execution volume trends, latency benchmarks, and regional node stats.</p>
            </div>

            {/* Top Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-card border border-border p-5 rounded-xl space-y-1">
                    <div className="text-xs text-muted-foreground">30-Day Revenue</div>
                    <div className="text-2xl font-bold text-primary font-mono">14,250 WEI</div>
                    <div className="text-[10px] text-emerald-400">↑ +18.4% from last month</div>
                </div>

                <div className="bg-card border border-border p-5 rounded-xl space-y-1">
                    <div className="text-xs text-muted-foreground">Execution Volume</div>
                    <div className="text-2xl font-bold text-foreground font-mono">112,540</div>
                    <div className="text-[10px] text-emerald-400">↑ +24.1% compute growth</div>
                </div>

                <div className="bg-card border border-border p-5 rounded-xl space-y-1">
                    <div className="text-xs text-muted-foreground">Overall Success Rate</div>
                    <div className="text-2xl font-bold text-emerald-400 font-mono">99.64%</div>
                    <div className="text-[10px] text-muted-foreground">0.36% retry recovery</div>
                </div>

                <div className="bg-card border border-border p-5 rounded-xl space-y-1">
                    <div className="text-xs text-muted-foreground">Median WASM Latency</div>
                    <div className="text-2xl font-bold text-foreground font-mono">118 ms</div>
                    <div className="text-[10px] text-muted-foreground">Optimal Sandbox Bounds</div>
                </div>
            </div>

            {/* Visual Analytics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Revenue & Volume Chart Mock */}
                <div className="bg-card border border-border rounded-xl p-6 space-y-4 shadow-sm">
                    <div className="flex justify-between items-center border-b border-border pb-3">
                        <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-primary" /> Daily Execution Volume & Revenue
                        </h3>
                        <Badge variant="outline" className="text-[10px]">30 Days</Badge>
                    </div>

                    <div className="h-48 flex items-end justify-between gap-2 pt-4 px-2">
                        {[40, 65, 50, 85, 95, 75, 110, 130, 105, 140, 160, 180, 150, 210, 240].map((val, idx) => (
                            <div key={idx} className="flex-1 flex flex-col items-center gap-1 group">
                                <div
                                    style={{ height: `${(val / 240) * 100}%` }}
                                    className="w-full bg-primary/80 group-hover:bg-primary rounded-t transition-all"
                                    title={`Day ${idx + 1}: ${val * 10} Executions`}
                                />
                            </div>
                        ))}
                    </div>
                    <div className="flex justify-between text-[10px] text-muted-foreground font-mono pt-2 border-t border-border">
                        <span>Jul 01</span>
                        <span>Jul 10</span>
                        <span>Jul 22 (Today)</span>
                    </div>
                </div>

                {/* Latency & Regional Node Distribution */}
                <div className="bg-card border border-border rounded-xl p-6 space-y-4 shadow-sm">
                    <div className="flex justify-between items-center border-b border-border pb-3">
                        <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
                            <Globe className="w-4 h-4 text-primary" /> Regional Compute Node Distribution
                        </h3>
                        <Badge variant="outline" className="text-[10px]">12,400 Active Nodes</Badge>
                    </div>

                    <div className="space-y-3 text-xs">
                        {[
                            { region: "North America (us-east)", nodes: "4,820 Nodes", share: "39%", latency: "42 ms" },
                            { region: "Europe Central (eu-west)", nodes: "3,910 Nodes", share: "31%", latency: "58 ms" },
                            { region: "Asia Pacific (ap-southeast)", nodes: "2,450 Nodes", share: "20%", latency: "95 ms" },
                            { region: "South America (sa-east)", nodes: "1,220 Nodes", share: "10%", latency: "140 ms" },
                        ].map((reg, idx) => (
                            <div key={idx} className="bg-muted/50 p-3 rounded-lg border border-border flex items-center justify-between">
                                <div>
                                    <div className="font-semibold text-foreground">{reg.region}</div>
                                    <div className="text-[10px] text-muted-foreground">{reg.nodes} ({reg.share})</div>
                                </div>
                                <div className="font-mono text-primary font-bold">{reg.latency}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
