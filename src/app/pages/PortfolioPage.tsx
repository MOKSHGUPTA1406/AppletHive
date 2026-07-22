import { motion } from "motion/react";
import {
  Wallet,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  DollarSign,
  Zap,
  Eye,
  EyeOff,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Progress } from "../components/ui/progress";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface PortfolioPageProps {
  isWalletConnected: boolean;
  walletAddress: string;
}

import { useState, useEffect, useMemo } from "react";
import { useTheme } from "next-themes";
import { endpoints } from "@/services/api";
import { getSocket } from "@/services/socket";
import { useSettings } from "@/app/context/SettingsContext";

export default function PortfolioPage({ isWalletConnected }: PortfolioPageProps) {
  const { resolvedTheme } = useTheme();
  const { settings, updateSettings } = useSettings();
  const [executions, setExecutions] = useState<any[]>([]);
  const [mounted, setMounted] = useState(false);
  const [overrideShowBalance, setOverrideShowBalance] = useState<boolean | null>(null);

  const isBalanceVisible = overrideShowBalance !== null ? overrideShowBalance : settings.showBalance;

  useEffect(() => {
    setMounted(true);
    if (isWalletConnected) {
      loadData();

      const socket = getSocket();
      if (socket) {
        socket.on("execution_update", handleExecutionUpdate);
      }
      return () => {
        if (socket) {
          socket.off("execution_update", handleExecutionUpdate);
        }
      };
    }
  }, [isWalletConnected]);

  const loadData = async () => {
    try {
      const data = await endpoints.executions.list(-1); // Fetch all for stats
      setExecutions(data);
    } catch (error) {
      console.error("Failed to load portfolio data", error);
    }
  };

  const handleExecutionUpdate = (updatedExecution: any) => {
    setExecutions((prev) => {
      const exists = prev.find((e) => e.id === updatedExecution.id);
      if (exists) {
        return prev.map((e) => (e.id === updatedExecution.id ? updatedExecution : e));
      }
      return [updatedExecution, ...prev];
    });
  };

  const stats = useMemo(() => {
    const totalExecutions = executions.length;
    const totalSpent = executions.reduce((acc, curr) => acc + (Number(curr.fee) || Number(curr.gasCost) || 0), 0);
    const avgGas = totalExecutions > 0 ? Math.round(totalSpent / totalExecutions) : 0;
    const walletBalance = 50000 - totalSpent;

    return { totalExecutions, totalSpent, avgGas, walletBalance };
  }, [executions]);

  const chartData = useMemo(() => {
    const months: Record<string, { executions: number; spent: number }> = {};
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    executions.forEach((exec) => {
      const date = new Date(exec.timestamp);
      const monthKey = monthNames[date.getMonth()];

      if (!months[monthKey]) months[monthKey] = { executions: 0, spent: 0 };
      months[monthKey].executions += 1;
      months[monthKey].spent += (Number(exec.fee) || Number(exec.gasCost) || 0);
    });

    const sortedMonths = Object.keys(months).sort((a, b) => monthNames.indexOf(a) - monthNames.indexOf(b));

    let cumulativeSpent = 0;
    const performance = sortedMonths.map(m => {
      cumulativeSpent += months[m].spent;
      return { date: m, value: cumulativeSpent };
    });

    const activity = sortedMonths.map(m => ({ month: m, executions: months[m].executions }));

    return { performance, activity };
  }, [executions]);

  const topAppletsList = useMemo(() => {
    const appletMap: Record<string, { name: string; executions: number; spent: number }> = {};

    executions.forEach(exec => {
      const name = exec.applet?.name || exec.name || "Unknown";
      if (!appletMap[name]) appletMap[name] = { name, executions: 0, spent: 0 };
      appletMap[name].executions += 1;
      appletMap[name].spent += (Number(exec.fee) || Number(exec.gasCost) || 0);
    });

    return Object.values(appletMap)
      .sort((a, b) => b.executions - a.executions)
      .slice(0, 5)
      .map(applet => ({ ...applet, change: 0 }));
  }, [executions]);

  if (!isWalletConnected) {
    return (
      <div className="h-full flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="text-center max-w-md"
        >
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Wallet className="w-8 h-8 text-muted-foreground" />
          </div>
          <h2 className="text-xl font-semibold text-foreground mb-2">Connect Your Wallet</h2>
          <p className="text-muted-foreground">
            Please connect your wallet to view your portfolio and execution history
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="h-full">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary/5 via-accent/5 to-transparent border-b border-border">
        <div className="max-w-7xl mx-auto px-8 py-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="text-3xl font-semibold text-foreground mb-2">Portfolio</h1>
            <p className="text-muted-foreground">Track your applet executions and spending on {settings.network}</p>
          </motion.div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-8 py-8 space-y-8">
        {/* Wallet Overview Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="grid grid-cols-4 gap-6"
        >
          <Card className="border-border hover:shadow-md transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-primary/10 text-primary p-3 rounded-xl">
                  <Wallet className="w-5 h-5" />
                </div>
                <button
                  onClick={() => setOverrideShowBalance(!isBalanceVisible)}
                  className="text-muted-foreground hover:text-foreground transition-colors p-1"
                  title={isBalanceVisible ? "Hide Balance" : "Show Balance"}
                >
                  {isBalanceVisible ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <p className="text-sm text-muted-foreground mb-1">Wallet Balance</p>
              <p className="text-2xl font-semibold text-foreground mb-2 font-mono">
                {isBalanceVisible ? `${stats.walletBalance.toLocaleString()} WEI` : "•••••••• WEI"}
              </p>
              <div className="flex items-center gap-1 text-sm text-success">
                <ArrowUpRight className="w-3 h-3" />
                <span>+8.5%</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-md transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-accent/10 text-accent p-3 rounded-xl">
                  <DollarSign className="w-5 h-5" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-1">Total Spent</p>
              <p className="text-2xl font-semibold text-foreground mb-2 font-mono">
                {isBalanceVisible ? `${stats.totalSpent.toLocaleString()} WEI` : "•••••••• WEI"}
              </p>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <ArrowUpRight className="w-3 h-3" />
                <span>+12%</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-md transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-success/10 text-success p-3 rounded-xl">
                  <Zap className="w-5 h-5" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-1">Total Executions</p>
              <p className="text-2xl font-semibold text-foreground mb-2">{stats.totalExecutions}</p>
              <div className="flex items-center gap-1 text-sm text-success">
                <ArrowUpRight className="w-3 h-3" />
                <span>+15%</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-md transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-warning/10 text-warning p-3 rounded-xl">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-1">Avg. Gas Cost</p>
              <p className="text-2xl font-semibold text-foreground mb-2">{stats.avgGas} WEI</p>
              <div className="flex items-center gap-1 text-sm text-destructive">
                <ArrowDownRight className="w-3 h-3" />
                <span>-2.3%</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Charts Section */}
        <div className="grid grid-cols-2 gap-6">
          {/* Performance Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <Card className="border-border">
              <CardHeader>
                <CardTitle>Spending Over Time</CardTitle>
                <CardDescription>Your cumulative spending in WEI</CardDescription>
              </CardHeader>
              <CardContent>
                {mounted ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <AreaChart data={chartData.performance}>
                      <defs>
                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.5} />
                          <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.1} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.4} />
                      <XAxis
                        dataKey="date"
                        stroke="var(--foreground)"
                        fontSize={12}
                        tick={{ fill: "var(--foreground)" }}
                        tickLine={{ stroke: "var(--foreground)" }}
                      />
                      <YAxis
                        stroke="var(--foreground)"
                        fontSize={12}
                        tick={{ fill: "var(--foreground)" }}
                        tickLine={{ stroke: "var(--foreground)" }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          borderColor: "var(--border)",
                          color: "var(--foreground)",
                          borderRadius: "8px",
                        }}
                        itemStyle={{ color: "var(--primary)" }}
                      />
                      <Area
                        type="monotone"
                        dataKey="value"
                        stroke="var(--primary)"
                        strokeWidth={3}
                        fill="url(#colorValue)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[250px] w-full bg-muted/20 animate-pulse rounded-md" />
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Executions Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
          >
            <Card className="border-border">
              <CardHeader>
                <CardTitle>Monthly Executions</CardTitle>
                <CardDescription>Number of applets executed per month</CardDescription>
              </CardHeader>
              <CardContent>
                {mounted ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={chartData.activity}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.4} />
                      <XAxis
                        dataKey="month"
                        stroke="var(--foreground)"
                        fontSize={12}
                        tick={{ fill: "var(--foreground)" }}
                        tickLine={{ stroke: "var(--foreground)" }}
                      />
                      <YAxis
                        stroke="var(--foreground)"
                        fontSize={12}
                        tick={{ fill: "var(--foreground)" }}
                        tickLine={{ stroke: "var(--foreground)" }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          borderColor: "var(--border)",
                          color: "var(--foreground)",
                          borderRadius: "8px",
                        }}
                        itemStyle={{ color: "var(--accent)" }}
                      />
                      <Line
                        type="monotone"
                        dataKey="executions"
                        stroke="var(--accent)"
                        strokeWidth={3}
                        dot={{ fill: "var(--accent)", r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[250px] w-full bg-muted/20 animate-pulse rounded-md" />
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Top Applets */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
        >
          <Card className="border-border">
            <CardHeader>
              <CardTitle>Most Used Applets</CardTitle>
              <CardDescription>Your top 5 applets by execution count</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topAppletsList.map((applet, index) => (
                  <motion.div
                    key={applet.name}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.5 + index * 0.05 }}
                    whileHover={{ x: 4, transition: { duration: 0.2 } }}
                    className="bg-muted rounded-lg p-4 border border-border hover:border-primary/20 transition-all duration-200 cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary/10 text-primary rounded-lg flex items-center justify-center font-semibold">
                          {index + 1}
                        </div>
                        <div>
                          <h4 className="font-medium text-foreground">{applet.name}</h4>
                          <p className="text-xs text-muted-foreground">
                            {applet.executions} executions
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-foreground font-mono">
                          {isBalanceVisible ? `${applet.spent.toLocaleString()} WEI` : "•••• WEI"}
                        </p>
                        <div
                          className={`text-xs flex items-center gap-1 justify-end ${applet.change >= 0 ? "text-success" : "text-destructive"
                            }`}
                        >
                          {applet.change >= 0 ? (
                            <ArrowUpRight className="w-3 h-3" />
                          ) : (
                            <ArrowDownRight className="w-3 h-3" />
                          )}
                          <span>{Math.abs(applet.change)}%</span>
                        </div>
                      </div>
                    </div>
                    <Progress
                      value={(applet.executions / (topAppletsList[0]?.executions || 1)) * 100}
                      className="h-2"
                    />
                  </motion.div>
                ))}
                {topAppletsList.length === 0 && (
                  <div className="text-center text-muted-foreground py-8">No executions yet.</div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
