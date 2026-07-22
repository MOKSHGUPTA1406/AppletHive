import { useState, useMemo } from "react";
import { Search, Sparkles, Star, Zap, Bookmark, BookmarkCheck, CheckCircle2, Play } from "lucide-react";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { AppletManifest } from "../types/applet";
import { AppletRegistry } from "../services/AppletRegistry";
import { toast } from "sonner";

interface MarketplacePageProps {
    onSelectApplet: (applet: AppletManifest) => void;
    onExecuteApplet: (applet: AppletManifest) => void;
    onNavigatePublish: () => void;
}

const CATEGORIES = ["All Categories", "AI & ML", "DeFi & Oracles", "Security & Audit", "Developer Tools", "Data & Storage"];

export default function MarketplacePage({ onSelectApplet, onExecuteApplet, onNavigatePublish }: MarketplacePageProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All Categories");
    const [selectedTag, setSelectedTag] = useState<string | null>(null);
    const [sortBy, setSortBy] = useState<"trending" | "featured" | "newest" | "executions" | "rating">("trending");

    const [libraryIds, setLibraryIds] = useState<string[]>(() => AppletRegistry.getLibraryAppletIds());
    const applets = useMemo(() => AppletRegistry.getAllApplets(), []);

    const allTags = useMemo(() => {
        const set = new Set<string>();
        applets.forEach(a => a.tags?.forEach(t => set.add(t)));
        return Array.from(set);
    }, [applets]);

    const filteredApplets = useMemo(() => {
        return applets.filter(applet => {
            const matchesCategory = selectedCategory === "All Categories" || applet.category === selectedCategory;
            const matchesTag = !selectedTag || applet.tags?.includes(selectedTag);

            const q = searchQuery.toLowerCase().trim();
            const matchesSearch = !q || (
                applet.name.toLowerCase().includes(q) ||
                applet.publisher.toLowerCase().includes(q) ||
                applet.description.toLowerCase().includes(q) ||
                applet.category.toLowerCase().includes(q) ||
                applet.tags?.some(t => t.toLowerCase().includes(q))
            );

            return matchesCategory && matchesTag && matchesSearch;
        }).sort((a, b) => {
            if (sortBy === "rating") return b.rating - a.rating;
            if (sortBy === "executions") return b.executionCount - a.executionCount;
            if (sortBy === "newest") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
            return b.executionCount * b.rating - a.executionCount * a.rating;
        });
    }, [applets, searchQuery, selectedCategory, selectedTag, sortBy]);

    const handleToggleBookmark = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        const added = AppletRegistry.toggleLibraryApplet(id);
        setLibraryIds(AppletRegistry.getLibraryAppletIds());
        toast.success(added ? "Added to My Library" : "Removed from My Library");
    };

    const getBackendBadgeLabel = (backend: string) => {
        if (backend === "publisher_infra") return "PUBLISHER INFRA";
        if (backend === "community_compute") return "COMMUNITY COMPUTE";
        if (backend === "external_api") return "EXTERNAL API";
        if (backend === "client_wasm") return "CLIENT WASM";
        return backend.toUpperCase();
    };

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            {/* Compact 40% Height Hero Section */}
            <div className="bg-card border border-border/80 rounded-lg p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm">
                <div className="space-y-1.5 max-w-2xl">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-muted text-muted-foreground border border-border text-[11px] font-medium">
                        <Sparkles className="w-3 h-3 text-primary" />
                        <span>Decentralized Developer Marketplace</span>
                    </div>
                    <h1 className="text-xl font-bold text-foreground tracking-tight">
                        Discover & Execute Serverless Applets
                    </h1>
                    <p className="text-xs text-muted-foreground leading-normal">
                        Publish & execute WASM, Docker, and API services on Community Compute or Client WASM with on-chain escrow.
                    </p>
                </div>

                <Button onClick={onNavigatePublish} size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs h-9 px-4 shrink-0">
                    Create Applet
                </Button>
            </div>

            {/* Unified Cohesive Toolbar */}
            <div className="space-y-3">
                <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                            placeholder="Search applets by name, publisher, tag, or runtime..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-9 text-xs h-9 bg-card border-border/80 rounded-md"
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        <Select value={sortBy} onValueChange={(val: any) => setSortBy(val)}>
                            <SelectTrigger className="w-36 text-xs h-9 bg-card border-border/80 rounded-md">
                                <SelectValue placeholder="Sort by" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="trending">🔥 Trending</SelectItem>
                                <SelectItem value="featured">✨ Featured</SelectItem>
                                <SelectItem value="newest">🆕 Newest</SelectItem>
                                <SelectItem value="executions">⚡ Most Executed</SelectItem>
                                <SelectItem value="rating">⭐ Highest Rated</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {/* Categories Bar */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-border/60">
                    {CATEGORIES.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={`px-3 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${selectedCategory === cat
                                    ? "bg-primary text-primary-foreground font-semibold"
                                    : "bg-muted/40 text-muted-foreground hover:text-foreground hover:bg-muted"
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Docker Hub / GitHub Marketplace Style Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredApplets.map((applet) => {
                    const isBookmarked = libraryIds.includes(applet.id);

                    return (
                        <div
                            key={applet.id}
                            onClick={() => onSelectApplet(applet)}
                            className="bg-card hover:bg-muted/30 border border-border/70 rounded-lg p-4 space-y-3 transition-all duration-150 hover:border-primary/40 cursor-pointer flex flex-col justify-between group shadow-sm"
                        >
                            <div className="space-y-2.5">
                                {/* Header: Icon, Name, Publisher, Verification */}
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <div className="w-9 h-9 bg-muted text-primary rounded-md flex items-center justify-center font-bold text-base shrink-0 border border-border/50">
                                            <Zap className="w-4 h-4 text-primary" />
                                        </div>
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-1">
                                                <h3 className="font-bold text-sm text-foreground truncate group-hover:text-primary transition-colors">
                                                    {applet.name}
                                                </h3>
                                                {applet.isVerifiedPublisher && (
                                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" title="Verified Publisher" />
                                                )}
                                            </div>
                                            <p className="text-[11px] text-muted-foreground truncate">by {applet.publisher}</p>
                                        </div>
                                    </div>

                                    <button
                                        onClick={(e) => handleToggleBookmark(e, applet.id)}
                                        className="text-muted-foreground hover:text-primary transition-colors p-1 shrink-0"
                                        title={isBookmarked ? "In My Library" : "Add to Library"}
                                    >
                                        {isBookmarked ? <BookmarkCheck className="w-4 h-4 text-primary" /> : <Bookmark className="w-4 h-4" />}
                                    </button>
                                </div>

                                {/* Second Row: Short Description */}
                                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                                    {applet.shortSummary || applet.description}
                                </p>

                                {/* Third Row: Refined Badges */}
                                <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                                    <Badge variant="outline" className="bg-muted text-foreground border-border/60 font-mono text-[10px] px-2 py-0.5">
                                        {applet.runtime.toUpperCase()}
                                    </Badge>
                                    <Badge variant="outline" className="bg-muted/60 text-muted-foreground border-border/60 text-[10px] px-2 py-0.5">
                                        {getBackendBadgeLabel(applet.executionBackend)}
                                    </Badge>
                                    <span className="font-mono text-muted-foreground ml-auto text-[11px]">{applet.version}</span>
                                </div>
                            </div>

                            {/* Fourth Row: Compact Data Density (⭐ 4.9 • 14.2k Runs • 142 ms • 265 WEI) */}
                            <div className="pt-3 border-t border-border/60 space-y-2.5">
                                <div className="flex items-center justify-between text-[11px] text-muted-foreground font-mono">
                                    <span className="flex items-center gap-1 text-foreground font-semibold">
                                        <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                                        {applet.rating}
                                    </span>
                                    <span>•</span>
                                    <span>{applet.executionCount.toLocaleString()} Runs</span>
                                    <span>•</span>
                                    <span>{applet.health.avgLatencyMs} ms</span>
                                    <span>•</span>
                                    <span className="font-bold text-primary font-mono">
                                        {applet.pricing.totalCost === 0 ? "Free" : `${applet.pricing.totalCost} WEI`}
                                    </span>
                                </div>

                                {/* Footer: Details & Execute */}
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onSelectApplet(applet);
                                        }}
                                        className="text-xs h-7 flex-1 border-border/80 hover:bg-muted"
                                    >
                                        Details
                                    </Button>
                                    <Button
                                        size="sm"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onExecuteApplet(applet);
                                        }}
                                        className="text-xs h-7 flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold gap-1"
                                    >
                                        <Play className="w-3 h-3 fill-current" />
                                        Execute
                                    </Button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
