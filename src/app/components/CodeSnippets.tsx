import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { Button } from "./ui/button";
import { toast } from "sonner";
import { AppletManifest } from "../types/applet";

interface CodeSnippetsProps {
    applet: AppletManifest;
}

export default function CodeSnippets({ applet }: CodeSnippetsProps) {
    const [lang, setLang] = useState<"js" | "python" | "go" | "rust" | "curl">("js");
    const [copied, setCopied] = useState(false);

    const sampleParams = applet.inputs.reduce((acc, input) => {
        acc[input.name] = input.defaultValue ?? (input.type === "number" ? 10 : "sample_value");
        return acc;
    }, {} as Record<string, any>);

    const jsonString = JSON.stringify(sampleParams, null, 2);

    const snippets = {
        js: `import { AppletHiveClient } from "@applethive/sdk";

const client = new AppletHiveClient({
  apiKey: process.env.APPLETHIVE_API_KEY // "ah_live_..."
});

async function main() {
  const result = await client.applets.execute("${applet.id}", {
    version: "${applet.version}",
    params: ${jsonString}
  });

  console.log("Execution Result:", result.outputs);
  console.log("Execution Proof:", result.blockchain.proofHash);
}

main();`,

        python: `from applethive import AppletHiveClient
import os

client = AppletHiveClient(api_key=os.getenv("APPLETHIVE_API_KEY"))

result = client.applets.execute(
    applet_id="${applet.id}",
    version="${applet.version}",
    params=${JSON.stringify(sampleParams, null, 4)}
)

print("Result:", result.outputs)
print("Execution Proof:", result.blockchain.proof_hash)`,

        go: `package main

import (
	"fmt"
	"log"
	"github.com/applethive/sdk-go"
)

func main() {
	client := applethive.NewClient(applethive.WithAPIKey("ah_live_..."))

	res, err := client.Execute("${applet.id}", applethive.ExecuteOptions{
		Version: "${applet.version}",
		Params:  map[string]interface{}${JSON.stringify(sampleParams)},
	})
	if err != nil {
		log.Fatalf("Execution failed: %v", err)
	}

	fmt.Printf("Outputs: %+v\\n", res.Outputs)
	fmt.Printf("Proof: %s\\n", res.Blockchain.ProofHash)
}`,

        rust: `use applethive_sdk::{AppletHiveClient, ExecuteParams};
use serde_json::json;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std.error::Error>> {
    let client = AppletHiveClient::new("ah_live_...")?;

    let output = client.execute("${applet.id}", ExecuteParams {
        version: "${applet.version}".to_string(),
        payload: json!(${jsonString}),
    }).await?;

    println!("Output: {:?}", output.data);
    println!("Execution Verified: {}", output.blockchain.verified);
    Ok(())
}`,

        curl: `curl -X POST "https://api.applethive.org/v1/applets/${applet.id}/execute" \\
  -H "Authorization: Bearer ah_live_..." \\
  -H "Content-Type: application/json" \\
  -d '{
    "version": "${applet.version}",
    "executionMode": "sync",
    "params": ${jsonString}
  }'`
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(snippets[lang]);
        setCopied(true);
        toast.success("Code snippet copied to clipboard");
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-inner font-mono text-xs">
            {/* Header Tabs */}
            <div className="flex items-center justify-between bg-slate-900/80 px-3 py-2 border-b border-slate-800">
                <div className="flex items-center gap-1 overflow-x-auto">
                    {(["js", "python", "go", "rust", "curl"] as const).map((l) => (
                        <button
                            key={l}
                            onClick={() => setLang(l)}
                            className={`px-3 py-1 rounded text-[11px] font-medium transition-colors ${lang === l
                                    ? "bg-primary text-primary-foreground font-semibold"
                                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
                                }`}
                        >
                            {l === "js" ? "Node.js / TS" : l === "python" ? "Python" : l === "go" ? "Go" : l === "rust" ? "Rust" : "cURL"}
                        </button>
                    ))}
                </div>

                <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCopy}
                    className="h-7 text-xs text-slate-300 hover:text-white hover:bg-slate-800 gap-1.5"
                >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? "Copied" : "Copy"}
                </Button>
            </div>

            {/* Code Body */}
            <div className="p-4 max-h-72 overflow-y-auto text-emerald-400 leading-relaxed whitespace-pre font-mono text-xs">
                {snippets[lang]}
            </div>
        </div>
    );
}
