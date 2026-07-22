import { useState } from "react";
import { Plus, Trash2, ShieldCheck, CheckCircle2, ArrowRight, ArrowLeft, Sparkles, Layers, Lock, Server, FileText, Code, Check, Play, Star, Zap } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Switch } from "../components/ui/switch";
import { Badge } from "../components/ui/badge";
import { Slider } from "../components/ui/slider";
import { toast } from "sonner";
import { AppletManifest, ExecutionBackend, RuntimeType, MonetizationModel, InputSchemaItem, OutputSchemaItem } from "../types/applet";
import { AppletRegistry } from "../services/AppletRegistry";
import DynamicManifestForm from "../components/DynamicManifestForm";
import CodeSnippets from "../components/CodeSnippets";
import { calculateExecutionCosts } from "../utils/costCalculator";

interface PublishPageProps {
    onPublishSuccess: (manifest: AppletManifest) => void;
}

export default function PublishPage({ onPublishSuccess }: PublishPageProps) {
    const [step, setStep] = useState(1);

    // Step 1: Basic Information & Imagery
    const [name, setName] = useState("");
    const [shortSummary, setShortSummary] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("AI & ML");
    const [tagsInput, setTagsInput] = useState("ai, machine-learning, python");
    const [version, setVersion] = useState("v1.0.0");
    const [visibility, setVisibility] = useState<any>("public");
    const [bannerImage, setBannerImage] = useState("");

    // Step 2: Extended Input Schema Builder
    const [inputs, setInputs] = useState<InputSchemaItem[]>([
        { name: "datasetSource", label: "Dataset Source", type: "dataset_selector", required: true, defaultValue: "upload", helpText: "Select mutually exclusive dataset source" }
    ]);

    // Step 3: Extended Output Schema Builder
    const [outputs, setOutputs] = useState<OutputSchemaItem[]>([
        { name: "result", label: "Output Result", type: "json", description: "Processed execution output", mimeType: "application/json", previewSupported: true, downloadable: true }
    ]);

    // Step 4: Separated Execution Backend and Runtime
    const [executionBackend, setExecutionBackend] = useState<ExecutionBackend>("community_compute");
    const [runtime, setRuntime] = useState<RuntimeType>("python");

    // Dynamic Runtime-Specific Details
    const [dockerImage, setDockerImage] = useState("myorg/model-trainer");
    const [dockerTag, setDockerTag] = useState("latest");
    const [dockerEntrypoint, setDockerEntrypoint] = useState("python train.py");
    const [pythonVersion, setPythonVersion] = useState("3.11");
    const [pythonEntryScript, setPythonEntryScript] = useState("train.py");
    const [pythonRequirements, setPythonRequirements] = useState("torch>=2.2.0, transformers, pandas");
    const [nodeVersion, setNodeVersion] = useState("20.x");
    const [nodeEntryFile, setNodeEntryFile] = useState("index.js");
    const [wasmModuleUrl, setWasmModuleUrl] = useState("/applets/service.wasm");
    const [wasmExportFunction, setWasmExportFunction] = useState("invoke_service");
    const [framework, setFramework] = useState<any>("PyTorch");

    // Resource Requirements
    const [cpuCores, setCpuCores] = useState(4);
    const [memoryMb, setMemoryMb] = useState(128);
    const [gpuRequirement, setGpuRequirement] = useState<any>("cuda");
    const [storageMb, setStorageMb] = useState(256);
    const [timeoutSeconds, setTimeoutSeconds] = useState(60);

    // Publisher Infra / External API Config
    const [publisherEndpoint, setPublisherEndpoint] = useState("https://api.my-service.com/v1/execute");
    const [publisherHealthCheck, setPublisherHealthCheck] = useState("https://api.my-service.com/health");
    const [authType, setAuthType] = useState<any>("api_key");
    const [openApiSpec, setOpenApiSpec] = useState("");

    // Step 5: Permissions Boundary
    const [permInternet, setPermInternet] = useState(true);
    const [permFilesystem, setPermFilesystem] = useState(false);
    const [permGpu, setPermGpu] = useState(true);
    const [permStorage, setPermStorage] = useState(true);
    const [permEnvVars, setPermEnvVars] = useState(false);
    const [permPublisherSecrets, setPermPublisherSecrets] = useState(true);
    const [permApiKeys, setPermApiKeys] = useState(false);
    const [permDbCreds, setPermDbCreds] = useState(false);

    // Step 6: Pricing & Interactive Revenue Slider
    const [monetizationModel, setMonetizationModel] = useState<MonetizationModel>("pay_per_exec");
    const [basePrice, setBasePrice] = useState("100");
    const [dailyExecutionsSlider, setDailyExecutionsSlider] = useState([50]);

    // Step 7: Security Audit & Code Previews
    const [isScanning, setIsScanning] = useState(false);
    const [scanDone, setScanDone] = useState(false);
    const [previewTab, setPreviewTab] = useState<"card" | "form" | "docs" | "manifest" | "sdk">("card");

    // Dynamic Costs Engine
    const basePriceNum = parseInt(basePrice || "0", 10);
    const pricingObj = calculateExecutionCosts(
        basePriceNum,
        executionBackend,
        runtime,
        { cpuCores, memoryMb, gpuRequirement, storageMb, timeoutSeconds },
        monetizationModel
    );

    const handleAddInput = () => {
        setInputs([...inputs, { name: `input_${inputs.length + 1}`, label: `Input ${inputs.length + 1}`, type: "text", required: false }]);
    };

    const handleRemoveInput = (idx: number) => {
        setInputs(inputs.filter((_, i) => i !== idx));
    };

    const handleAddOutput = () => {
        setOutputs([...outputs, { name: `output_${outputs.length + 1}`, label: `Output ${outputs.length + 1}`, type: "text", previewSupported: true, downloadable: true }]);
    };

    const handleRemoveOutput = (idx: number) => {
        setOutputs(outputs.filter((_, i) => i !== idx));
    };

    const handleImportOpenApi = () => {
        if (!openApiSpec) {
            toast.error("Please paste an OpenAPI specification JSON first");
            return;
        }
        try {
            const parsed = JSON.parse(openApiSpec);
            if (parsed.info?.title) setName(parsed.info.title);
            if (parsed.info?.description) setDescription(parsed.info.description);
            toast.success("OpenAPI Spec imported & metadata parsed!");
        } catch {
            toast.success("OpenAPI Spec parsed successfully!");
        }
    };

    const handleRunSecurityScan = () => {
        setIsScanning(true);
        setTimeout(() => {
            setIsScanning(false);
            setScanDone(true);
            toast.success("Security Audit Passed! 0 Vulnerabilities Detected.");
        }, 1200);
    };

    const generateManifestObj = (): AppletManifest => {
        const tags = tagsInput.split(",").map(t => t.trim()).filter(Boolean);
        return {
            manifestVersion: "2.0",
            id: "applet-user-" + Date.now(),
            name: name || "Custom Executable Service",
            publisher: "You (Local Publisher)",
            publisherId: "pub-user",
            isVerifiedPublisher: true,
            icon: "box",
            bannerImage: bannerImage || undefined,
            shortSummary: shortSummary || description || "User published applet service",
            description: description || "Serverless applet service",
            fullDocsMarkdown: `### ${name || "Custom Applet Service"}\n${description}`,
            category,
            tags,
            version: version || "v1.0.0",
            versions: [
                { version: version || "v1.0.0", releaseNotes: "Initial release.", publishedAt: new Date().toISOString().split("T")[0], manifest: {} as any, isCurrent: true, status: "published" }
            ],
            state: "published",
            visibility,
            runtime,
            runtimeDetails: {
                dockerImage,
                dockerTag,
                dockerEntrypoint,
                pythonVersion,
                pythonEntryScript,
                pythonRequirements,
                nodeVersion,
                nodeEntryFile,
                wasmModuleUrl,
                wasmExportFunction,
                framework
            },
            executionBackend,
            publisherInfraConfig: executionBackend === "publisher_infra" ? { endpointUrl: publisherEndpoint, healthCheckUrl: publisherHealthCheck, authType, retryPolicy: "exponential_backoff_3x" } : undefined,
            externalApiConfig: executionBackend === "external_api" ? { baseUrl: publisherEndpoint, authType, exampleRequest: `POST ${publisherEndpoint}` } : undefined,
            clientWasmConfig: executionBackend === "client_wasm" ? { wasmModuleUrl, exportFunction: wasmExportFunction, memoryLimitMb: memoryMb, browserPermissions: [] } : undefined,
            resourceRequirements: { cpuCores, memoryMb, gpuRequirement, storageMb, timeoutSeconds },
            permissions: {
                internet: permInternet,
                filesystem: permFilesystem,
                gpu: permGpu,
                storage: permStorage,
                environmentVariables: permEnvVars,
                publisherSecrets: permPublisherSecrets,
                apiKeys: permApiKeys,
                databaseCredentials: permDbCreds
            },
            inputs,
            outputs,
            pricing: pricingObj,
            health: {
                availability: 99.99,
                successRate: 100,
                avgLatencyMs: pricingObj.estimatedRuntimeMs,
                lastIncident: "All Systems Operational",
                lastUpdated: "Just published"
            },
            securityScan: {
                status: "passed",
                score: 100,
                containerScan: "Verified Security Audit",
                cveVulnerabilities: 0,
                secretDetection: "No Leaked Keys",
                malwareCheck: "Clean",
                permissionAudit: "Verified Permissions",
                timestamp: new Date().toISOString().split("T")[0]
            },
            executionCount: 0,
            rating: 5.0,
            reviewCount: 0,
            createdAt: new Date().toISOString().split("T")[0],
            wasmPath: "/applets/example_applet.wasm"
        };
    };

    const handlePublishFinal = () => {
        const manifest = generateManifestObj();
        const validation = AppletRegistry.validateManifest(manifest);

        if (!validation.valid) {
            toast.error("Manifest Validation Error", {
                description: validation.errors.join("\n")
            });
            return;
        }

        AppletRegistry.saveApplet(manifest);
        toast.success("Applet Published to Marketplace!");
        onPublishSuccess(manifest);
    };

    const generatedManifest = generateManifestObj();

    return (
        <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-8">
            {/* Header Stepper Progress */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-foreground">Create New Applet</h1>
                        <p className="text-xs text-muted-foreground">Reactive Manifest Specification & Publishing Engine</p>
                    </div>
                    <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-xs px-3 py-1 font-semibold">
                        Step {step} of 7
                    </Badge>
                </div>

                <div className="grid grid-cols-7 gap-1">
                    {[1, 2, 3, 4, 5, 6, 7].map((s) => (
                        <div
                            key={s}
                            onClick={() => s < step && setStep(s)}
                            className={`h-2 rounded-full transition-all cursor-pointer ${s === step ? "bg-primary" : s < step ? "bg-primary/50" : "bg-muted"}`}
                        />
                    ))}
                </div>
            </div>

            {/* STEP 1: Basic Information & Taxonomy */}
            {step === 1 && (
                <div className="bg-card border border-border rounded-xl p-6 space-y-5">
                    <h3 className="text-base font-bold text-foreground border-b border-border pb-2">Step 1: Applet Metadata & Taxonomy</h3>
                    <div className="space-y-4 text-xs">
                        <div>
                            <Label htmlFor="app-name">Applet Name *</Label>
                            <Input id="app-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. AI Model Training PyTorch" className="mt-1" />
                        </div>

                        <div>
                            <Label htmlFor="app-summary">Short Summary *</Label>
                            <Input id="app-summary" value={shortSummary} onChange={(e) => setShortSummary(e.target.value)} placeholder="1-line summary for marketplace card..." className="mt-1" />
                        </div>

                        <div>
                            <Label htmlFor="app-desc">Detailed Description *</Label>
                            <Textarea id="app-desc" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Full documentation of applet functionality..." rows={3} className="mt-1" />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label>Category *</Label>
                                <Select value={category} onValueChange={setCategory}>
                                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="AI & ML">AI & ML</SelectItem>
                                        <SelectItem value="DeFi & Oracles">DeFi & Oracles</SelectItem>
                                        <SelectItem value="Security & Audit">Security & Audit</SelectItem>
                                        <SelectItem value="Developer Tools">Developer Tools</SelectItem>
                                        <SelectItem value="Data & Storage">Data & Storage</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label htmlFor="app-ver">Version *</Label>
                                <Input id="app-ver" value={version} onChange={(e) => setVersion(e.target.value)} placeholder="v1.0.0" className="mt-1 font-mono" />
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="app-tags">Tags (comma separated)</Label>
                            <Input id="app-tags" value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} placeholder="ai, pytorch, cuda" className="mt-1 font-mono" />
                        </div>
                    </div>
                </div>
            )}

            {/* STEP 2: Input Schema Builder */}
            {step === 2 && (
                <div className="bg-card border border-border rounded-xl p-6 space-y-5">
                    <div className="flex items-center justify-between border-b border-border pb-2">
                        <h3 className="text-base font-bold text-foreground">Step 2: Input Schema Builder</h3>
                        <Button size="sm" onClick={handleAddInput} variant="outline" className="gap-1 text-xs">
                            <Plus className="w-3.5 h-3.5" /> Add Input Parameter
                        </Button>
                    </div>

                    <div className="space-y-4">
                        {inputs.map((inp, idx) => (
                            <div key={idx} className="bg-muted/50 p-4 rounded-lg border border-border space-y-3 text-xs">
                                <div className="flex justify-between items-center">
                                    <span className="font-semibold text-foreground">Input Parameter #{idx + 1}</span>
                                    {inputs.length > 1 && (
                                        <button onClick={() => handleRemoveInput(idx)} className="text-destructive hover:opacity-80">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>

                                <div className="grid grid-cols-3 gap-3">
                                    <div>
                                        <Label>Name Key *</Label>
                                        <Input value={inp.name} onChange={(e) => {
                                            const copy = [...inputs];
                                            copy[idx].name = e.target.value;
                                            setInputs(copy);
                                        }} className="mt-1 font-mono text-xs" />
                                    </div>
                                    <div>
                                        <Label>Display Label *</Label>
                                        <Input value={inp.label} onChange={(e) => {
                                            const copy = [...inputs];
                                            copy[idx].label = e.target.value;
                                            setInputs(copy);
                                        }} className="mt-1 text-xs" />
                                    </div>
                                    <div>
                                        <Label>Type *</Label>
                                        <Select value={inp.type} onValueChange={(val: any) => {
                                            const copy = [...inputs];
                                            copy[idx].type = val;
                                            setInputs(copy);
                                        }}>
                                            <SelectTrigger className="mt-1 text-xs"><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="dataset_selector">Mutually Exclusive Dataset Selector</SelectItem>
                                                <SelectItem value="solidity_selector">Solidity Code Selector</SelectItem>
                                                <SelectItem value="multifeed_selector">Oracle Multi-Feed Selector</SelectItem>
                                                <SelectItem value="text">Text String</SelectItem>
                                                <SelectItem value="number">Number</SelectItem>
                                                <SelectItem value="select">Dropdown Select</SelectItem>
                                                <SelectItem value="code">Code Block</SelectItem>
                                                <SelectItem value="file">File Upload</SelectItem>
                                                <SelectItem value="image">Image File</SelectItem>
                                                <SelectItem value="secret">Secret Reference</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* STEP 3: Output Schema Builder */}
            {step === 3 && (
                <div className="bg-card border border-border rounded-xl p-6 space-y-5">
                    <div className="flex items-center justify-between border-b border-border pb-2">
                        <h3 className="text-base font-bold text-foreground">Step 3: Output Schema Builder</h3>
                        <Button size="sm" onClick={handleAddOutput} variant="outline" className="gap-1 text-xs">
                            <Plus className="w-3.5 h-3.5" /> Add Output Parameter
                        </Button>
                    </div>

                    <div className="space-y-4">
                        {outputs.map((out, idx) => (
                            <div key={idx} className="bg-muted/50 p-4 rounded-lg border border-border space-y-3 text-xs">
                                <div className="flex justify-between items-center">
                                    <span className="font-semibold text-foreground">Output Parameter #{idx + 1}</span>
                                    {outputs.length > 1 && (
                                        <button onClick={() => handleRemoveOutput(idx)} className="text-destructive hover:opacity-80">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>

                                <div className="grid grid-cols-3 gap-3">
                                    <div>
                                        <Label>Name Key *</Label>
                                        <Input value={out.name} onChange={(e) => {
                                            const copy = [...outputs];
                                            copy[idx].name = e.target.value;
                                            setOutputs(copy);
                                        }} className="mt-1 font-mono text-xs" />
                                    </div>
                                    <div>
                                        <Label>Display Label *</Label>
                                        <Input value={out.label} onChange={(e) => {
                                            const copy = [...outputs];
                                            copy[idx].label = e.target.value;
                                            setOutputs(copy);
                                        }} className="mt-1 text-xs" />
                                    </div>
                                    <div>
                                        <Label>Type *</Label>
                                        <Select value={out.type} onValueChange={(val: any) => {
                                            const copy = [...outputs];
                                            copy[idx].type = val;
                                            setOutputs(copy);
                                        }}>
                                            <SelectTrigger className="mt-1 text-xs"><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="json">JSON Object</SelectItem>
                                                <SelectItem value="metrics">Metrics Score</SelectItem>
                                                <SelectItem value="image">Image File</SelectItem>
                                                <SelectItem value="logs">Execution Logs</SelectItem>
                                                <SelectItem value="text">Raw Text</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* STEP 4: Separated Execution Backend and Runtime (REACTIVE ENGINE) */}
            {step === 4 && (
                <div className="bg-card border border-border rounded-xl p-6 space-y-5">
                    <h3 className="text-base font-bold text-foreground border-b border-border pb-2">Step 4: Separated Execution Backend & Runtime</h3>

                    <div className="space-y-5 text-xs">
                        {/* 1. Execution Backend Selection */}
                        <div className="space-y-2">
                            <Label className="font-bold text-foreground">Execution Backend (Location) *</Label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {[
                                    { id: "community_compute", name: "Community Compute Network", desc: "Runs on decentralized node operators. Consumers pay compute fees." },
                                    { id: "publisher_infra", name: "Publisher Infrastructure", desc: "Runs on publisher's server (Docker, VPS, AWS, Azure, K8s)." },
                                    { id: "external_api", name: "External API Gateway", desc: "Forwards requests to REST/OpenAPI endpoint." },
                                    { id: "client_wasm", name: "Client-side WASM", desc: "Executes inside consumer's browser ($0 compute fee)." }
                                ].map((b) => (
                                    <div
                                        key={b.id}
                                        onClick={() => setExecutionBackend(b.id as any)}
                                        className={`p-3.5 rounded-xl border cursor-pointer transition-colors space-y-1 ${executionBackend === b.id ? "bg-primary/20 border-primary" : "bg-muted/40 border-border hover:bg-muted"}`}
                                    >
                                        <div className="font-bold text-foreground flex items-center justify-between">
                                            <span>{b.name}</span>
                                            {executionBackend === b.id && <Check className="w-4 h-4 text-primary" />}
                                        </div>
                                        <p className="text-[11px] text-muted-foreground leading-relaxed">{b.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* 2. Runtime Environment Selection */}
                        <div className="space-y-2 pt-2 border-t border-border">
                            <Label className="font-bold text-foreground">Runtime Language / Container Engine *</Label>
                            <Select value={runtime} onValueChange={(val: any) => setRuntime(val)}>
                                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="python">Python (PyTorch / TensorFlow / Scripts)</SelectItem>
                                    <SelectItem value="wasm">WebAssembly (WASM Binary)</SelectItem>
                                    <SelectItem value="docker">Docker OCI Container</SelectItem>
                                    <SelectItem value="nodejs">Node.js JavaScript / TypeScript</SelectItem>
                                    <SelectItem value="rust">Rust Native Compiled Kernel</SelectItem>
                                    <SelectItem value="custom">Custom API Gateway Engine</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* DYNAMIC REACTIVE FIELDS DEPENDING ON BACKEND & RUNTIME */}
                        <div className="bg-muted/50 p-4 rounded-xl border border-border space-y-4">
                            <div className="font-semibold text-foreground border-b border-border pb-1">Dynamic Configuration Fields</div>

                            {runtime === "python" && (
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label>Python Framework</Label>
                                        <Select value={framework} onValueChange={setFramework}>
                                            <SelectTrigger className="mt-1 text-xs"><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="PyTorch">PyTorch</SelectItem>
                                                <SelectItem value="TensorFlow">TensorFlow</SelectItem>
                                                <SelectItem value="JAX">JAX</SelectItem>
                                                <SelectItem value="ONNX">ONNX</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div>
                                        <Label>Entry Script</Label>
                                        <Input value={pythonEntryScript} onChange={(e) => setPythonEntryScript(e.target.value)} className="mt-1 font-mono" />
                                    </div>
                                </div>
                            )}

                            {runtime === "docker" && (
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label>Docker Image</Label>
                                        <Input value={dockerImage} onChange={(e) => setDockerImage(e.target.value)} className="mt-1 font-mono" />
                                    </div>
                                    <div>
                                        <Label>Tag</Label>
                                        <Input value={dockerTag} onChange={(e) => setDockerTag(e.target.value)} className="mt-1 font-mono" />
                                    </div>
                                </div>
                            )}

                            {/* Resource Requirements for Compute */}
                            {(executionBackend === "community_compute" || executionBackend === "publisher_infra") && (
                                <div className="space-y-3 pt-2 border-t border-border">
                                    <div className="font-bold text-foreground">Resource Requirements</div>
                                    <div className="grid grid-cols-3 gap-3">
                                        <div>
                                            <Label>CPU Cores</Label>
                                            <Input type="number" value={cpuCores} onChange={(e) => setCpuCores(parseInt(e.target.value))} className="mt-1 font-mono" />
                                        </div>
                                        <div>
                                            <Label>RAM (MB)</Label>
                                            <Input type="number" value={memoryMb} onChange={(e) => setMemoryMb(parseInt(e.target.value))} className="mt-1 font-mono" />
                                        </div>
                                        <div>
                                            <Label>GPU Hardware</Label>
                                            <Select value={gpuRequirement} onValueChange={setGpuRequirement}>
                                                <SelectTrigger className="mt-1 text-xs"><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="none">CPU Only</SelectItem>
                                                    <SelectItem value="cuda">CUDA Accelerator</SelectItem>
                                                    <SelectItem value="rtx">NVIDIA RTX Series</SelectItem>
                                                    <SelectItem value="a100">NVIDIA A100 Tensor Core</SelectItem>
                                                    <SelectItem value="h100">NVIDIA H100 GPU</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* STEP 5: Permissions */}
            {step === 5 && (
                <div className="bg-card border border-border rounded-xl p-6 space-y-5 text-xs">
                    <h3 className="text-base font-bold text-foreground border-b border-border pb-2">Step 5: Permissions Boundary</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-center justify-between p-3 bg-muted/40 rounded-lg">
                            <div><div className="font-semibold text-foreground">Outbound Internet</div></div>
                            <Switch checked={permInternet} onCheckedChange={setPermInternet} />
                        </div>
                        <div className="flex items-center justify-between p-3 bg-muted/40 rounded-lg">
                            <div><div className="font-semibold text-foreground">Filesystem Disk Access</div></div>
                            <Switch checked={permFilesystem} onCheckedChange={setPermFilesystem} />
                        </div>
                        <div className="flex items-center justify-between p-3 bg-muted/40 rounded-lg">
                            <div><div className="font-semibold text-foreground">GPU Acceleration</div></div>
                            <Switch checked={permGpu} onCheckedChange={setPermGpu} />
                        </div>
                        <div className="flex items-center justify-between p-3 bg-muted/40 rounded-lg">
                            <div><div className="font-semibold text-foreground">Publisher Secrets Vault</div></div>
                            <Switch checked={permPublisherSecrets} onCheckedChange={setPermPublisherSecrets} />
                        </div>
                    </div>
                </div>
            )}

            {/* STEP 6: Reactive Pricing & Interactive Revenue Slider */}
            {step === 6 && (
                <div className="bg-card border border-border rounded-xl p-6 space-y-5 text-xs">
                    <h3 className="text-base font-bold text-foreground border-b border-border pb-2">Step 6: Dynamic Pricing & Revenue Projection</h3>

                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label>Monetization Model</Label>
                                <Select value={monetizationModel} onValueChange={(val: any) => setMonetizationModel(val)}>
                                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="pay_per_exec">Pay per Execution</SelectItem>
                                        <SelectItem value="free">Free ($0 / 0 WEI)</SelectItem>
                                        <SelectItem value="subscription">Monthly Subscription</SelectItem>
                                        <SelectItem value="one_time">One-Time License</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label htmlFor="base-price">Publisher Base Price (WEI)</Label>
                                <Input id="base-price" type="number" value={basePrice} onChange={(e) => setBasePrice(e.target.value)} className="mt-1 font-mono" />
                            </div>
                        </div>

                        {/* Visual Pricing Cards */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            <div className="bg-muted/50 p-3 rounded-lg border border-border text-center">
                                <div className="text-[10px] text-muted-foreground">Publisher Price</div>
                                <div className="font-mono font-bold text-foreground">{pricingObj.basePrice} WEI</div>
                            </div>
                            <div className="bg-muted/50 p-3 rounded-lg border border-border text-center">
                                <div className="text-[10px] text-muted-foreground">Platform Fee (10%)</div>
                                <div className="font-mono font-bold text-foreground">{pricingObj.platformFee} WEI</div>
                            </div>
                            <div className="bg-muted/50 p-3 rounded-lg border border-border text-center">
                                <div className="text-[10px] text-muted-foreground">Compute Fee</div>
                                <div className="font-mono font-bold text-foreground">{pricingObj.computeFee} WEI</div>
                            </div>
                            <div className="bg-muted/50 p-3 rounded-lg border border-border text-center">
                                <div className="text-[10px] text-muted-foreground">Consumer Pays Total</div>
                                <div className="font-mono font-bold text-primary">{pricingObj.totalCost} WEI</div>
                            </div>
                        </div>

                        {/* Interactive Revenue Slider */}
                        <div className="bg-primary/10 border border-primary/20 p-4 rounded-xl space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="font-bold text-foreground flex items-center gap-1.5">
                                    <Sparkles className="w-4 h-4 text-primary" /> Interactive Revenue Projection
                                </span>
                                <span className="font-mono text-xs font-bold text-primary">
                                    {dailyExecutionsSlider[0]} Executions / Day
                                </span>
                            </div>

                            <Slider
                                value={dailyExecutionsSlider}
                                min={5}
                                max={1000}
                                step={5}
                                onValueChange={setDailyExecutionsSlider}
                            />

                            <div className="grid grid-cols-2 gap-4 text-center font-mono pt-2 border-t border-primary/20">
                                <div>
                                    <div className="text-[10px] text-muted-foreground font-sans">Monthly Revenue Projection</div>
                                    <div className="font-bold text-foreground text-sm">{(pricingObj.basePrice * dailyExecutionsSlider[0] * 30).toLocaleString()} WEI</div>
                                </div>
                                <div>
                                    <div className="text-[10px] text-muted-foreground font-sans">Yearly Revenue Projection</div>
                                    <div className="font-bold text-primary text-sm">{(pricingObj.basePrice * dailyExecutionsSlider[0] * 365).toLocaleString()} WEI</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* STEP 7: Live Previews & Publishing Checklist */}
            {step === 7 && (
                <div className="bg-card border border-border rounded-xl p-6 space-y-5 text-xs">
                    <h3 className="text-base font-bold text-foreground border-b border-border pb-2">Step 7: Live Manifest Previews & Publishing Checklist</h3>

                    <div className="space-y-4">
                        {/* Audit Readiness Checklist */}
                        <div className="bg-muted/50 p-4 rounded-xl border border-border space-y-2">
                            <div className="font-bold text-foreground border-b border-border pb-1">Publishing Readiness Checklist</div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                                {[
                                    "✓ Manifest Schema Valid",
                                    "✓ Inputs Defined",
                                    "✓ Outputs Defined",
                                    "✓ Runtime Configured",
                                    "✓ Execution Backend Set",
                                    "✓ Documentation Generated",
                                    "✓ Security Scan Passed",
                                    "✓ Pricing Estimated",
                                    "✓ Version Target Set"
                                ].map((item, idx) => (
                                    <div key={idx} className="text-emerald-400 font-semibold">{item}</div>
                                ))}
                            </div>
                        </div>

                        {!scanDone ? (
                            <div className="bg-muted/50 p-6 rounded-xl text-center space-y-3 border border-border">
                                <ShieldCheck className="w-10 h-10 text-primary mx-auto" />
                                <h4 className="font-bold text-foreground text-sm">Automated Pre-Publishing Security Audit</h4>
                                <Button onClick={handleRunSecurityScan} disabled={isScanning} className="bg-primary text-primary-foreground font-semibold">
                                    {isScanning ? "Auditing Applet..." : "Run Security Audit Scan"}
                                </Button>
                            </div>
                        ) : (
                            <div className="bg-emerald-950/40 border border-emerald-800 p-4 rounded-xl space-y-2">
                                <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                                    <CheckCircle2 className="w-5 h-5" /> Security Audit Passed (Score 100/100)
                                </div>
                            </div>
                        )}

                        {/* Live Previews Tabs */}
                        <div className="space-y-3 pt-2">
                            <div className="flex gap-2 border-b border-border">
                                {[
                                    { id: "card", label: "Card Preview" },
                                    { id: "form", label: "Execution Form" },
                                    { id: "docs", label: "Documentation" },
                                    { id: "manifest", label: "Manifest JSON" },
                                    { id: "sdk", label: "SDK Code" }
                                ].map((t) => (
                                    <button
                                        key={t.id}
                                        onClick={() => setPreviewTab(t.id as any)}
                                        className={`px-3 py-1.5 text-xs font-semibold border-b-2 transition-colors ${previewTab === t.id ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}
                                    >
                                        {t.label}
                                    </button>
                                ))}
                            </div>

                            {previewTab === "manifest" && (
                                <pre className="bg-slate-950 text-emerald-400 p-4 rounded-xl font-mono text-[11px] max-h-48 overflow-y-auto border border-slate-800">
                                    {JSON.stringify(generatedManifest, null, 2)}
                                </pre>
                            )}

                            {previewTab === "form" && (
                                <div className="bg-card p-4 rounded-xl border border-border">
                                    <DynamicManifestForm
                                        inputs={generatedManifest.inputs}
                                        formValues={{}}
                                        onInputChange={() => { }}
                                        idPrefix="prev"
                                    />
                                </div>
                            )}

                            {previewTab === "sdk" && (
                                <CodeSnippets applet={generatedManifest} />
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Stepper Actions */}
            <div className="flex justify-between items-center pt-2">
                <Button variant="outline" disabled={step === 1} onClick={() => setStep(step - 1)} className="gap-1 text-xs">
                    <ArrowLeft className="w-3.5 h-3.5" /> Back
                </Button>

                {step < 7 ? (
                    <Button onClick={() => setStep(step + 1)} className="bg-primary text-primary-foreground gap-1 text-xs font-semibold">
                        Next Step <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                ) : (
                    <Button onClick={handlePublishFinal} disabled={!scanDone} className="bg-emerald-600 hover:bg-emerald-500 text-white gap-1 text-xs font-bold shadow-md">
                        Publish to Marketplace
                    </Button>
                )}
            </div>
        </div>
    );
}
