import { useState } from "react";
import { CreditCard, DollarSign, Wallet, ArrowDownRight, ArrowUpRight, Download, ShieldCheck, CheckCircle2 } from "lucide-react";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { toast } from "sonner";

export default function BillingPage() {
    const [currency, setCurrency] = useState<"WEI" | "ETH" | "USD">("WEI");

    const weiTotal = 142500;
    const weiPending = 14250;

    const formatValue = (wei: number) => {
        if (currency === "ETH") return `${(wei / 100000).toFixed(4)} ETH`;
        if (currency === "USD") return `$${(wei * 0.05).toFixed(2)} USD`;
        return `${wei.toLocaleString()} WEI`;
    };

    const handleWithdraw = () => {
        toast.success("Payout withdrawal requested to wallet 0xa81b...6a16");
    };

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-border pb-6">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Billing & Financial Dashboard</h1>
                    <p className="text-xs text-muted-foreground">Manage revenue earnings, escrow withdrawals, platform commission splits, gas fees, and invoices.</p>
                </div>

                <div className="flex items-center gap-2 bg-card p-1 rounded-lg border border-border">
                    {(["WEI", "ETH", "USD"] as const).map((c) => (
                        <button
                            key={c}
                            onClick={() => setCurrency(c)}
                            className={`px-3 py-1 text-xs font-mono rounded font-semibold transition-colors ${currency === c ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
                        >
                            {c}
                        </button>
                    ))}
                </div>
            </div>

            {/* Financial Overview Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-card border border-border p-5 rounded-xl space-y-1 shadow-sm">
                    <div className="text-xs text-muted-foreground">Total Revenue Earned</div>
                    <div className="text-2xl font-bold text-primary font-mono">{formatValue(weiTotal)}</div>
                    <div className="text-[10px] text-emerald-400">Net after 15% compute & 10% platform fees</div>
                </div>

                <div className="bg-card border border-border p-5 rounded-xl space-y-1 shadow-sm">
                    <div className="text-xs text-muted-foreground">Pending Escrow Payout</div>
                    <div className="text-2xl font-bold text-foreground font-mono">{formatValue(weiPending)}</div>
                    <div className="text-[10px] text-muted-foreground">Available to withdraw</div>
                </div>

                <div className="bg-card border border-border p-5 rounded-xl space-y-1 shadow-sm">
                    <div className="text-xs text-muted-foreground">Platform Commission Paid</div>
                    <div className="text-2xl font-bold text-foreground font-mono">{formatValue(14250)}</div>
                    <div className="text-[10px] text-muted-foreground">10% Platform fee</div>
                </div>

                <div className="bg-card border border-border p-5 rounded-xl space-y-1 shadow-sm">
                    <div className="text-xs text-muted-foreground">Payout Wallet</div>
                    <div className="text-xs font-mono font-bold text-foreground pt-1 truncate">0xa81b...6a16</div>
                    <Button onClick={handleWithdraw} size="sm" className="mt-2 text-xs h-7 bg-primary text-primary-foreground font-semibold">
                        Withdraw Payout
                    </Button>
                </div>
            </div>

            {/* Recent Financial Transactions Ledger */}
            <div className="bg-card border border-border rounded-xl p-6 space-y-4 shadow-sm">
                <div className="flex justify-between items-center border-b border-border pb-3">
                    <h3 className="font-bold text-base text-foreground flex items-center gap-2">
                        <CreditCard className="w-5 h-5 text-primary" /> On-Chain Escrow & Payout Ledger
                    </h3>
                    <Button variant="outline" size="sm" className="text-xs h-8 gap-1">
                        <Download className="w-3.5 h-3.5" /> Download Tax Invoice (PDF)
                    </Button>
                </div>

                <div className="space-y-3 font-mono text-xs">
                    {[
                        { id: "tx-1", type: "Execution Revenue", applet: "AI Model Training", amount: 200, fee: 20, status: "Escrow Released", date: "2026-07-22 14:10" },
                        { id: "tx-2", type: "Execution Revenue", applet: "Decentralized Price Oracle", amount: 150, fee: 15, status: "Escrow Released", date: "2026-07-22 13:45" },
                        { id: "tx-3", type: "Withdrawal Payout", applet: "Payout to Wallet", amount: -1400, fee: 0, status: "Completed", date: "2026-07-20 09:30" },
                    ].map((tx) => (
                        <div key={tx.id} className="bg-muted/50 p-4 rounded-xl border border-border flex justify-between items-center">
                            <div>
                                <div className="font-bold text-foreground font-sans">{tx.type} • {tx.applet}</div>
                                <div className="text-[10px] text-muted-foreground">Tx ID: {tx.id} • {tx.date}</div>
                            </div>
                            <div className="text-right">
                                <div className={`font-bold ${tx.amount > 0 ? "text-emerald-400" : "text-foreground"}`}>
                                    {tx.amount > 0 ? "+" : ""}{formatValue(tx.amount)}
                                </div>
                                <Badge variant="outline" className="text-[10px] bg-background">{tx.status}</Badge>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
