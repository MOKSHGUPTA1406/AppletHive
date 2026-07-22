import { useState } from "react";
import { Play, Loader2, Sparkles, Terminal, CheckCircle2 } from "lucide-react";
import { Button } from "./ui/button";
import { toast } from "sonner";
import { AppletManifest } from "../types/applet";
import { wasmService, WasmResult } from "@/services/wasm";
import DynamicManifestForm from "./DynamicManifestForm";

interface PlaygroundProps {
    applet: AppletManifest;
    selectedVersion?: string;
}

export default function Playground({ applet, selectedVersion }: PlaygroundProps) {
    const [formValues, setFormValues] = useState<Record<string, any>>(() => {
        return applet.inputs.reduce((acc, input) => {
            acc[input.name] = input.defaultValue ?? "";
            return acc;
        }, {} as Record<string, any>);
    });

    const [datasetFile, setDatasetFile] = useState<File | null>(null);
    const [isRunning, setIsRunning] = useState(false);
    const [wasmTelemetry, setWasmTelemetry] = useState<WasmResult | null>(null);
    const [executionOutput, setExecutionOutput] = useState<any | null>(null);

    const handleInputChange = (name: string, value: any) => {
        setFormValues(prev => ({ ...prev, [name]: value }));
    };

    const handleFillSample = () => {
        const sample: Record<string, any> = {};
        applet.inputs.forEach(input => {
            sample[input.name] = input.defaultValue ?? (input.type === "number" ? 10 : "sample_input");
        });
        setFormValues(sample);
        toast.success("Sample inputs loaded into playground!");
    };

    const handleRunDemo = async () => {
        setIsRunning(true);
        setWasmTelemetry(null);
        setExecutionOutput(null);

        const startTime = performance.now();

        try {
            let datasetBuffer: ArrayBuffer | undefined;
            if (datasetFile) {
                datasetBuffer = await datasetFile.arrayBuffer();
            }

            const wasmUrl = applet.wasmPath || "/applets/example_applet.wasm";
            const result: WasmResult = await wasmService.loadAndRunWasm(
                wasmUrl,
                formValues,
                datasetBuffer,
                applet.name,
                applet.category
            );

            setWasmTelemetry(result);

            if (result.error) {
                toast.error("Playground Test Failed", { description: result.error });
            } else {
                const mockOutput = {
                    status: "DEMO_SUCCESS",
                    mode: "FREE_PLAYGROUND_SANDBOX",
                    appletId: applet.id,
                    versionTested: selectedVersion || applet.version,
                    runtimeLatencyMs: (performance.now() - startTime).toFixed(1),
                    inputsProcessed: formValues,
                    outputs: applet.outputs.reduce((acc, out) => {
                        acc[out.name] = out.type === "metrics" ? "99.8%" : out.type === "json" ? { verified: true, demoProof: "0xDemoProof" } : "Execution Verified";
                        return acc;
                    }, {} as Record<string, any>)
                };
                setExecutionOutput(mockOutput);

                toast.success("Test Applet Completed!", {
                    description: `Runtime Latency: ${result.executionTime.toFixed(1)} ms (Free Demo Mode)`
                });
            }
        } catch (err: any) {
            toast.error("Execution Exception", { description: err.message });
        } finally {
            setIsRunning(false);
        }
    };

    return (
        <div className="bg-card rounded-xl border border-border p-5 space-y-5 shadow-sm">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border pb-3">
                <div className="flex items-center gap-2">
                    <div className="bg-emerald-500/10 text-emerald-400 p-2 rounded-lg border border-emerald-500/20">
                        <Play className="w-4 h-4 fill-emerald-400" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-sm text-foreground flex items-center gap-2">
                            <span>Free Developer Playground</span>
                            <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 font-mono font-medium">
                                Free Test Mode • No Escrow
                            </span>
                        </h3>
                        <p className="text-xs text-muted-foreground">Test inputs in lightweight sandbox ({selectedVersion || applet.version})</p>
                    </div>
                </div>

                <Button
                    variant="outline"
                    size="sm"
                    onClick={handleFillSample}
                    className="h-8 text-xs gap-1.5 border-primary/30 text-primary hover:bg-primary/10"
                >
                    <Sparkles className="w-3.5 h-3.5" />
                    Fill Sample Inputs
                </Button>
            </div>

            {/* 100% Manifest-Driven Dynamic Input Controls */}
            <DynamicManifestForm
                inputs={applet.inputs}
                formValues={formValues}
                onInputChange={handleInputChange}
                onFileChange={setDatasetFile}
                idPrefix="play"
            />

            {/* Run Action Bar */}
            <div className="flex items-center justify-between pt-2 border-t border-border">
                <div className="text-xs text-muted-foreground">
                    Cost: <strong className="text-emerald-400 font-semibold">$0.00 / 0 WEI (Free Demo)</strong>
                </div>
                <Button
                    onClick={handleRunDemo}
                    disabled={isRunning}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white gap-2 font-medium"
                >
                    {isRunning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
                    {isRunning ? "Testing Demo..." : "Test Applet"}
                </Button>
            </div>

            {/* Live WebAssembly Telemetry & Output */}
            {(wasmTelemetry || executionOutput) && (
                <div className="space-y-3 pt-2">
                    {/* Telemetry Console */}
                    <div className="bg-slate-950 text-emerald-400 p-4 rounded-xl font-mono text-xs space-y-2 border border-slate-800 shadow-inner">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-slate-400">
                            <div className="flex items-center gap-1.5 font-sans">
                                <Terminal className="w-4 h-4 text-emerald-400" />
                                <span className="font-semibold text-slate-200">Sandbox Test Telemetry</span>
                            </div>
                            {wasmTelemetry && (
                                <span className="text-[10px] bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800">
                                    {wasmTelemetry.executionTime.toFixed(2)} ms
                                </span>
                            )}
                        </div>

                        <div className="max-h-40 overflow-y-auto space-y-1 pr-1">
                            {wasmTelemetry?.output.map((line, idx) => (
                                <div key={idx} className="leading-relaxed">{line}</div>
                            ))}
                        </div>
                    </div>

                    {/* Output Payload */}
                    {executionOutput && (
                        <div className="bg-muted p-4 rounded-xl border border-border space-y-2">
                            <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                <span>Demo Output Payload</span>
                            </div>
                            <pre className="bg-background p-3 rounded-lg text-xs font-mono text-foreground border border-border overflow-x-auto">
                                {JSON.stringify(executionOutput, null, 2)}
                            </pre>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
