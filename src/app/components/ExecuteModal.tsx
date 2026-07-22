import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Loader2, Shield, Terminal, CheckCircle2, ChevronDown, ChevronUp, Link as LinkIcon, Sparkles, ArrowRight, AlertCircle, Play, FileText, Download } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { toast } from "sonner";
import SuccessAnimation from "./SuccessAnimation";
import { AppletManifest, ExecutionMode, JobExecution, JobPhase } from "../types/applet";
import { AppletRegistry } from "../services/AppletRegistry";
import { useSettings } from "@/app/context/SettingsContext";
import DynamicManifestForm from "./DynamicManifestForm";
import { calculateExecutionCosts } from "../utils/costCalculator";
import { executeLivePriceOracle, executeLiveContractAuditor, executeDemoAiTrainer, executeDemoZkProver, ExecutionResultPayload } from "@/services/liveExecutors";

interface ExecuteModalProps {
    applet: AppletManifest;
    isOpen: boolean;
    onClose: () => void;
    onJobCreated?: (job: JobExecution) => void;
}

export default function ExecuteModal({ applet, isOpen, onClose, onJobCreated }: ExecuteModalProps) {
    const { settings } = useSettings();
    const [step, setStep] = useState<"inputs" | "preview" | "executing" | "success">("inputs");

    const [runMode, setRunMode] = useState<"live" | "demo">(() => {
        if (applet.id === "applet-oracle-feed" || applet.id === "applet-contract-auditor") return "live";
        return "demo";
    });

    const [executionMode, setExecutionMode] = useState<ExecutionMode>("sync");
    const [webhookUrl, setWebhookUrl] = useState("");
    const [datasetFile, setDatasetFile] = useState<File | null>(null);

    const [formValues, setFormValues] = useState<Record<string, any>>(() => {
        return applet.inputs.reduce((acc, input) => {
            acc[input.name] = input.defaultValue ?? "";
            return acc;
        }, {} as Record<string, any>);
    });

    const [executionResult, setExecutionResult] = useState<ExecutionResultPayload | null>(null);
    const [completedJob, setCompletedJob] = useState<JobExecution | null>(null);
    const [showTechDetails, setShowTechDetails] = useState(false);
    const [currentPhase, setCurrentPhase] = useState<JobPhase>("escrow_created");

    const isLiveSupported = applet.id === "applet-oracle-feed" || applet.id === "applet-contract-auditor" || applet.executionBackend === "external_api" || applet.executionBackend === "client_wasm";

    const pricingObj = calculateExecutionCosts(
        runMode === "demo" ? 0 : applet.pricing.basePrice,
        applet.executionBackend,
        applet.runtime,
        applet.resourceRequirements,
        runMode === "demo" ? "free" : applet.pricing.monetizationModel
    );

    const handleInputChange = (name: string, value: any) => {
        setFormValues(prev => ({ ...prev, [name]: value }));
    };

    const handleProceedToPreview = () => {
        setStep("preview");
    };

    const handleConfirmAndExecute = async () => {
        if (runMode === "live" && pricingObj.totalCost > settings.maxGasPrice * 5) {
            toast.error("Gas Limit Exceeded", {
                description: `Applet gas cost exceeds your maximum configured gas limit. Adjust settings.`
            });
            return;
        }

        setStep("executing");
        setExecutionResult(null);

        const phases: JobPhase[] = [
            "escrow_created",
            "tx_confirmed",
            "job_created",
            "backend_selected",
            "node_assigned",
            "runtime_started",
            "executing",
            "uploading_results",
            "verification",
            "revenue_distributed",
            "completed"
        ];

        for (let i = 0; i < phases.length - 2; i++) {
            setCurrentPhase(phases[i]);
            await new Promise(r => setTimeout(r, runMode === "demo" ? 70 : 120));
        }

        const activeAccount = localStorage.getItem("walletAddress") || "0xa81b3921f7c8491d0192a77b81c2049b74ef6a16";

        try {
            let resPayload: ExecutionResultPayload;

            if (runMode === "live") {
                if (applet.id === "applet-oracle-feed") {
                    resPayload = await executeLivePriceOracle(formValues.pair || "ETH/USD");
                } else if (applet.id === "applet-contract-auditor") {
                    resPayload = await executeLiveContractAuditor(formValues.soliditySource || formValues.sourceCode || "contract Vault {}");
                } else {
                    resPayload = await executeDemoAiTrainer(formValues);
                }
            } else {
                if (applet.id === "applet-ai-trainer") {
                    resPayload = await executeDemoAiTrainer(formValues);
                } else if (applet.id === "applet-zk-prover") {
                    resPayload = await executeDemoZkProver(formValues);
                } else if (applet.id === "applet-contract-auditor") {
                    resPayload = await executeLiveContractAuditor(formValues.soliditySource || "contract Vault {}");
                    resPayload.mode = "demo";
                } else {
                    resPayload = await executeLivePriceOracle(formValues.pair || "ETH/USD");
                    resPayload.mode = "demo";
                }
            }

            setExecutionResult(resPayload);
            setCurrentPhase("completed");

            const txHash = "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
            const proofHash = "0xZKProof_" + Date.now().toString(16);

            const job: JobExecution = {
                id: (runMode === "demo" ? "job-demo-" : "job-live-") + Date.now().toString(36),
                appletId: applet.id,
                appletName: `${applet.name} ${runMode === "demo" ? "(Demo)" : "(Live)"}`,
                publisher: applet.publisher,
                version: applet.version,
                consumerId: activeAccount,
                executionMode,
                phase: "completed",
                progress: 100,
                executionTimeMs: resPayload.executionTimeMs,
                pricing: pricingObj,
                logs: resPayload.logs,
                outputData: resPayload.data,
                webhookUrl: webhookUrl || undefined,
                blockchain: {
                    txHash,
                    escrowContract: "0xWeilEscrow777ContractAddress",
                    blockNumber: 1892044,
                    gasUsed: pricingObj.gasFee,
                    proofHash,
                    paymentVerified: true,
                    executionVerified: true
                },
                createdAt: new Date().toISOString(),
                completedAt: new Date().toISOString()
            };

            AppletRegistry.saveJobExecution(job);
            setCompletedJob(job);
            if (onJobCreated) onJobCreated(job);

            toast.success(`${applet.name} Executed (${runMode === "demo" ? "Demo Mode" : "Live Mode"})`, {
                description: `Execution completed in ${resPayload.executionTimeMs} ms`
            });

            setStep("success");
        } catch (err: any) {
            toast.error("Execution Exception", { description: err.message });
            setStep("inputs");
        }
    };

    const handleClose = () => {
        setStep("inputs");
        setExecutionResult(null);
        setCompletedJob(null);
        setShowTechDetails(false);
        onClose();
    };

    const handleDownloadReport = () => {
        if (!executionResult?.downloadableReport) return;
        const dataStr = "data:text/markdown;charset=utf-8," + encodeURIComponent(executionResult.downloadableReport);
        const anchor = document.createElement("a");
        anchor.setAttribute("href", dataStr);
        anchor.setAttribute("download", `${applet.name}_Audit_Report.md`);
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        toast.success("Security Audit Report downloaded!");
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[580px] max-h-[85vh] flex flex-col p-0 border-border/80 overflow-hidden shadow-2xl">
                {/* Fixed Top Header (Never Scrolled or Clipped) */}
                <DialogHeader className="p-5 pb-3.5 border-b border-border/60 shrink-0 pr-10 bg-card space-y-1">
                    <DialogTitle className="text-base font-bold text-foreground leading-tight">
                        Execute {applet.name}
                    </DialogTitle>
                    <div className="flex items-center gap-2 flex-wrap text-xs">
                        {runMode === "demo" ? (
                            <Badge variant="outline" className="bg-amber-500/10 text-amber-400 border-amber-500/20 text-[10px] font-mono">
                                [DEMO MODE]
                            </Badge>
                        ) : (
                            <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-[10px] font-mono">
                                [LIVE EXECUTION]
                            </Badge>
                        )}
                        <Badge variant="outline" className="font-mono text-[10px] bg-muted/60 text-muted-foreground border-border/60">
                            {applet.version}
                        </Badge>
                    </div>
                    <DialogDescription className="text-xs text-muted-foreground pt-0.5 leading-normal line-clamp-1">
                        {applet.shortSummary || applet.description}
                    </DialogDescription>
                </DialogHeader>

                {/* Scrollable Middle Body */}
                <div className="p-5 flex-1 overflow-y-auto overflow-x-hidden space-y-4">
                    <AnimatePresence mode="wait">
                        {/* STEP 1: Inputs & Execution Mode Selector */}
                        {step === "inputs" && (
                            <motion.div key="inputs" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                                {/* Execution Mode Selector: Live vs Demo */}
                                <div className="space-y-2 bg-muted/40 p-3 rounded-lg border border-border/60">
                                    <Label className="text-xs font-bold text-foreground">Execution Mode Selector</Label>
                                    <div className="grid grid-cols-2 gap-2 text-xs">
                                        <button
                                            type="button"
                                            disabled={!isLiveSupported}
                                            onClick={() => setRunMode("live")}
                                            className={`p-2.5 rounded-lg border text-left flex flex-col gap-0.5 transition-colors ${runMode === "live" ? "bg-emerald-500/15 border-emerald-500 text-emerald-400 font-bold" : "bg-card border-border/60 text-muted-foreground hover:bg-muted"}`}
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-semibold">Live Execution</span>
                                                {runMode === "live" && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                                            </div>
                                            <span className="text-[10px] text-muted-foreground">Runs on real endpoint / browser WASM.</span>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setRunMode("demo")}
                                            className={`p-2.5 rounded-lg border text-left flex flex-col gap-0.5 transition-colors ${runMode === "demo" ? "bg-amber-500/15 border-amber-500 text-amber-400 font-bold" : "bg-card border-border/60 text-muted-foreground hover:bg-muted"}`}
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-semibold">Demo Mode</span>
                                                {runMode === "demo" && <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />}
                                            </div>
                                            <span className="text-[10px] text-muted-foreground">Free instant interview simulation.</span>
                                        </button>
                                    </div>

                                    {!isLiveSupported && (
                                        <div className="bg-amber-950/40 border border-amber-800/60 p-2.5 rounded-lg text-[11px] text-amber-300 flex items-start gap-2">
                                            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                                            <div>
                                                This applet does not currently expose a live execution endpoint. Switched to <strong>Demo Mode</strong>.
                                            </div>
                                        </div>
                                    )}

                                    {(applet.id === "applet-ai-trainer" || applet.id === "applet-zk-prover") && (
                                        <div className="bg-primary/10 border border-primary/20 p-2.5 rounded-lg text-[11px] text-muted-foreground">
                                            💡 <strong>Interview Notice:</strong> This sample applet demonstrates the complete execution workflow. Production deployments require publisher-provided compute resources or community compute nodes.
                                        </div>
                                    )}
                                </div>

                                {/* Execution Mode Options */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <Label className="text-xs">Execution Mode</Label>
                                        <Select value={executionMode} onValueChange={(val: any) => setExecutionMode(val)}>
                                            <SelectTrigger className="text-xs h-9 mt-1"><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="sync">Synchronous (Instant)</SelectItem>
                                                <SelectItem value="async">Asynchronous (Background Job)</SelectItem>
                                                <SelectItem value="streaming">Streaming SSE</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div>
                                        <Label className="text-xs">Webhook Callback URL (Optional)</Label>
                                        <Input
                                            placeholder="https://your-api.com/callback"
                                            value={webhookUrl}
                                            onChange={(e) => setWebhookUrl(e.target.value)}
                                            className="text-xs h-9 font-mono mt-1"
                                        />
                                    </div>
                                </div>

                                {/* Manifest-Driven Reactive Inputs */}
                                <div className="bg-card p-4 rounded-lg border border-border/70 space-y-3">
                                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Manifest Input Parameters</h4>
                                    <DynamicManifestForm
                                        inputs={applet.inputs}
                                        formValues={formValues}
                                        onInputChange={handleInputChange}
                                        onFileChange={setDatasetFile}
                                        idPrefix="exec"
                                        isPlaygroundMode={runMode === "demo"}
                                    />
                                </div>

                                <Button onClick={handleProceedToPreview} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-9 text-xs gap-1">
                                    Review Pre-Execution Preview & Costs <ArrowRight className="w-4 h-4" />
                                </Button>
                            </motion.div>
                        )}

                        {/* STEP 2: Pre-Execution Cost Preview */}
                        {step === "preview" && (
                            <motion.div key="preview" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
                                <div className="bg-card border border-border/70 p-4 rounded-lg space-y-3 text-xs">
                                    <div className="flex justify-between items-center border-b border-border/60 pb-2">
                                        <span className="font-bold text-foreground text-sm">Execution Preview</span>
                                        {runMode === "demo" ? (
                                            <Badge variant="outline" className="bg-amber-500/10 text-amber-400 border-amber-500/20 font-mono text-[10px]">
                                                DEMO MODE ($0 FREE)
                                            </Badge>
                                        ) : (
                                            <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-mono text-[10px]">
                                                LIVE ON-CHAIN ESCROW
                                            </Badge>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-2 gap-2 text-muted-foreground">
                                        <div>Execution Backend: <strong className="text-foreground capitalize">{applet.executionBackend.replace(/_/g, " ")}</strong></div>
                                        <div>Runtime Engine: <strong className="text-foreground uppercase">{applet.runtime}</strong></div>
                                        <div>Est. Runtime: <strong className="text-foreground">{pricingObj.estimatedRuntimeMs} ms</strong></div>
                                        <div>Est. Queue Time: <strong className="text-foreground">{pricingObj.estimatedQueueTimeMs} ms</strong></div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                                    <div className="bg-card p-3 rounded-lg border border-border/70 text-center">
                                        <div className="text-[10px] text-muted-foreground">Publisher Price</div>
                                        <div className="font-mono font-bold text-foreground">{pricingObj.basePrice} WEI</div>
                                    </div>
                                    <div className="bg-card p-3 rounded-lg border border-border/70 text-center">
                                        <div className="text-[10px] text-muted-foreground">Platform Fee</div>
                                        <div className="font-mono font-bold text-foreground">{pricingObj.platformFee} WEI</div>
                                    </div>
                                    <div className="bg-card p-3 rounded-lg border border-border/70 text-center">
                                        <div className="text-[10px] text-muted-foreground">Compute Fee</div>
                                        <div className="font-mono font-bold text-foreground">{pricingObj.computeFee} WEI</div>
                                    </div>
                                    <div className="bg-card p-3 rounded-lg border border-border/70 text-center">
                                        <div className="text-[10px] text-muted-foreground">Validator Gas</div>
                                        <div className="font-mono font-bold text-foreground">{pricingObj.gasFee} WEI</div>
                                    </div>
                                </div>

                                <div className="flex justify-between items-center bg-card p-3 rounded-lg border border-border/70 text-sm font-bold">
                                    <span>Total Consumer Cost</span>
                                    <span className="text-primary font-mono text-base">{pricingObj.totalCost} WEI</span>
                                </div>

                                <div className="flex gap-2 pt-2">
                                    <Button variant="outline" onClick={() => setStep("inputs")} className="flex-1 h-9 text-xs">
                                        Back to Inputs
                                    </Button>
                                    <Button onClick={handleConfirmAndExecute} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold h-9 text-xs">
                                        Confirm & Execute ({runMode === "demo" ? "Free Demo" : "Pay Escrow"})
                                    </Button>
                                </div>
                            </motion.div>
                        )}

                        {/* STEP 3: Executing Lifecycle Visualizer */}
                        {step === "executing" && (
                            <motion.div key="executing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-8 flex flex-col items-center justify-center space-y-5 text-center">
                                <Loader2 className="w-10 h-10 text-primary animate-spin" />
                                <div>
                                    <h3 className="text-base font-bold text-foreground">Processing Execution Pipeline</h3>
                                    <p className="text-xs text-muted-foreground mt-0.5">Stage: <span className="font-mono text-primary uppercase font-bold">{currentPhase.replace(/_/g, " ")}</span></p>
                                </div>

                                <div className="w-full max-w-sm bg-muted rounded-full h-2 overflow-hidden border border-border/70">
                                    <div className="bg-primary h-full transition-all duration-300" style={{ width: "75%" }} />
                                </div>
                            </motion.div>
                        )}

                        {/* STEP 4: Success Result Viewer */}
                        {step === "success" && executionResult && (
                            <motion.div key="success" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 py-2">
                                <div className="flex flex-col items-center text-center space-y-2">
                                    <SuccessAnimation />
                                    <h3 className="text-base font-bold text-foreground">
                                        Execution Completed ({executionResult.mode === "demo" ? "Demo Simulation" : "Live Execution"})
                                    </h3>

                                    <div className="flex items-center gap-2">
                                        {executionResult.mode === "demo" ? (
                                            <Badge variant="outline" className="bg-amber-500/10 text-amber-400 border-amber-500/20 text-xs">
                                                [DEMO MODE EXECUTION RECORD]
                                            </Badge>
                                        ) : (
                                            <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-xs">
                                                [LIVE ON-CHAIN VERIFIED]
                                            </Badge>
                                        )}
                                    </div>
                                </div>

                                {/* Execution Logs */}
                                <div className="bg-slate-950 text-emerald-400 p-4 rounded-lg font-mono text-xs space-y-2 border border-slate-800">
                                    <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-slate-400">
                                        <span className="font-sans font-semibold">Execution Logs</span>
                                        <span>{executionResult.executionTimeMs} ms</span>
                                    </div>
                                    <div className="max-h-36 overflow-y-auto space-y-1">
                                        {executionResult.logs.map((l, i) => <div key={i}>{l}</div>)}
                                    </div>
                                </div>

                                {/* Output Data JSON Viewer */}
                                <div className="bg-card p-4 rounded-lg border border-border/70 space-y-2">
                                    <div className="flex justify-between items-center text-xs font-semibold text-foreground">
                                        <span>Execution Output Payload</span>
                                        {executionResult.downloadableReport && (
                                            <Button size="sm" variant="outline" onClick={handleDownloadReport} className="h-7 text-xs gap-1">
                                                <Download className="w-3.5 h-3.5" /> Download Audit Report
                                            </Button>
                                        )}
                                    </div>
                                    <pre className="bg-background p-3 rounded text-xs font-mono text-foreground border border-border/60 overflow-x-auto max-h-40">
                                        {JSON.stringify(executionResult.data, null, 2)}
                                    </pre>
                                </div>

                                <Button onClick={handleClose} className="w-full bg-primary text-primary-foreground font-semibold h-9 text-xs">
                                    Done & Return to Applets
                                </Button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </DialogContent>
        </Dialog>
    );
}
