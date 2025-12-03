import { useState, useEffect } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile, useSaveCallerUserProfile } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, LogIn, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

interface AuthWrapperProps {
    children: React.ReactNode;
}

const PROFILE_LOAD_TIMEOUT = 10000; // 10 seconds timeout

export default function AuthWrapper({ children }: AuthWrapperProps) {
    const { login, loginStatus, identity, isInitializing } = useInternetIdentity();
    const { data: userProfile, isLoading: profileLoading, isFetched, error: profileError, refetch } = useGetCallerUserProfile();
    const saveProfileMutation = useSaveCallerUserProfile();
    const [userName, setUserName] = useState('');
    const [profileLoadTimeout, setProfileLoadTimeout] = useState(false);
    const [isRetrying, setIsRetrying] = useState(false);

    const isAuthenticated = !!identity && !identity.getPrincipal().isAnonymous();

    // Add timeout mechanism for profile loading
    useEffect(() => {
        if (isAuthenticated && profileLoading && !isFetched) {
            const timer = setTimeout(() => {
                console.warn('Profile loading timeout reached');
                setProfileLoadTimeout(true);
            }, PROFILE_LOAD_TIMEOUT);

            return () => clearTimeout(timer);
        } else {
            setProfileLoadTimeout(false);
        }
    }, [isAuthenticated, profileLoading, isFetched]);

    // Reset timeout when authentication state changes
    useEffect(() => {
        setProfileLoadTimeout(false);
        setIsRetrying(false);
    }, [isAuthenticated]);

    const handleLogin = async () => {
        try {
            await login();
        } catch (error: any) {
            console.error('Login error:', error);
            toast.error('登录失败，请重试');
        }
    };

    const handleSaveProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userName.trim()) {
            toast.error('请输入您的姓名');
            return;
        }

        try {
            await saveProfileMutation.mutateAsync({ name: userName.trim() });
            toast.success('欢迎来到 BJJ 学习路径！');
        } catch (error) {
            console.error('Profile save error:', error);
            toast.error('保存个人资料失败，请重试');
        }
    };

    const handleRetryProfileLoad = async () => {
        setIsRetrying(true);
        setProfileLoadTimeout(false);
        try {
            await refetch();
        } catch (error) {
            console.error('Profile refetch error:', error);
            toast.error('重试失败，请刷新页面');
        } finally {
            setIsRetrying(false);
        }
    };

    // Show animated loading state while initializing identity
    if (isInitializing) {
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
                        <p className="text-muted-foreground text-lg font-medium">正在初始化身份验证...</p>
                        <p className="text-sm text-muted-foreground/70">请稍候片刻</p>
                    </div>
                </div>
            </div>
        );
    }

    // Show animated loading state while loading profile after authentication
    // But show timeout error if it takes too long
    if (isAuthenticated && profileLoading && !profileLoadTimeout && !isRetrying) {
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
                        <p className="text-muted-foreground text-lg font-medium">正在加载用户资料...</p>
                        <p className="text-sm text-muted-foreground/70">马上就好</p>
                    </div>
                </div>
            </div>
        );
    }

    // Show error state if profile loading timed out or failed
    if (isAuthenticated && (profileLoadTimeout || (profileError && isFetched))) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5 p-4">
                <Card className="w-full max-w-md border-2 border-destructive/50 shadow-xl animate-in fade-in zoom-in duration-500">
                    <CardHeader className="text-center space-y-4">
                        <div className="text-destructive text-5xl">⚠️</div>
                        <div>
                            <CardTitle className="text-2xl font-bold mb-2">
                                {profileLoadTimeout ? '加载超时' : '加载失败'}
                            </CardTitle>
                            <CardDescription className="text-base">
                                {profileLoadTimeout 
                                    ? '用户资料加载时间过长，请重试或刷新页面'
                                    : '无法加载用户资料，请重试或刷新页面'
                                }
                            </CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <Button
                            onClick={handleRetryProfileLoad}
                            disabled={isRetrying}
                            className="w-full h-12 text-base gap-2"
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
                            onClick={() => window.location.reload()}
                            variant="outline"
                            className="w-full h-12 text-base"
                            size="lg"
                        >
                            刷新页面
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    // Show login screen if not authenticated
    if (!isAuthenticated) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5 p-4">
                <Card className="w-full max-w-md border-2 border-primary/20 shadow-xl animate-in fade-in zoom-in duration-700">
                    <CardHeader className="text-center space-y-4">
                        <div className="flex justify-center animate-in zoom-in duration-500 delay-100">
                            <img 
                                src="/assets/generated/bjj-icon.dim_64x64.png" 
                                alt="BJJ" 
                                className="h-20 w-20"
                            />
                        </div>
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200">
                            <CardTitle className="text-3xl font-bold mb-2">BJJ 学习路径</CardTitle>
                            <CardDescription className="text-base">
                                交互式技术探索器与 3D 动画演示
                            </CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-300">
                        <div className="space-y-3">
                            <p className="text-sm text-muted-foreground text-center">
                                通过交互式 3D 可视化探索巴西柔术技术，
                                构建您的个性化学习路径，并跟踪您的进度。
                            </p>
                        </div>
                        <Button
                            onClick={handleLogin}
                            disabled={loginStatus === 'logging-in'}
                            className="w-full gap-2 h-12 text-base"
                            size="lg"
                        >
                            {loginStatus === 'logging-in' ? (
                                <>
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                    正在连接...
                                </>
                            ) : (
                                <>
                                    <LogIn className="h-5 w-5" />
                                    登录开始使用
                                </>
                            )}
                        </Button>
                        <p className="text-xs text-center text-muted-foreground">
                            由 Internet Identity 提供安全身份验证
                        </p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    // Show profile setup if user is authenticated but has no profile
    // Only show this after profile query has completed (isFetched is true)
    const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null && !profileLoadTimeout;
    
    if (showProfileSetup) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5 p-4">
                <Card className="w-full max-w-md border-2 border-primary/20 shadow-xl animate-in fade-in zoom-in duration-700">
                    <CardHeader className="text-center space-y-4">
                        <div className="flex justify-center animate-in zoom-in duration-500 delay-100">
                            <img 
                                src="/assets/generated/bjj-icon.dim_64x64.png" 
                                alt="BJJ" 
                                className="h-20 w-20"
                            />
                        </div>
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200">
                            <CardTitle className="text-2xl font-bold mb-2">欢迎！</CardTitle>
                            <CardDescription className="text-base">
                                让我们设置您的个人资料以开始使用
                            </CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-300">
                        <form onSubmit={handleSaveProfile} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">您的姓名</Label>
                                <Input
                                    id="name"
                                    type="text"
                                    placeholder="输入您的姓名"
                                    value={userName}
                                    onChange={(e) => setUserName(e.target.value)}
                                    disabled={saveProfileMutation.isPending}
                                    className="h-12"
                                    autoFocus
                                />
                            </div>
                            <Button
                                type="submit"
                                disabled={saveProfileMutation.isPending || !userName.trim()}
                                className="w-full h-12 text-base"
                                size="lg"
                            >
                                {saveProfileMutation.isPending ? (
                                    <>
                                        <Loader2 className="h-5 w-5 animate-spin mr-2" />
                                        保存中...
                                    </>
                                ) : (
                                    '继续'
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        );
    }

    // User is authenticated and has a profile (or profile query completed successfully), show the app
    if (isAuthenticated && isFetched && !profileLoadTimeout) {
        return <>{children}</>;
    }

    // Fallback loading state (should rarely be reached)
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
