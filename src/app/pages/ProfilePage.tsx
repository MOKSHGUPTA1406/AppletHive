import { useState } from "react";
import { User, Key, Plus, Copy, Trash2, ShieldCheck, CheckCircle2, Star, Building, Wallet, Check } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Badge } from "../components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "../components/ui/dialog";
import { ConsumerApiKey } from "../types/applet";
import { AppletRegistry } from "../services/AppletRegistry";
import { toast } from "sonner";

export default function ProfilePage() {
    const [apiKeys, setApiKeys] = useState<ConsumerApiKey[]>(() => AppletRegistry.getApiKeys());
    const [isCreateKeyOpen, setIsCreateKeyOpen] = useState(false);
    const [newKeyName, setNewKeyName] = useState("");
    const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);

    const handleCreateKey = () => {
        if (!newKeyName) {
            toast.error("Please enter a key name");
            return;
        }
        const created = AppletRegistry.createApiKey(newKeyName);
        setApiKeys(AppletRegistry.getApiKeys());
        setNewKeyName("");
        setIsCreateKeyOpen(false);
        toast.success(`Consumer API Key '${created.name}' generated!`);
    };

    const handleCopyKey = (keyObj: ConsumerApiKey) => {
        navigator.clipboard.writeText(keyObj.key);
        setCopiedKeyId(keyObj.id);
        toast.success("API Key copied to clipboard!");
        setTimeout(() => setCopiedKeyId(null), 2000);
    };

    const handleRevokeKey = (id: string) => {
        AppletRegistry.revokeApiKey(id);
        setApiKeys(AppletRegistry.getApiKeys());
        toast.success("API Key revoked");
    };

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
            {/* Developer Header Hero */}
            <div className="bg-card border border-border rounded-2xl p-6 md:p-8 space-y-6 shadow-sm">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="flex items-center gap-5">
                        <div className="w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center font-bold text-2xl text-white shadow-md">
                            <User className="w-8 h-8 text-white" />
                        </div>
                        <div className="space-y-1">
                            <div className="flex items-center gap-2">
                                <h1 className="text-2xl font-bold text-foreground">Developer Profile</h1>
                                <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 gap-1">
                                    <CheckCircle2 className="w-3.5 h-3.5" /> Verified Developer
                                </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground">Personal Developer Account • 1,420 Followers • 4 Published Applets</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <Badge variant="outline" className="bg-muted px-3 py-1.5 text-xs font-mono text-foreground border-border">
                            Address: 0xa81b...6a16
                        </Badge>
                    </div>
                </div>
            </div>

            {/* Consumer API Key Management Section */}
            <div className="bg-card border border-border rounded-xl p-6 space-y-5 shadow-sm">
                <div className="flex justify-between items-center border-b border-border pb-3">
                    <div>
                        <h3 className="font-bold text-base text-foreground flex items-center gap-2">
                            <Key className="w-5 h-5 text-primary" /> Consumer SDK API Keys
                        </h3>
                        <p className="text-xs text-muted-foreground">API Keys used for programmatic execution via @applethive/sdk and REST API.</p>
                    </div>
                    <Button size="sm" onClick={() => setIsCreateKeyOpen(true)} className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold gap-1 text-xs">
                        <Plus className="w-4 h-4" /> Create New API Key
                    </Button>
                </div>

                <div className="space-y-3">
                    {apiKeys.map((keyObj) => (
                        <div key={keyObj.id} className="bg-muted/50 p-4 rounded-xl border border-border flex flex-col md:flex-row justify-between items-start md:items-center gap-3 text-xs">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <span className="font-bold text-foreground">{keyObj.name}</span>
                                    <Badge variant="outline" className={`text-[10px] ${keyObj.status === "active" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-destructive/10 text-destructive border-destructive/20"}`}>
                                        {keyObj.status}
                                    </Badge>
                                </div>
                                <div className="font-mono text-muted-foreground text-xs">{keyObj.key}</div>
                                <div className="text-[10px] text-muted-foreground">Created: {keyObj.createdAt} • Last Used: {keyObj.lastUsed}</div>
                            </div>

                            <div className="flex items-center gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleCopyKey(keyObj)}
                                    className="text-xs h-8 gap-1.5"
                                >
                                    {copiedKeyId === keyObj.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                    {copiedKeyId === keyObj.id ? "Copied" : "Copy Key"}
                                </Button>

                                {keyObj.status === "active" && (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handleRevokeKey(keyObj.id)}
                                        className="text-xs h-8 text-destructive border-border hover:bg-destructive/10"
                                    >
                                        Revoke Key
                                    </Button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Modal: Create API Key */}
            <Dialog open={isCreateKeyOpen} onOpenChange={setIsCreateKeyOpen}>
                <DialogContent className="sm:max-w-[420px]">
                    <DialogHeader>
                        <DialogTitle>Generate Consumer API Key</DialogTitle>
                        <DialogDescription>Create a new client API key for SDK & programmatic API execution.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 text-xs pt-2">
                        <div>
                            <Label>Key Label / Application Name</Label>
                            <Input placeholder="e.g. Production Backend Bot" value={newKeyName} onChange={(e) => setNewKeyName(e.target.value)} className="mt-1 text-xs" />
                        </div>
                        <Button onClick={handleCreateKey} className="w-full bg-primary text-primary-foreground font-semibold">
                            Generate Live API Key
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
