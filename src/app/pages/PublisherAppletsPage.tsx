import { useState } from "react";
import { Box, Key, Plus, Sparkles, Star, TrendingUp, AlertTriangle, ArrowRight, ShieldCheck, CheckCircle2 } from "lucide-react";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "../components/ui/dialog";
import { AppletManifest, PublisherSecret } from "../types/applet";
import { AppletRegistry } from "../services/AppletRegistry";
import { toast } from "sonner";

interface PublisherAppletsPageProps {
    onNavigatePublish: () => void;
    onSelectApplet: (applet: AppletManifest) => void;
}

export default function PublisherAppletsPage({ onNavigatePublish, onSelectApplet }: PublisherAppletsPageProps) {
    const [applets, setApplets] = useState<AppletManifest[]>(() => AppletRegistry.getAllApplets());
    const [secrets, setSecrets] = useState<PublisherSecret[]>(() => AppletRegistry.getPublisherSecrets());

    const [isAddSecretOpen, setIsAddSecretOpen] = useState(false);
    const [newSecName, setNewSecName] = useState("");
    const [newSecVal, setNewSecVal] = useState("");

    const [isTransferOpen, setIsTransferOpen] = useState(false);
    const [transferApplet, setTransferApplet] = useState<AppletManifest | null>(null);
    const [transferRecipient, setTransferRecipient] = useState("");

    const totalRevenue = applets.reduce((acc, a) => acc + (a.executionCount * a.pricing.basePrice), 0);
    const totalExecutions = applets.reduce((acc, a) => acc + a.executionCount, 0);

    const handleAddSecret = () => {
        if (!newSecName || !newSecVal) {
            toast.error("Please enter secret name and value");
            return;
        }
        AppletRegistry.createPublisherSecret(newSecName, newSecVal, "API Key");
        setSecrets(AppletRegistry.getPublisherSecrets());
        setNewSecName("");
        setNewSecVal("");
        setIsAddSecretOpen(false);
        toast.success("Secret added to Environment Vault!");
    };

    const handleTransferOwnership = () => {
        if (!transferRecipient) {
            toast.error("Please enter recipient developer/org address");
            return;
        }
        toast.success(`Applet ownership transferred to ${transferRecipient}!`);
        setIsTransferOpen(false);
    };

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-border pb-6">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">My Applets & Publisher Portal</h1>
                    <p className="text-xs text-muted-foreground">Manage your published applet services, version releases, revenue payouts, and environment secrets.</p>
                </div>
                <Button onClick={onNavigatePublish} className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold gap-2">
                    <Plus className="w-4 h-4" /> Publish New Applet
                </Button>
            </div>

            {/* Overview Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-card border border-border p-5 rounded-xl space-y-1">
                    <div className="text-xs text-muted-foreground">Total Revenue Earned</div>
                    <div className="text-2xl font-bold text-primary font-mono">{totalRevenue.toLocaleString()} WEI</div>
                    <div className="text-[10px] text-emerald-400">85% Revenue Split Payout</div>
                </div>

                <div className="bg-card border border-border p-5 rounded-xl space-y-1">
                    <div className="text-xs text-muted-foreground">Total Executions</div>
                    <div className="text-2xl font-bold text-foreground font-mono">{totalExecutions.toLocaleString()}</div>
                    <div className="text-[10px] text-muted-foreground">Across all applets</div>
                </div>

                <div className="bg-card border border-border p-5 rounded-xl space-y-1">
                    <div className="text-xs text-muted-foreground">Published Applets</div>
                    <div className="text-2xl font-bold text-foreground font-mono">{applets.length}</div>
                    <div className="text-[10px] text-emerald-400">All Security Audit Approved</div>
                </div>

                <div className="bg-card border border-border p-5 rounded-xl space-y-1">
                    <div className="text-xs text-muted-foreground">Publisher Rating</div>
                    <div className="text-2xl font-bold text-amber-400 flex items-center gap-1 font-mono">
                        <Star className="w-5 h-5 fill-amber-400" /> 4.9 / 5.0
                    </div>
                    <div className="text-[10px] text-muted-foreground">Verified Publisher Status</div>
                </div>
            </div>

            {/* Published Applets Table */}
            <div className="bg-card border border-border rounded-xl p-6 space-y-4 shadow-sm">
                <div className="flex justify-between items-center border-b border-border pb-3">
                    <h3 className="font-bold text-base text-foreground flex items-center gap-2">
                        <Box className="w-5 h-5 text-primary" /> Published Applets Lifecycle
                    </h3>
                </div>

                <div className="space-y-3">
                    {applets.map((applet) => (
                        <div key={applet.id} className="bg-muted/50 p-4 rounded-xl border border-border flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <h4 onClick={() => onSelectApplet(applet)} className="font-bold text-sm text-foreground hover:text-primary cursor-pointer">{applet.name}</h4>
                                    <Badge variant="outline" className="font-mono text-[10px] bg-background">{applet.version}</Badge>
                                    <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-400 border-emerald-500/20 capitalize">{applet.state}</Badge>
                                </div>
                                <p className="text-muted-foreground text-xs">{applet.description}</p>
                            </div>

                            <div className="flex items-center gap-6">
                                <div className="text-right">
                                    <div className="text-muted-foreground text-[10px]">Executions</div>
                                    <div className="font-bold font-mono text-foreground">{applet.executionCount.toLocaleString()}</div>
                                </div>

                                <div className="text-right">
                                    <div className="text-muted-foreground text-[10px]">Revenue</div>
                                    <div className="font-bold font-mono text-primary">{(applet.executionCount * applet.pricing.basePrice).toLocaleString()} WEI</div>
                                </div>

                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        setTransferApplet(applet);
                                        setIsTransferOpen(true);
                                    }}
                                    className="text-xs h-8"
                                >
                                    Transfer Ownership
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Publisher Secrets Vault Section */}
            <div className="bg-card border border-border rounded-xl p-6 space-y-4 shadow-sm">
                <div className="flex justify-between items-center border-b border-border pb-3">
                    <div>
                        <h3 className="font-bold text-base text-foreground flex items-center gap-2">
                            <Key className="w-5 h-5 text-primary" /> Publisher Environment Secrets Vault
                        </h3>
                        <p className="text-xs text-muted-foreground">Store API tokens, OAuth keys, and secrets securely without exposing them in manifests.</p>
                    </div>
                    <Button size="sm" onClick={() => setIsAddSecretOpen(true)} variant="outline" className="gap-1 text-xs">
                        <Plus className="w-3.5 h-3.5" /> Add Secret
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {secrets.map((sec) => (
                        <div key={sec.id} className="bg-muted/50 p-4 rounded-xl border border-border flex items-center justify-between text-xs font-mono">
                            <div>
                                <div className="font-bold text-foreground font-sans">{sec.name}</div>
                                <div className="text-primary">{sec.maskedValue}</div>
                            </div>
                            <Badge variant="outline" className="text-[10px]">{sec.category}</Badge>
                        </div>
                    ))}
                </div>
            </div>

            {/* Modal: Add Secret */}
            <Dialog open={isAddSecretOpen} onOpenChange={setIsAddSecretOpen}>
                <DialogContent className="sm:max-w-[420px]">
                    <DialogHeader>
                        <DialogTitle>Add Publisher Secret</DialogTitle>
                        <DialogDescription>Store encrypted credential in your publisher secrets vault.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 text-xs pt-2">
                        <div>
                            <Label>Secret Key Name</Label>
                            <Input placeholder="e.g. AWS_ACCESS_KEY_ID" value={newSecName} onChange={(e) => setNewSecName(e.target.value)} className="mt-1 font-mono text-xs" />
                        </div>
                        <div>
                            <Label>Secret Value</Label>
                            <Input type="password" placeholder="e.g. sk_live_..." value={newSecVal} onChange={(e) => setNewSecVal(e.target.value)} className="mt-1 font-mono text-xs" />
                        </div>
                        <Button onClick={handleAddSecret} className="w-full bg-primary text-primary-foreground font-semibold">
                            Save Secret to Vault
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Modal: Transfer Ownership */}
            <Dialog open={isTransferOpen} onOpenChange={setIsTransferOpen}>
                <DialogContent className="sm:max-w-[420px]">
                    <DialogHeader>
                        <DialogTitle>Transfer Applet Ownership</DialogTitle>
                        <DialogDescription>Transfer management & revenue rights for {transferApplet?.name} to another developer or organization.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 text-xs pt-2">
                        <div>
                            <Label>Recipient Developer / Org Address</Label>
                            <Input placeholder="0x..." value={transferRecipient} onChange={(e) => setTransferRecipient(e.target.value)} className="mt-1 font-mono text-xs" />
                        </div>
                        <Button onClick={handleTransferOwnership} className="w-full bg-destructive text-white font-semibold">
                            Confirm Permanent Transfer
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
