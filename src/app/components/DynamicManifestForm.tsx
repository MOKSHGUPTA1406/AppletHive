import { useState } from "react";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Switch } from "./ui/switch";
import { Slider } from "./ui/slider";
import { Badge } from "./ui/badge";
import { InputSchemaItem } from "../types/applet";
import { AppletRegistry } from "../services/AppletRegistry";
import { Key, Upload, Database, Cloud, FileCode, Check } from "lucide-react";

interface DynamicManifestFormProps {
    inputs: InputSchemaItem[];
    formValues: Record<string, any>;
    onInputChange: (name: string, value: any) => void;
    onFileChange?: (file: File | null) => void;
    idPrefix?: string;
    isPlaygroundMode?: boolean;
}

export default function DynamicManifestForm({
    inputs,
    formValues,
    onInputChange,
    onFileChange,
    idPrefix = "dyn",
    isPlaygroundMode = false
}: DynamicManifestFormProps) {
    const secrets = AppletRegistry.getPublisherSecrets();

    // AI Dataset Source reactive state
    const [datasetType, setDatasetType] = useState<"upload" | "huggingface" | "s3" | "ipfs" | "sql" | "demo">(() => isPlaygroundMode ? "demo" : "upload");

    // Smart Contract Auditor reactive state
    const [soliditySourceType, setSoliditySourceType] = useState<"paste" | "upload" | "zip" | "github" | "address">("paste");

    // Oracle Multi-Feed selector state
    const [selectedFeeds, setSelectedFeeds] = useState<string[]>(["ETH/USD"]);

    if (!inputs || inputs.length === 0) {
        return <p className="text-xs text-muted-foreground italic">No input parameters required by manifest.</p>;
    }

    const handleSelectDatasetType = (type: any) => {
        setDatasetType(type);
        onInputChange("datasetSource", type);
    };

    const handleSelectSolidityType = (type: any) => {
        setSoliditySourceType(type);
        onInputChange("soliditySourceType", type);
    };

    const toggleFeed = (feed: string) => {
        const next = selectedFeeds.includes(feed) ? selectedFeeds.filter(f => f !== feed) : [...selectedFeeds, feed];
        setSelectedFeeds(next);
        onInputChange("pair", next.join(", "));
    };

    return (
        <div className="space-y-4">
            {inputs.map((input) => {
                const fieldId = `${idPrefix}-${input.name}`;
                const val = formValues[input.name] ?? input.defaultValue ?? "";

                // Special Reactive Input: Mutually Exclusive AI Dataset Selector
                if (input.type === "dataset_selector") {
                    return (
                        <div key={input.name} className="space-y-3 bg-muted/40 p-4 rounded-xl border border-border">
                            <div>
                                <Label className="text-xs font-bold text-foreground">Dataset Source (Mutually Exclusive) *</Label>
                                <p className="text-[10px] text-muted-foreground">Select exactly one dataset source to configure data inputs.</p>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                                {[
                                    { id: "upload", label: "Upload File", icon: Upload },
                                    { id: "huggingface", label: "Hugging Face", icon: Cloud },
                                    { id: "s3", label: "Amazon S3", icon: Cloud },
                                    { id: "ipfs", label: "IPFS CID", icon: Database },
                                    { id: "sql", label: "SQL Database", icon: Database },
                                    ...(isPlaygroundMode ? [{ id: "demo", label: "Demo Dataset", icon: FileCode }] : []),
                                ].map((source) => {
                                    const Icon = source.icon;
                                    const isSelected = datasetType === source.id;
                                    return (
                                        <button
                                            key={source.id}
                                            type="button"
                                            onClick={() => handleSelectDatasetType(source.id)}
                                            className={`p-2.5 rounded-lg border flex items-center gap-2 transition-colors text-left ${isSelected ? "bg-primary/20 border-primary text-primary font-bold" : "bg-card border-border text-muted-foreground hover:bg-muted"}`}
                                        >
                                            <Icon className="w-3.5 h-3.5 shrink-0" />
                                            <span className="truncate">{source.label}</span>
                                        </button>
                                    );
                                })}
                            </div>

                            {/* DYNAMIC MUTUALLY EXCLUSIVE DATASET FIELDS */}
                            <div className="pt-2 border-t border-border space-y-2">
                                {datasetType === "upload" && (
                                    <div>
                                        <Label className="text-xs">Upload Training Dataset (CSV, JSON, Parquet)</Label>
                                        <Input
                                            type="file"
                                            onChange={(e) => {
                                                const file = e.target.files?.[0] || null;
                                                if (onFileChange) onFileChange(file);
                                                onInputChange("dataset_file", file ? file.name : "");
                                            }}
                                            className="text-xs h-9 cursor-pointer mt-1"
                                        />
                                    </div>
                                )}

                                {datasetType === "huggingface" && (
                                    <div className="space-y-2">
                                        <div>
                                            <Label className="text-xs">HuggingFace Dataset Identifier</Label>
                                            <Input
                                                placeholder="e.g. huggingface:imdb or mnist"
                                                value={formValues["hf_dataset"] || "imdb"}
                                                onChange={(e) => onInputChange("hf_dataset", e.target.value)}
                                                className="text-xs font-mono h-9 mt-1"
                                            />
                                        </div>
                                        <div>
                                            <Label className="text-xs">Revision / Subset (Optional)</Label>
                                            <Input
                                                placeholder="e.g. main or v1.0"
                                                value={formValues["hf_revision"] || ""}
                                                onChange={(e) => onInputChange("hf_revision", e.target.value)}
                                                className="text-xs font-mono h-9 mt-1"
                                            />
                                        </div>
                                    </div>
                                )}

                                {datasetType === "s3" && (
                                    <div className="space-y-2">
                                        <div className="grid grid-cols-2 gap-2">
                                            <div>
                                                <Label className="text-xs">S3 Bucket Name</Label>
                                                <Input
                                                    placeholder="my-training-bucket"
                                                    value={formValues["s3_bucket"] || "my-ai-bucket"}
                                                    onChange={(e) => onInputChange("s3_bucket", e.target.value)}
                                                    className="text-xs font-mono h-9 mt-1"
                                                />
                                            </div>
                                            <div>
                                                <Label className="text-xs">AWS Region</Label>
                                                <Input
                                                    placeholder="us-east-1"
                                                    value={formValues["s3_region"] || "us-east-1"}
                                                    onChange={(e) => onInputChange("s3_region", e.target.value)}
                                                    className="text-xs font-mono h-9 mt-1"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <Label className="text-xs">S3 Object Key</Label>
                                            <Input
                                                placeholder="datasets/data.parquet"
                                                value={formValues["s3_key"] || "train_data.parquet"}
                                                onChange={(e) => onInputChange("s3_key", e.target.value)}
                                                className="text-xs font-mono h-9 mt-1"
                                            />
                                        </div>
                                    </div>
                                )}

                                {datasetType === "ipfs" && (
                                    <div>
                                        <Label className="text-xs">IPFS Content Identifier (CID)</Label>
                                        <Input
                                            placeholder="QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco"
                                            value={formValues["ipfs_cid"] || "QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco"}
                                            onChange={(e) => onInputChange("ipfs_cid", e.target.value)}
                                            className="text-xs font-mono h-9 mt-1"
                                        />
                                    </div>
                                )}

                                {datasetType === "sql" && (
                                    <div className="space-y-2">
                                        <div>
                                            <Label className="text-xs">SQL Connection Secret Reference</Label>
                                            <Select
                                                value={formValues["sql_secret"] || secrets[0]?.name || "SQL_CONN_STRING"}
                                                onValueChange={(s) => onInputChange("sql_secret", s)}
                                            >
                                                <SelectTrigger className="text-xs font-mono h-9 mt-1"><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    {secrets.map(sec => (
                                                        <SelectItem key={sec.id} value={`\${${sec.name}}`} className="text-xs font-mono">
                                                            ${`\${${sec.name}}`} ({sec.maskedValue})
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div>
                                            <Label className="text-xs">SQL Query</Label>
                                            <Textarea
                                                placeholder="SELECT * FROM training_samples"
                                                value={formValues["sql_query"] || "SELECT * FROM training_data LIMIT 1000"}
                                                onChange={(e) => onInputChange("sql_query", e.target.value)}
                                                rows={2}
                                                className="text-xs font-mono mt-1"
                                            />
                                        </div>
                                    </div>
                                )}

                                {datasetType === "demo" && (
                                    <div>
                                        <Label className="text-xs">Built-in Playground Demo Dataset</Label>
                                        <Select
                                            value={formValues["demo_dataset"] || "iris"}
                                            onValueChange={(d) => onInputChange("demo_dataset", d)}
                                        >
                                            <SelectTrigger className="text-xs h-9 mt-1"><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="iris" className="text-xs">Iris Flower Dataset (150 Samples)</SelectItem>
                                                <SelectItem value="mnist" className="text-xs">MNIST Digits Subset (1,000 Samples)</SelectItem>
                                                <SelectItem value="cifar10" className="text-xs">CIFAR-10 Images Subset</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                }

                // Special Reactive Input: Smart Contract Auditor Input Selector
                if (input.type === "solidity_selector") {
                    return (
                        <div key={input.name} className="space-y-3 bg-muted/40 p-4 rounded-xl border border-border">
                            <Label className="text-xs font-bold text-foreground">Contract Code Source Method *</Label>
                            <div className="flex gap-2 overflow-x-auto text-xs pb-1">
                                {[
                                    { id: "paste", label: "Paste Code" },
                                    { id: "upload", label: "Upload .sol" },
                                    { id: "zip", label: "Upload ZIP" },
                                    { id: "github", label: "GitHub Repo" },
                                    { id: "address", label: "Verified Address" },
                                ].map(s => (
                                    <button
                                        key={s.id}
                                        type="button"
                                        onClick={() => handleSelectSolidityType(s.id as any)}
                                        className={`px-3 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap ${soliditySourceType === s.id ? "bg-primary/20 border-primary text-primary font-bold" : "bg-card border-border text-muted-foreground"}`}
                                    >
                                        {s.label}
                                    </button>
                                ))}
                            </div>

                            <div className="pt-2 border-t border-border">
                                {soliditySourceType === "paste" && (
                                    <Textarea
                                        value={val}
                                        onChange={(e) => onInputChange(input.name, e.target.value)}
                                        rows={6}
                                        className="font-mono text-xs"
                                        placeholder="contract Vault { ... }"
                                    />
                                )}
                                {(soliditySourceType === "upload" || soliditySourceType === "zip") && (
                                    <Input type="file" onChange={(e) => onInputChange(input.name, e.target.files?.[0]?.name || "")} className="text-xs cursor-pointer" />
                                )}
                                {soliditySourceType === "github" && (
                                    <Input placeholder="https://github.com/org/repo/blob/main/Vault.sol" value={formValues["github_url"] || ""} onChange={(e) => onInputChange("github_url", e.target.value)} className="text-xs font-mono" />
                                )}
                                {soliditySourceType === "address" && (
                                    <Input placeholder="0xa81b3921f7c8491d0192a77b81c2049b74ef6a16" value={formValues["contract_address"] || ""} onChange={(e) => onInputChange("contract_address", e.target.value)} className="text-xs font-mono" />
                                )}
                            </div>
                        </div>
                    );
                }

                // Special Reactive Input: Oracle Multi-Feed Selector
                if (input.type === "multifeed_selector") {
                    return (
                        <div key={input.name} className="space-y-2 bg-muted/40 p-4 rounded-xl border border-border">
                            <Label className="text-xs font-bold text-foreground">Select Token Pairs *</Label>
                            <div className="flex flex-wrap gap-2 text-xs">
                                {["ETH/USD", "BTC/USD", "LINK/USD", "SOL/USD", "WEI/USD"].map(feed => {
                                    const isSel = selectedFeeds.includes(feed);
                                    return (
                                        <button
                                            key={feed}
                                            type="button"
                                            onClick={() => toggleFeed(feed)}
                                            className={`px-3 py-1.5 rounded-lg border text-xs font-mono font-medium flex items-center gap-1.5 ${isSel ? "bg-primary/20 border-primary text-primary font-bold" : "bg-card border-border text-muted-foreground"}`}
                                        >
                                            {isSel && <Check className="w-3 h-3 text-primary" />}
                                            <span>{feed}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    );
                }

                // Secret Reference Selector (Never type plain text secrets directly!)
                if (input.type === "secret") {
                    return (
                        <div key={input.name} className="space-y-1.5">
                            <Label htmlFor={fieldId} className="text-xs font-semibold text-foreground flex items-center gap-1">
                                <Key className="w-3.5 h-3.5 text-primary" />
                                <span>{input.label} (Secret Reference)</span>
                            </Label>
                            <Select
                                value={val || (secrets[0] ? `\${${secrets[0].name}}` : "")}
                                onValueChange={(s) => onInputChange(input.name, s)}
                            >
                                <SelectTrigger id={fieldId} className="text-xs font-mono h-9 bg-background">
                                    <SelectValue placeholder="Select Secret Reference..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {secrets.map(sec => (
                                        <SelectItem key={sec.id} value={`\${${sec.name}}`} className="text-xs font-mono">
                                            ${`\${${sec.name}}`} ({sec.environment} • {sec.maskedValue})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <p className="text-[10px] text-muted-foreground">Secrets are securely referenced from your Publisher Vault, never exposed in plaintext.</p>
                        </div>
                    );
                }

                // Standard controls
                return (
                    <div key={input.name} className="space-y-1.5">
                        <div className="flex items-center justify-between">
                            <Label htmlFor={fieldId} className="text-xs font-semibold text-foreground">
                                <span>{input.label}</span> {input.required && <span className="text-destructive">*</span>}
                            </Label>
                        </div>

                        {input.type === "select" ? (
                            <Select value={val || input.options?.[0]} onValueChange={(selected) => onInputChange(input.name, selected)}>
                                <SelectTrigger id={fieldId} className="text-xs h-9 bg-background">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {input.options?.map((opt) => (
                                        <SelectItem key={opt} value={opt} className="text-xs">{opt}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        ) : input.type === "code" || input.type === "json" ? (
                            <Textarea
                                id={fieldId}
                                value={val}
                                onChange={(e) => onInputChange(input.name, e.target.value)}
                                rows={4}
                                className="font-mono text-xs bg-background"
                            />
                        ) : input.type === "number" ? (
                            <Input
                                id={fieldId}
                                type="number"
                                value={val}
                                onChange={(e) => onInputChange(input.name, parseFloat(e.target.value))}
                                className="text-xs h-9 font-mono bg-background"
                            />
                        ) : (
                            <Input
                                id={fieldId}
                                value={val}
                                onChange={(e) => onInputChange(input.name, e.target.value)}
                                className="text-xs h-9 font-mono bg-background"
                            />
                        )}
                    </div>
                );
            })}
        </div>
    );
}
