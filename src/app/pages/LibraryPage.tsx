import { useState, useMemo } from "react";
import { Bookmark, Play, Trash2, Search, Zap, Star, ShieldCheck, CheckCircle2 } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { AppletManifest } from "../types/applet";
import { AppletRegistry } from "../services/AppletRegistry";
import { toast } from "sonner";

interface LibraryPageProps {
    onSelectApplet: (applet: AppletManifest) => void;
    onExecuteApplet: (applet: AppletManifest) => void;
}

export default function LibraryPage({ onSelectApplet, onExecuteApplet }: LibraryPageProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const [tab, setTab] = useState<"installed" | "favorites" | "recent">("installed");

    const [libraryIds, setLibraryIds] = useState<string[]>(() => AppletRegistry.getLibraryAppletIds());
    const allApplets = useMemo(() => AppletRegistry.getAllApplets(), []);

    const libraryApplets = useMemo(() => {
        return allApplets.filter(a => libraryIds.includes(a.id) && (
            !searchQuery || a.name.toLowerCase().includes(searchQuery.toLowerCase()) || a.category.toLowerCase().includes(searchQuery.toLowerCase())
        ));
    }, [allApplets, libraryIds, searchQuery]);

    const handleRemoveFromLibrary = (id: string) => {
        AppletRegistry.toggleLibraryApplet(id);
        setLibraryIds(AppletRegistry.getLibraryAppletIds());
        toast.success("Applet removed from My Library");
    };

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-border pb-6">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">My Library</h1>
                    <p className="text-xs text-muted-foreground">Your saved, purchased, and installed applet services for 1-click execution.</p>
                </div>

                <div className="relative w-full md:w-72">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                        placeholder="Search library..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9 text-xs h-9 bg-card border-border"
                    />
                </div>
            </div>

            {/* Sub-tabs */}
            <div className="flex gap-2 border-b border-border">
                {[
                    { id: "installed", label: `Installed & Saved (${libraryApplets.length})` },
                    { id: "favorites", label: "Favorites" },
                    { id: "recent", label: "Recently Executed" },
                ].map((t) => (
                    <button
                        key={t.id}
                        onClick={() => setTab(t.id as any)}
                        className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors ${tab === t.id
                                ? "border-primary text-primary"
                                : "border-transparent text-muted-foreground hover:text-foreground"
                            }`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {/* Library Grid */}
            {libraryApplets.length === 0 ? (
                <div className="text-center py-16 bg-card border border-border rounded-2xl space-y-3">
                    <Bookmark className="w-12 h-12 text-muted-foreground mx-auto opacity-50" />
                    <h3 className="text-base font-semibold text-foreground">No Applets in Library</h3>
                    <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                        Browse the Marketplace and click the bookmark icon to add applets to your personal library.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {libraryApplets.map((applet) => (
                        <div
                            key={applet.id}
                            onClick={() => onSelectApplet(applet)}
                            className="bg-card hover:bg-card/80 border border-border rounded-xl p-5 space-y-4 transition-all duration-200 hover:border-primary/50 hover:shadow-md cursor-pointer flex flex-col justify-between"
                        >
                            <div className="space-y-3">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center font-bold text-lg">
                                            <Zap className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-base text-foreground">{applet.name}</h3>
                                            <p className="text-xs text-muted-foreground">by {applet.publisher}</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleRemoveFromLibrary(applet.id);
                                        }}
                                        className="text-muted-foreground hover:text-destructive transition-colors p-1"
                                        title="Remove from Library"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>

                                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{applet.description}</p>

                                <div className="flex items-center gap-2">
                                    <Badge variant="outline" className="text-[10px] bg-muted">{applet.category}</Badge>
                                    <Badge variant="outline" className="text-[10px] bg-primary/10 text-primary border-primary/20">{applet.version}</Badge>
                                </div>
                            </div>

                            <div className="pt-3 border-t border-border flex items-center justify-between">
                                <div className="text-xs font-mono font-bold text-primary">{applet.pricing.totalCost} WEI</div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onSelectApplet(applet);
                                        }}
                                        className="text-xs h-8 px-3"
                                    >
                                        Details
                                    </Button>
                                    <Button
                                        size="sm"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onExecuteApplet(applet);
                                        }}
                                        className="text-xs h-8 px-3 bg-primary hover:bg-primary/90 text-primary-foreground gap-1"
                                    >
                                        <Play className="w-3.5 h-3.5 fill-current" />
                                        Execute
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
