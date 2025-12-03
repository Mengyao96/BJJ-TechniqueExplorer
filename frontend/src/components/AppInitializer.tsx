import { useEffect, useState } from 'react';
import { useGetAllTechniques, usePreloadTechniques } from '@/hooks/useQueries';
import { Loader2, AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AppInitializerProps {
    children: React.ReactNode;
}

const TECHNIQUE_LOAD_TIMEOUT = 15000; // 15 seconds timeout

export default function AppInitializer({ children }: AppInitializerProps) {
    const { data: allTechniques = [], isLoading: techniquesLoading, error: techniquesError, refetch } = useGetAllTechniques();
    const preloadMutation = usePreloadTechniques();
    const [retryCount, setRetryCount] = useState(0);
    const [isRetrying, setIsRetrying] = useState(false);
    const [initializationComplete, setInitializationComplete] = useState(false);
    const [loadTimeout, setLoadTimeout] = useState(false);
    const [preloadAttempted, setPreloadAttempted] = useState(false);

    // Add timeout mechanism for technique loading
    useEffect(() => {
        if ((techniquesLoading || preloadMutation.isPending) && !initializationComplete) {
            const timer = setTimeout(() => {
                console.warn('Technique loading timeout reached');
                setLoadTimeout(true);
            }, TECHNIQUE_LOAD_TIMEOUT);

            return () => clearTimeout(timer);
        } else {
            setLoadTimeout(false);
        }
    }, [techniquesLoading, preloadMutation.isPending, initializationComplete]);

    useEffect(() => {
        // Only attempt preload once we have confirmed the techniques list is empty
        // and we're not already loading or preloading
        if (!techniquesLoading && 
            !preloadMutation.isPending && 
            !initializationComplete &&
            !preloadAttempted &&
            allTechniques.length === 0 &&
            !techniquesError &&
            !preloadMutation.isError &&
            !loadTimeout) {
            
            console.log('Initializing technique library with preload...');
            setPreloadAttempted(true);
            preloadMutation.mutate(undefined, {
                onSuccess: () => {
                    console.log('Preload successful, refetching techniques...');
                    refetch().then(() => {
                        setInitializationComplete(true);
                    });
                },
                onError: (error) => {
                    console.error('Preload failed:', error);
                    setPreloadAttempted(false); // Allow retry
                }
            });
        } else if (!techniquesLoading && allTechniques.length > 0 && !initializationComplete) {
            // Techniques already exist, mark as complete
            console.log('Techniques already loaded, initialization complete');
            setInitializationComplete(true);
        }
    }, [techniquesLoading, allTechniques.length, preloadMutation.isPending, initializationComplete, techniquesError, preloadMutation.isError, loadTimeout, preloadAttempted]);

    const handleRetry = async () => {
        setIsRetrying(true);
        setRetryCount(prev => prev + 1);
        setInitializationComplete(false);
        setLoadTimeout(false);
        setPreloadAttempted(false);
        
        try {
            console.log(`Retry attempt ${retryCount + 1}...`);
            
            // First, try to refetch techniques
            const result = await refetch();
            
            // If still empty after refetch, trigger preload
            if (result.data && result.data.length === 0) {
                console.log('Techniques still empty, triggering preload...');
                setPreloadAttempted(true);
                await preloadMutation.mutateAsync();
                // Refetch again after preload
                const finalResult = await refetch();
                if (finalResult.data && finalResult.data.length > 0) {
                    setInitializationComplete(true);
                }
            } else if (result.data && result.data.length > 0) {
                setInitializationComplete(true);
            }
        } catch (error) {
            console.error('Retry failed:', error);
            setPreloadAttempted(false);
        } finally {
            setIsRetrying(false);
        }
    };

    const handleForceReload = () => {
        console.log('Force reloading page...');
        window.location.reload();
    };

    // Show animated loading state while loading or preloading techniques
    const isLoading = (techniquesLoading || preloadMutation.isPending || isRetrying) && !loadTimeout && !initializationComplete;
    
    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5">
                <div className="flex flex-col items-center gap-4 animate-in fade-in zoom-in duration-500">
                    <div className="relative">
                        <Loader2 className="h-16 w-16 animate-spin text-primary" />
                        <div className="absolute inset-0 h-16 w-16 animate-ping opacity-20">
                            <Loader2 className="h-16 w-16 text-primary" />
                        </div>
                    </div>
                    <div className="text-center space-y-2">
                        <p className="text-muted-foreground text-lg font-medium">
                            {isRetrying ? '正在重试加载...' : '正在加载技术库...'}
                        </p>
                        <p className="text-sm text-muted-foreground/70">
                            {allTechniques.length === 0 ? '首次启动需要初始化数据' : '请稍候片刻'}
                        </p>
                        {retryCount > 0 && (
                            <p className="text-xs text-muted-foreground/60">
                                重试次数: {retryCount}
                            </p>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // Show error state with retry option if preload failed, techniques error, or timeout
    if ((preloadMutation.isError || techniquesError || loadTimeout) && allTechniques.length === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5 p-4">
                <div className="text-center space-y-6 max-w-md animate-in fade-in zoom-in duration-500">
                    <div className="relative inline-block">
                        <AlertTriangle className="h-20 w-20 text-destructive animate-pulse" />
                        <div className="absolute inset-0 h-20 w-20 animate-ping opacity-20">
                            <AlertTriangle className="h-20 w-20 text-destructive" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <h2 className="text-2xl font-bold">
                            {loadTimeout ? '加载超时' : '加载失败'}
                        </h2>
                        <p className="text-muted-foreground">
                            {loadTimeout 
                                ? '技术库加载时间过长，请重试或刷新页面'
                                : '无法加载技术库，请重试或刷新页面'
                            }
                        </p>
                        {retryCount > 0 && (
                            <p className="text-sm text-muted-foreground/70">
                                已尝试 {retryCount} 次
                            </p>
                        )}
                    </div>
                    <div className="flex flex-col gap-3">
                        <Button
                            onClick={handleRetry}
                            disabled={isRetrying}
                            className="gap-2 h-12"
                            size="lg"
                        >
                            {isRetrying ? (
                                <>
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                    重试中...
                                </>
                            ) : (
                                <>
                                    <RefreshCw className="h-5 w-5" />
                                    重试加载
                                </>
                            )}
                        </Button>
                        <Button
                            onClick={handleForceReload}
                            variant="outline"
                            className="gap-2 h-12"
                            size="lg"
                        >
                            刷新页面
                        </Button>
                    </div>
                </div>
            </div>
        );
    }

    // Techniques loaded successfully, render the app
    if (initializationComplete && allTechniques.length > 0) {
        return <>{children}</>;
    }

    // Fallback: show loading if we're in an unexpected state
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5">
            <div className="flex flex-col items-center gap-4 animate-in fade-in zoom-in duration-500">
                <div className="relative">
                    <Loader2 className="h-16 w-16 animate-spin text-primary" />
                </div>
                <p className="text-muted-foreground text-lg font-medium">正在初始化...</p>
            </div>
        </div>
    );
}
