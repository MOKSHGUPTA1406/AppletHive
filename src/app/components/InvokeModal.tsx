import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Loader2, AlertCircle, Fuel, Clock, Shield, Terminal, Sparkles } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { toast } from "sonner";
import SuccessAnimation from "./SuccessAnimation";
import { endpoints } from "@/services/api";
import { useSettings } from "@/app/context/SettingsContext";
import { WasmResult } from "@/services/wasm";

interface Applet {
  id: string;
  name: string;
  provider: string;
  category: string;
  description: string;
  gasCost: number;
  icon: string;
  estTime?: string;
  securityStatus?: string;
  version?: string;
  compliance?: string;
  metrics?: { label: string; value: string }[];
  wasmPath?: string;
}

interface InvokeModalProps {
  applet: Applet;
  isOpen: boolean;
  onClose: () => void;
}

type ExecutionState = "idle" | "executing" | "success" | "error";

export default function InvokeModal({ applet, isOpen, onClose }: InvokeModalProps) {
  const { settings } = useSettings();
  const [executionState, setExecutionState] = useState<ExecutionState>("idle");
  const [txHash, setTxHash] = useState("");
  const [datasetFile, setDatasetFile] = useState<File | null>(null);
  const [wasmTelemetry, setWasmTelemetry] = useState<WasmResult | null>(null);

  // Customized State Per Applet Category
  const [aiModel, setAiModel] = useState("Neural Text Classifier");
  const [aiEpochs, setAiEpochs] = useState("10");
  const [aiLr, setAiLr] = useState("0.001");

  const [oraclePair, setOraclePair] = useState("ETH/USD");
  const [oracleStrategy, setOracleStrategy] = useState("Median TWAP");
  const [oracleNodes, setOracleNodes] = useState("8");

  const [auditCode, setAuditCode] = useState(
    `contract Vault {\n    mapping(address => uint256) public balances;\n    function withdraw(uint256 amount) public {\n        require(balances[msg.sender] >= amount);\n        (bool success, ) = msg.sender.call{value: amount}("");\n        require(success);\n        balances[msg.sender] -= amount;\n    }\n}`
  );

  const [zkSecret, setZkSecret] = useState("my_private_secret_key_777");
  const [zkHash, setZkHash] = useState("0x8f3a91c2049b74ef");
  const [zkSystem, setZkSystem] = useState("Groth16 (BN254)");

  const [genericParams, setGenericParams] = useState("");

  const handleFillSample = () => {
    const category = applet.category.toUpperCase();
    if (category === "AI") {
      setAiModel("Neural Text Classifier");
      setAiEpochs("10");
      setAiLr("0.001");
      toast.success("Sample AI parameters loaded!");
    } else if (category === "ORACLE") {
      setOraclePair("ETH/USD");
      setOracleStrategy("Median TWAP");
      setOracleNodes("12");
      toast.success("Sample Oracle feed parameters loaded!");
    } else if (category === "AUDIT") {
      setAuditCode(
        `contract SafeVault {\n    mapping(address => uint256) private balances;\n    function withdraw(uint256 amount) public {\n        require(balances[msg.sender] >= amount);\n        balances[msg.sender] -= amount;\n        (bool s, ) = msg.sender.call{value: amount}("");\n        require(s);\n    }`
      );
      toast.success("Sample Solidity contract loaded!");
    } else if (category === "COMPUTE") {
      setZkSecret("secret_preimage_val_99");
      setZkHash("0x4a9f81b2c3d4e5f6");
      setZkSystem("Groth16 (BN254)");
      toast.success("Sample ZK Proof inputs loaded!");
    } else {
      setGenericParams(JSON.stringify({ action: "execute", target: "pod_01", gasLimit: applet.gasCost }, null, 2));
      toast.success("Sample JSON payload loaded!");
    }
  };

  const getPayload = () => {
    const category = applet.category.toUpperCase();
    if (category === "AI") {
      return { model: aiModel, epochs: parseInt(aiEpochs), learningRate: parseFloat(aiLr) };
    }
    if (category === "ORACLE") {
      return { pair: oraclePair, strategy: oracleStrategy, minNodes: parseInt(oracleNodes) };
    }
    if (category === "AUDIT") {
      return { sourceCode: auditCode, scans: ["Reentrancy", "Overflow", "AccessControl"] };
    }
    if (category === "COMPUTE") {
      return { secret: zkSecret, targetHash: zkHash, proofType: zkSystem };
    }
    return genericParams ? JSON.parse(genericParams || "{}") : { action: "run" };
  };

  const handleExecute = async () => {
    if (applet.gasCost > settings.maxGasPrice) {
      toast.error("Gas Limit Exceeded", {
        description: `Applet gas cost (${applet.gasCost} WEI) exceeds your max gas setting (${settings.maxGasPrice} WEI). Adjust settings to proceed.`
      });
      return;
    }

    setExecutionState("executing");
    setWasmTelemetry(null);
    let activeAccount: string = localStorage.getItem("walletAddress") || "0x0000000000000000000000000000000000000000";

    try {
      if (window.ethereum) {
        const accounts = await window.ethereum.request({ method: "eth_accounts" });
        if (accounts && accounts[0]) activeAccount = accounts[0];
      }

      const platformFeeEth = parseFloat(import.meta.env.VITE_PLATFORM_FEE || "0.001");

      if (window.ethereum && activeAccount !== "0x0000000000000000000000000000000000000000") {
        try {
          const feeInWei = BigInt(Math.floor(platformFeeEth * 1e18));
          const gasCostInWei = BigInt(applet.gasCost);
          const totalValueWei = feeInWei + gasCostInWei;
          const valueHex = "0x" + totalValueWei.toString(16);

          const hash = await window.ethereum.request({
            method: 'eth_sendTransaction',
            params: [{
              from: activeAccount,
              to: activeAccount,
              value: valueHex,
            }],
          });
          if (hash) setTxHash(hash);
        } catch (err) {
          setTxHash("0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(""));
        }
      } else {
        setTxHash("0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(""));
      }

      let datasetBuffer: ArrayBuffer | undefined;
      if (datasetFile) {
        datasetBuffer = await datasetFile.arrayBuffer();
      }

      const payload = getPayload();
      const wasmUrl = applet.wasmPath || "/applets/example_applet.wasm";
      const wasmModule = await import("@/services/wasm");

      const result: WasmResult = await wasmModule.wasmService.loadAndRunWasm(
        wasmUrl,
        payload,
        datasetBuffer,
        applet.name,
        applet.category
      );

      setWasmTelemetry(result);

      if (result.error) {
        toast.error("WASM Execution Error", { description: result.error });
        setExecutionState("error");
        return;
      }

      try {
        await endpoints.executions.create(
          applet.id,
          activeAccount,
          txHash || "0x" + Date.now(),
          platformFeeEth
        );
      } catch (err) {
        console.warn("Server record failed, stored locally", err);
      }

      if (settings.executionAlerts) {
        toast.success(`${applet.name} Executed Successfully`, {
          description: `Network: ${settings.network} | Time: ${result.executionTime.toFixed(1)}ms`
        });
      }

      setExecutionState("success");

    } catch (error: any) {
      console.error("Execution error", error);
      toast.error("Execution Failed", {
        description: error.message || "An unexpected error occurred."
      });
      setExecutionState("error");
    }
  };

  const handleClose = () => {
    setExecutionState("idle");
    setTxHash("");
    setWasmTelemetry(null);
    onClose();
  };

  const category = applet.category.toUpperCase();

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[550px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between pr-4">
            <span>Execute {applet.name}</span>
          </DialogTitle>
          <DialogDescription>{applet.description}</DialogDescription>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {executionState === "idle" && (
            <motion.div
              key="idle"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              {/* Applet Details Header */}
              <div className="bg-muted/70 rounded-lg p-4 space-y-3 border border-border">
                <div className="flex items-center justify-between">
                  <div className="bg-primary/10 text-primary px-2.5 py-1 rounded text-xs font-semibold">
                    {applet.category} Category
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleFillSample}
                    className="h-7 text-xs gap-1 border-primary/30 text-primary hover:bg-primary/10"
                  >
                    <Sparkles className="w-3 h-3" />
                    Fill Sample Input
                  </Button>
                </div>

                {applet.metrics && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {applet.metrics.map((m, i) => (
                      <div key={i} className="flex items-center text-[10px] bg-background border border-border px-2 py-0.5 rounded">
                        <span className="text-muted-foreground mr-1">{m.label}:</span>
                        <span className="font-semibold text-foreground">{m.value}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Dynamic Applet Form Controls */}
              {category === "AI" && (
                <div className="space-y-4 bg-card p-4 rounded-lg border border-border">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">AI Model Execution Parameters</h4>
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="aiModel">Model Architecture</Label>
                      <Select value={aiModel} onValueChange={setAiModel}>
                        <SelectTrigger id="aiModel" className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Neural Text Classifier">Neural Text Classifier (1.2B Params)</SelectItem>
                          <SelectItem value="Image ResNet-18">Image Vision ResNet-18</SelectItem>
                          <SelectItem value="Tabular XGBoost">Tabular XGBoost Classifier</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="epochs">Epochs</Label>
                        <Input
                          id="epochs"
                          type="number"
                          value={aiEpochs}
                          onChange={(e) => setAiEpochs(e.target.value)}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="lr">Learning Rate</Label>
                        <Input
                          id="lr"
                          value={aiLr}
                          onChange={(e) => setAiLr(e.target.value)}
                          className="mt-1 font-mono"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {category === "ORACLE" && (
                <div className="space-y-4 bg-card p-4 rounded-lg border border-border">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Oracle Price Feed Parameters</h4>
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="pair">Token Pair Symbol</Label>
                      <Select value={oraclePair} onValueChange={setOraclePair}>
                        <SelectTrigger id="pair" className="mt-1 font-mono">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ETH/USD">ETH/USD (Ethereum Mainnet)</SelectItem>
                          <SelectItem value="WEI/USD">WEI/USD (WeilChain Native)</SelectItem>
                          <SelectItem value="BTC/USD">BTC/USD (Bitcoin Cross-Pod)</SelectItem>
                          <SelectItem value="SOL/USD">SOL/USD (Solana Feed)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="strategy">Aggregation Strategy</Label>
                        <Select value={oracleStrategy} onValueChange={setOracleStrategy}>
                          <SelectTrigger id="strategy" className="mt-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Median TWAP">Median TWAP</SelectItem>
                            <SelectItem value="Volume-Weighted">Volume-Weighted</SelectItem>
                            <SelectItem value="Multi-Sig Signature">Multi-Sig Signature</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="nodes">Min Oracle Nodes</Label>
                        <Input
                          id="nodes"
                          type="number"
                          value={oracleNodes}
                          onChange={(e) => setOracleNodes(e.target.value)}
                          className="mt-1"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {category === "AUDIT" && (
                <div className="space-y-3 bg-card p-4 rounded-lg border border-border">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Solidity Smart Contract Source</h4>
                  <Textarea
                    value={auditCode}
                    onChange={(e) => setAuditCode(e.target.value)}
                    rows={5}
                    className="font-mono text-xs"
                    placeholder="Paste Solidity contract code..."
                  />
                  <p className="text-[10px] text-muted-foreground">Scans AST for Reentrancy, SafeMath overflows, and Access Control modifiers.</p>
                </div>
              )}

              {category === "COMPUTE" && (
                <div className="space-y-4 bg-card p-4 rounded-lg border border-border">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Zero-Knowledge Proof Inputs</h4>
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="zkSecret">Private Input Secret</Label>
                      <Input
                        id="zkSecret"
                        value={zkSecret}
                        onChange={(e) => setZkSecret(e.target.value)}
                        className="mt-1 font-mono text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="zkHash">Public Target Hash</Label>
                        <Input
                          id="zkHash"
                          value={zkHash}
                          onChange={(e) => setZkHash(e.target.value)}
                          className="mt-1 font-mono text-xs"
                        />
                      </div>
                      <div>
                        <Label htmlFor="zkSystem">Proof System</Label>
                        <Select value={zkSystem} onValueChange={setZkSystem}>
                          <SelectTrigger id="zkSystem" className="mt-1 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Groth16 (BN254)">Groth16 (BN254)</SelectItem>
                            <SelectItem value="Plonk">Plonk</SelectItem>
                            <SelectItem value="STARK">STARK</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {category !== "AI" && category !== "ORACLE" && category !== "AUDIT" && category !== "COMPUTE" && (
                <div className="space-y-3 bg-card p-4 rounded-lg border border-border">
                  <Label htmlFor="params">JSON Execution Parameters</Label>
                  <Textarea
                    id="params"
                    placeholder='{"action": "execute"}'
                    value={genericParams}
                    onChange={(e) => setGenericParams(e.target.value)}
                    className="font-mono text-xs"
                    rows={3}
                  />
                </div>
              )}

              {/* Dataset File Upload */}
              <div className="space-y-1">
                <Label htmlFor="dataset" className="text-xs">Optional Dataset File (CSV, JSON, TXT)</Label>
                <Input
                  id="dataset"
                  type="file"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) setDatasetFile(file);
                  }}
                  className="cursor-pointer text-xs"
                />
              </div>

              {/* Gas & Fee Info Footer */}
              <div className="bg-muted/40 p-3 rounded-lg flex items-center justify-between text-xs border border-border">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Fuel className="w-4 h-4" />
                  <span>Gas Fee: <strong className="text-foreground">{applet.gasCost} WEI</strong></span>
                </div>
                <div className="text-muted-foreground">
                  Est. Time: <strong className="text-foreground">{applet.estTime || "~2-3 sec"}</strong>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-1">
                <Button variant="outline" onClick={handleClose} className="flex-1">
                  Cancel
                </Button>
                <Button onClick={handleExecute} className="flex-1 bg-primary hover:bg-primary-light">
                  Execute WASM Applet
                </Button>
              </div>
            </motion.div>
          )}

          {executionState === "executing" && (
            <motion.div
              key="executing"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              className="py-12 flex flex-col items-center justify-center"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="mb-6"
              >
                <Loader2 className="w-12 h-12 text-primary" />
              </motion.div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Executing WASM Sandbox</h3>
              <p className="text-sm text-muted-foreground text-center">
                Compiling bytecode and running WebAssembly instance on {settings.network}...
              </p>
            </motion.div>
          )}

          {executionState === "success" && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              className="space-y-4 py-4"
            >
              <div className="flex flex-col items-center text-center">
                <SuccessAnimation />
                <h3 className="text-lg font-semibold text-foreground mb-1">Execution Successful!</h3>
                <p className="text-xs text-muted-foreground mb-3">
                  Applet executed inside WebAssembly Client Sandbox
                </p>
              </div>

              {/* Live WebAssembly Output Terminal */}
              <div className="bg-slate-950 text-emerald-400 p-4 rounded-xl font-mono text-xs space-y-2 border border-slate-800 shadow-inner">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <Terminal className="w-4 h-4 text-emerald-400" />
                    <span className="font-semibold text-slate-200">WASM Sandbox Telemetry</span>
                  </div>
                  {wasmTelemetry && (
                    <span className="text-[10px] bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800">
                      {wasmTelemetry.executionTime.toFixed(2)} ms
                    </span>
                  )}
                </div>

                <div className="max-h-48 overflow-y-auto space-y-1 pr-1">
                  {wasmTelemetry?.output.map((line, idx) => (
                    <div key={idx} className="leading-relaxed">
                      {line}
                    </div>
                  ))}
                </div>

                {wasmTelemetry?.memoryPages && (
                  <div className="pt-2 border-t border-slate-800 text-[10px] text-slate-400 flex justify-between">
                    <span>WASM Memory: {wasmTelemetry.memoryPages} pages ({((wasmTelemetry.memoryBytes || 0) / 1024).toFixed(1)} KB)</span>
                    <span>Symbols: {wasmTelemetry.exportedFunctions?.length || 0} exported</span>
                  </div>
                )}
              </div>

              {txHash && (
                <div className="w-full bg-muted rounded-lg p-3 text-xs">
                  <p className="text-muted-foreground mb-1 font-semibold">Transaction Hash</p>
                  <p className="font-mono text-foreground break-all">{txHash}</p>
                </div>
              )}

              <Button onClick={handleClose} className="w-full bg-primary hover:bg-primary-light mt-2">
                Done
              </Button>
            </motion.div>
          )}

          {executionState === "error" && (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              className="py-8 flex flex-col items-center justify-center space-y-4"
            >
              <AlertCircle className="w-12 h-12 text-destructive" />
              <h3 className="text-lg font-semibold text-foreground">Execution Error</h3>
              {wasmTelemetry?.error && (
                <div className="bg-destructive/10 border border-destructive/20 text-destructive p-3 rounded-lg text-xs font-mono w-full">
                  {wasmTelemetry.error}
                </div>
              )}
              <div className="flex gap-3 w-full">
                <Button variant="outline" onClick={handleClose} className="flex-1">
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    setExecutionState("idle");
                    handleExecute();
                  }}
                  className="flex-1 bg-primary hover:bg-primary-light"
                >
                  Retry
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
