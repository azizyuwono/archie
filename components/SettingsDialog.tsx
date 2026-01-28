"use client";

import { useState, useEffect, useCallback } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Settings2,
    Key,
    CheckCircle2,
    XCircle,
    Loader2,
    Eye,
    EyeOff,
    Zap,
    ExternalLink,
    Download,
    Upload,
    HardDrive,
} from "lucide-react";
import {
    getStoredAPIKeyAsync,
    storeAPIKey,
    validateAPIKey,
    type AIModel,
} from "@/lib/ai-service";
import { toast } from "@/components/ui/sonner";
import { downloadBackup, importBackup, getStorageStats } from "@/lib/storage/backup";

interface APIKeyInputProps {
    model: AIModel;
    onKeyChange: (hasKey: boolean) => void;
}

function APIKeyInput({ model, onKeyChange }: APIKeyInputProps) {
    const [apiKey, setApiKey] = useState("");
    const [showKey, setShowKey] = useState(false);
    const [isValidating, setIsValidating] = useState(false);
    const [isValid, setIsValid] = useState<boolean | null>(null);

    // Hydrate key on mount/model change
    useEffect(() => {
        let active = true;
        getStoredAPIKeyAsync(model).then(key => {
            if (active) {
                setApiKey(key);
                setIsValid(key ? true : null);
                onKeyChange(!!key);
            }
        });
        return () => { active = false; };
    }, [model, onKeyChange]);

    const handleValidate = async () => {
        if (!apiKey.trim()) {
            await storeAPIKey(model, "");
            setIsValid(null);
            onKeyChange(false);
            toast.success("API key removed");
            return;
        }

        setIsValidating(true);
        const valid = await validateAPIKey(model, apiKey.trim());
        setIsValidating(false);

        if (valid) {
            try {
                await storeAPIKey(model, apiKey.trim());
                setIsValid(true);
                onKeyChange(true);
                toast.success("Connected! You're all set. Key encrypted.");
            } catch (error: unknown) {
                const err = error as Error;
                toast.error(err.message || "Failed to save key");
            }
        } else {
            setIsValid(false);
            onKeyChange(false);
            toast.error("Invalid key. Double-check and try again");
        }
    };

    return (
        <div className="space-y-4">
            <div className="space-y-2.5">
                <Label htmlFor="api-key" className="flex items-center gap-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    <Key className="h-4 w-4 text-violet-500 dark:text-violet-400" />
                    Gemini API Key
                    {isValid === true && (
                        <span className="flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-0.5 rounded-full ml-auto">
                            <CheckCircle2 className="h-3 w-3" />
                            Connected
                        </span>
                    )}
                    {isValid === false && (
                        <span className="flex items-center gap-1 text-xs text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-900/30 px-2 py-0.5 rounded-full ml-auto">
                            <XCircle className="h-3 w-3" />
                            Invalid
                        </span>
                    )}
                </Label>
                <div className="relative">
                    <Input
                        id="api-key"
                        type={showKey ? "text" : "password"}
                        placeholder="Paste your API key here"
                        value={apiKey}
                        onChange={(e) => {
                            setApiKey(e.target.value);
                            setIsValid(null);
                        }}
                        className="pr-10 h-10 bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 focus:border-violet-400 focus:ring-violet-400/20 dark:focus:ring-violet-400/30 rounded-lg"
                    />
                    <button
                        type="button"
                        onClick={() => setShowKey(!showKey)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
                    >
                        {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                </div>
            </div>

            <Button
                onClick={handleValidate}
                disabled={isValidating || !apiKey.trim()}
                className="w-full rounded-lg bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 h-10"
            >
                {isValidating ? (
                    <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Validating...
                    </>
                ) : (
                    <>
                        <Zap className="h-4 w-4 mr-2" />
                        Connect
                    </>
                )}
            </Button>

            <p className="text-xs text-zinc-400 text-center">
                Stored locally in your browser. Never sent to our servers.
            </p>
        </div>
    );
}

interface SettingsDialogProps {
    onKeysChange?: (hasGemini: boolean) => void;
    selectedModel: AIModel;
}

export function SettingsDialog({ onKeysChange, selectedModel }: SettingsDialogProps) {
    const [open, setOpen] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [hasGemini, setHasGemini] = useState(false);
    const [storageUsage, setStorageUsage] = useState(0);

    // Hydration check
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setMounted(true);
    }, []);

    // Sync state
    useEffect(() => {
        getStoredAPIKeyAsync(selectedModel).then(key => {
            const hasKey = !!key;
            setHasGemini(hasKey);
            onKeysChange?.(hasKey);
        });

        // Get storage usage
        const stats = getStorageStats();
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setStorageUsage(Math.round(stats.quotaPercentage));
    }, [onKeysChange, selectedModel, open]);

    const handleGeminiChange = useCallback((hasKey: boolean) => {
        setHasGemini(hasKey);
        onKeysChange?.(hasKey);
    }, [onKeysChange]);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button
                    variant="outline"
                    size="sm"
                    className="rounded-lg border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 gap-2 h-9 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100"
                >
                    <Settings2 className="h-4 w-4" />
                    <span className="hidden sm:inline">Settings</span>
                    {mounted && hasGemini && (
                        <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    )}
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[420px] bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 p-0 overflow-hidden">
                <DialogHeader className="p-6 pb-0">
                    <DialogTitle className="flex items-center gap-2.5 text-lg font-semibold dark:text-white">
                        <div className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg">
                            <Settings2 className="h-4 w-4 text-zinc-600 dark:text-zinc-400" />
                        </div>
                        Settings
                    </DialogTitle>
                    <DialogDescription className="text-zinc-500 dark:text-zinc-400 text-sm">
                        Connect your API key to start generating
                    </DialogDescription>
                </DialogHeader>

                <div className="p-6 pt-4">
                    <APIKeyInput
                        model={selectedModel}
                        onKeyChange={handleGeminiChange}
                    />
                </div>

                <div className="px-6 pb-6 space-y-4">
                    {/* Storage Usage Indicator */}
                    <div className="p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg space-y-2">
                        <div className="flex items-center justify-between text-xs">
                            <span className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
                                <HardDrive className="h-3.5 w-3.5" />
                                Local Storage
                            </span>
                            <span className={`font-medium ${storageUsage > 80 ? 'text-amber-600' : 'text-zinc-600 dark:text-zinc-300'}`}>
                                {storageUsage}% used
                            </span>
                        </div>
                        <div className="h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
                            <div
                                className={`h-full rounded-full transition-all duration-300 ${storageUsage > 80
                                    ? 'bg-amber-500'
                                    : 'bg-gradient-to-r from-violet-500 to-fuchsia-500'
                                    }`}
                                style={{ width: `${Math.min(storageUsage, 100)}%` }}
                            />
                        </div>
                    </div>

                    {/* Export Backup Button */}
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            try {
                                downloadBackup();
                                toast.success("Backup downloaded!");
                            } catch {
                                toast.error("Failed to create backup");
                            }
                        }}
                        className="w-full gap-2 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    >
                        <Download className="h-4 w-4" />
                        Export Backup
                    </Button>

                    {/* Import Backup Button */}
                    <div className="relative">
                        <input
                            type="file"
                            accept=".json"
                            className="sr-only"
                            id="backup-import"
                            onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;

                                try {
                                    await importBackup(file);
                                    toast.success("Backup restored! Refresh to see history.");
                                    // Update storage usage
                                    const stats = getStorageStats();
                                    setStorageUsage(Math.round(stats.quotaPercentage));
                                } catch (error: unknown) {
                                    const err = error as Error;
                                    toast.error(err.message || "Failed to import backup");
                                }

                                // Reset input
                                e.target.value = '';
                            }}
                        />
                        <Button
                            variant="outline"
                            size="sm"
                            asChild
                            className="w-full gap-2 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                        >
                            <label htmlFor="backup-import">
                                <Upload className="h-4 w-4" />
                                Import Backup
                            </label>
                        </Button>
                    </div>

                    {/* API Key Link */}
                    <a
                        href="https://aistudio.google.com/apikey"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 text-sm text-violet-600 dark:text-violet-400 hover:text-violet-700 dark:hover:text-violet-300 transition-colors"
                    >
                        Get your free API key
                        <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                </div>
            </DialogContent>
        </Dialog>
    );
}
