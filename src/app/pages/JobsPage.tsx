import { useState, useEffect, useMemo } from "react";
import { Briefcase, CheckCircle2, Clock, Terminal, Download, ShieldCheck, ChevronDown, ChevronUp, Link as LinkIcon, RefreshCw, Search, Copy, Check, Filter } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { JobExecution } from "../types/applet";
import { AppletRegistry } from "../services/AppletRegistry";
import { toast } from "sonner";

export default function JobsPage() {
    const [jobs, setJobs] = useState<JobExecution[]>(() => AppletRegistry.getJobExecutions());
    const [searchQuery, setSearchQuery] = useState("");
    const [tab, setTab] = useState<"all" | "live" | "demo">("all");
    const [expandedJobId, setExpandedJobId] = useState<string | null>(null);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    useEffect(() => {
        setJobs(AppletRegistry.getJobExecutions());
    }, []);

    const filteredJobs = useMemo(() => {
        return jobs.filter(j => {
            const isDemo = j.id.includes("demo") || j.appletName.includes("Demo");
            if (tab === "live" && isDemo) return false;
            if (tab === "demo" && !isDemo) return false;

            const q = searchQuery.toLowerCase().trim();
            if (!q) return true;
            return j.appletName.toLowerCase().includes(q) || j.id.toLowerCase().includes(q) || j.publisher.toLowerCase().includes(q);
        });
    }, [jobs, tab, searchQuery]);

    const handleCopyOutput = (job: JobExecution) => {
        navigator.clipboard.writeText(JSON.stringify(job.outputData, null, 2));
        setCopiedId(job.id);
        toast.success("Job output JSON copied to clipboard!");
        setTimeout(() => setCopiedId(null), 2000);
    };

    const handleDownloadOutput = (job: JobExecution) => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(job.outputData, null, 2));
        const anchor = document.createElement("a");
        anchor.setAttribute("href", dataStr);
        anchor.setAttribute("download", `${job.appletName}_${job.id}_output.json`);
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        toast.success("Job execution output file downloaded!");
    };

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-border pb-6">
                <div>
                    <h1 className="text-2xl font-bold text-foreground tracking-tight">Job Executions Ledger</h1>
                    <p className="text-xs text-muted-foreground">SaaS execution history with real-time logs, escrow verification, and Live vs. Demo tracking.</p>
                </div>

                <div className="flex items-center gap-3">
                    <Button variant="outline" size="sm" onClick={() => setJobs(AppletRegistry.getJobExecutions())} className="gap-1.5 text-xs border-border">
                        <RefreshCw className="w-3.5 h-3.5" /> Refresh Jobs
                    </Button>
                </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="relative flex-1 max-w-md w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                        placeholder="Filter by job ID, applet name, or publisher..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9 text-xs h-9 bg-card border-border"
                    />
                </div>

                <div className="flex gap-1 bg-card p-1 rounded-lg border border-border text-xs">
                    {[
                        { id: "all", label: `All Jobs (${jobs.length})` },
                        { id: "live", label: "Live Executions" },
                        { id: "demo", label: "Demo Simulations" },
                    ].map((t) => (
                        <button
                            key={t.id}
                            onClick={() => setTab(t.id as any)}
                            className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${tab === t.id ? "bg-primary text-primary-foreground font-semibold" : "text-muted-foreground hover:text-foreground"}`}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Professional SaaS Data Table */}
            {filteredJobs.length === 0 ? (
                <div className="text-center py-16 bg-card border border-border rounded-xl space-y-3">
                    <Briefcase className="w-10 h-10 text-muted-foreground mx-auto opacity-50" />
                    <h3 className="text-sm font-semibold text-foreground">No Execution Jobs Recorded</h3>
                    <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                        Execute applets from the Marketplace or Playground to generate real-time execution entries.
                    </p>
                </div>
            ) : (
                <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-muted/60 border-b border-border text-muted-foreground font-semibold uppercase tracking-wider text-[10px]">
                                <tr>
                                    <th className="py-3 px-4">Job ID & Applet</th>
                                    <th className="py-3 px-4">Execution Mode</th>
                                    <th className="py-3 px-4">Status</th>
                                    <th className="py-3 px-4">Latency</th>
                                    <th className="py-3 px-4">Cost</th>
                                    <th className="py-3 px-4">Date</th>
                                    <th className="py-3 px-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {filteredJobs.map((job) => {
                                    const isExpanded = expandedJobId === job.id;
                                    const isDemo = job.id.includes("demo") || job.appletName.includes("Demo");

                                    return (
                                        <tr key={job.id} className="hover:bg-muted/40 transition-colors">
                                            <td className="py-3.5 px-4">
                                                <div className="font-semibold text-foreground">{job.appletName}</div>
                                                <div className="font-mono text-[10px] text-muted-foreground">{job.id}</div>
                                            </td>

                                            <td className="py-3.5 px-4">
                                                {isDemo ? (
                                                    <Badge variant="outline" className="bg-amber-500/10 text-amber-400 border-amber-500/20 text-[10px] font-mono">
                                                        [DEMO MODE]
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-[10px] font-mono">
                                                        [LIVE EXECUTION]
                                                    </Badge>
                                                )}
                                            </td>

                                            <td className="py-3.5 px-4">
                                                <div className="inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded text-[10px] font-medium border border-emerald-500/20">
                                                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                                                    <span>Completed</span>
                                                </div>
                                            </td>

                                            <td className="py-3.5 px-4 font-mono font-semibold text-foreground">
                                                {job.executionTimeMs} ms
                                            </td>

                                            <td className="py-3.5 px-4 font-mono font-semibold text-primary">
                                                {isDemo ? "$0 (Free)" : `${job.pricing.totalCost} WEI`}
                                            </td>

                                            <td className="py-3.5 px-4 text-muted-foreground whitespace-nowrap">
                                                {new Date(job.createdAt).toLocaleTimeString()}
                                            </td>

                                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleCopyOutput(job)}
                                                        className="h-7 w-7 p-0"
                                                        title="Copy Output JSON"
                                                    >
                                                        {copiedId === job.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                                    </Button>

                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleDownloadOutput(job)}
                                                        className="h-7 w-7 p-0"
                                                        title="Download JSON Output"
                                                    >
                                                        <Download className="w-3.5 h-3.5" />
                                                    </Button>

                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => setExpandedJobId(isExpanded ? null : job.id)}
                                                        className="h-7 text-xs px-2 gap-1 text-muted-foreground hover:text-foreground"
                                                    >
                                                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
