import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Upload, X, Loader2 } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Textarea } from "@/app/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/app/components/ui/select";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/app/components/ui/dialog";
import { appletService } from "@/services/applets";
import { toast } from "sonner";

interface PublishAppletModalProps {
    onSuccess: () => void;
}

export default function PublishAppletModal({ onSuccess }: PublishAppletModalProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm();

    // Register the custom Select component
    useEffect(() => {
        register("category", { required: "Category is required" });
    }, [register]);

    const onInvalid = (errors: any) => {
        console.error("Validation Errors:", errors);
        toast.error("Form Validation Failed", { description: "Please check all fields: " + Object.keys(errors).join(", ") });
    };

    const onSubmit = async (data: any) => {
        // ... existing onSubmit logic ...
        try {
            setIsSubmitting(true);
            const formData = new FormData();
            formData.append("name", data.name);
            formData.append("provider", data.provider);
            formData.append("category", data.category);
            formData.append("description", data.description);
            formData.append("gasCost", data.gasCost);
            formData.append("icon", data.category === "AI" ? "brain" :
                data.category === "DeFi" ? "sparkles" :
                    data.category === "Storage" ? "database" :
                        data.category === "Audit" ? "shield" :
                            "box");

            if (data.wasmFile && data.wasmFile[0]) {
                formData.append("wasmFile", data.wasmFile[0]);
            } else {
                toast.error("Please upload a WASM file");
                setIsSubmitting(false);
                return;
            }

            await appletService.upload(formData);

            toast.success("Applet Published Successfully!");
            setIsOpen(false);
            reset();
            onSuccess();
        } catch (error: any) {
            console.error(error);
            toast.error(error.message || "Failed to publish applet");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
                    <Upload className="w-4 h-4" />
                    Publish Applet
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] bg-card border-border">
                <DialogHeader>
                    <DialogTitle>Publish New Applet</DialogTitle>
                    <DialogDescription>
                        Deploy your WASM service to the WeilChain marketplace.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-4 pt-4">
                    <div className="grid gap-2">
                        <Label htmlFor="name">Applet Name</Label>
                        <Input id="name" {...register("name", { required: "Name is required" })} placeholder="e.g. AI Model Trainer" />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="provider">Provider Name</Label>
                        <Input id="provider" {...register("provider", { required: "Provider is required" })} placeholder="e.g. Neural Corp" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label>Category</Label>
                            <Select onValueChange={(val) => setValue("category", val, { shouldValidate: true })} required>
                                <SelectTrigger className={errors.category ? "border-destructive" : ""}>
                                    <SelectValue placeholder="Select" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="AI">AI</SelectItem>
                                    <SelectItem value="DeFi">DeFi</SelectItem>
                                    <SelectItem value="Storage">Storage</SelectItem>
                                    <SelectItem value="Oracle">Oracle</SelectItem>
                                    <SelectItem value="Audit">Audit</SelectItem>
                                    <SelectItem value="Compute">Compute</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="gasCost">Gas Cost (WEI)</Label>
                            <Input type="number" id="gasCost" {...register("gasCost", { required: "Gas Cost is required", min: 1 })} placeholder="100" />
                        </div>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea id="description" {...register("description", { required: "Description is required" })} placeholder="What does your applet do?" />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="wasmFile">WASM Binary (.wasm)</Label>
                        <Input
                            id="wasmFile"
                            type="file"
                            accept=".wasm"
                            {...register("wasmFile", { required: "WASM File is required" })}
                            className="cursor-pointer"
                        />
                    </div>

                    <div className="flex justify-end pt-4">
                        <Button type="submit" disabled={isSubmitting} className="w-full">
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Publishing...
                                </>
                            ) : (
                                "Publish to Marketplace"
                            )}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
