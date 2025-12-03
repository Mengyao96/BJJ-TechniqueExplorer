import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, RotateCcw, Map, Loader2, AlertCircle } from 'lucide-react';
import { useGetAllTechniques } from '@/hooks/useQueries';
import TechniqueExplorer from './TechniqueExplorer';
import ProgressionFlow from './ProgressionFlow';
import MindmapView from './MindmapView';
import type { Technique, Difficulty } from '../backend';

const STARTING_POSITIONS = [
    { id: 'standing', name: '站立姿势', image: '/assets/generated/standing-position.dim_200x150.png' },
    { id: 'closed_guard', name: '闭合护卫', image: '/assets/generated/closed-guard.dim_200x150.png' },
    { id: 'mount', name: '骑乘位', image: '/assets/generated/mount-position.dim_200x150.png' },
    { id: 'side_control', name: '侧控', image: '/assets/generated/side-control.dim_200x150.png' },
    { id: 'back_control', name: '背部控制', image: '/assets/generated/back-control.dim_200x150.png' },
];

const DIFFICULTY_CONFIG: Record<Difficulty, { label: string; color: string; icon: string }> = {
    beginner: { label: '初级', color: 'bg-green-500/15 text-green-700 dark:text-green-300 border-green-500/30', icon: '/assets/generated/beginner-badge-transparent.dim_48x48.png' },
    intermediate: { label: '中级', color: 'bg-yellow-500/15 text-yellow-700 dark:text-yellow-300 border-yellow-500/30', icon: '/assets/generated/intermediate-badge-transparent.dim_48x48.png' },
    advanced: { label: '高级', color: 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30', icon: '/assets/generated/advanced-badge-transparent.dim_48x48.png' },
};

export default function ExplorationView() {
    const { data: allTechniques = [], isLoading, error } = useGetAllTechniques();
    const [explorationPath, setExplorationPath] = useState<Technique[]>([]);
    const [currentTechnique, setCurrentTechnique] = useState<Technique | null>(null);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const [showMindmap, setShowMindmap] = useState(false);

    const handleStartPosition = (positionId: string) => {
        const technique = allTechniques.find(t => t.id === positionId);
        if (technique) {
            setIsTransitioning(true);
            setTimeout(() => {
                setCurrentTechnique(technique);
                setExplorationPath([technique]);
                setIsTransitioning(false);
            }, 300);
        }
    };

    const handleSelectNext = (technique: Technique) => {
        setIsTransitioning(true);
        setTimeout(() => {
            setCurrentTechnique(technique);
            setExplorationPath([...explorationPath, technique]);
            setIsTransitioning(false);
        }, 300);
    };

    const handleReset = () => {
        setIsTransitioning(true);
        setTimeout(() => {
            setCurrentTechnique(null);
            setExplorationPath([]);
            setShowMindmap(false);
            setIsTransitioning(false);
        }, 300);
    };

    const handleBacktrack = (index: number) => {
        setIsTransitioning(true);
        setTimeout(() => {
            const newPath = explorationPath.slice(0, index + 1);
            setExplorationPath(newPath);
            setCurrentTechnique(newPath[newPath.length - 1]);
            setIsTransitioning(false);
        }, 300);
    };

    // Show loading state while techniques are being fetched
    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="flex flex-col items-center gap-4 animate-in fade-in zoom-in duration-500">
                    <div className="relative">
                        <Loader2 className="h-12 w-12 animate-spin text-primary" />
                        <div className="absolute inset-0 h-12 w-12 animate-ping opacity-20">
                            <Loader2 className="h-12 w-12 text-primary" />
                        </div>
                    </div>
                    <p className="text-muted-foreground text-lg font-medium">正在加载技术...</p>
                </div>
            </div>
        );
    }

    // Show error state if loading failed
    if (error) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center space-y-4 max-w-md animate-in fade-in zoom-in duration-500">
                    <AlertCircle className="h-16 w-16 text-destructive mx-auto" />
                    <div>
                        <h3 className="text-xl font-bold mb-2">加载失败</h3>
                        <p className="text-muted-foreground">
                            无法加载技术数据，请刷新页面重试
                        </p>
                    </div>
                    <Button onClick={() => window.location.reload()}>
                        刷新页面
                    </Button>
                </div>
            </div>
        );
    }

    // Show empty state if no techniques are available
    if (allTechniques.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center space-y-4 max-w-md animate-in fade-in zoom-in duration-500">
                    <AlertCircle className="h-16 w-16 text-muted-foreground mx-auto" />
                    <div>
                        <h3 className="text-xl font-bold mb-2">暂无技术数据</h3>
                        <p className="text-muted-foreground">
                            技术库为空，请稍后再试或联系管理员
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    if (!currentTechnique) {
        return (
            <div className="space-y-6 animate-in fade-in duration-500">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold mb-2">开始您的探索</h2>
                    <p className="text-muted-foreground">
                        选择一个起始位置，开始探索巴西柔术技术和过渡
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {STARTING_POSITIONS.map((position, idx) => {
                        const technique = allTechniques.find(t => t.id === position.id);
                        if (!technique) return null;

                        const difficultyConfig = DIFFICULTY_CONFIG[technique.difficulty];

                        return (
                            <Card
                                key={position.id}
                                className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:scale-105 hover:border-primary/50 animate-in fade-in slide-in-from-bottom-4"
                                style={{ animationDelay: `${idx * 100}ms` }}
                                onClick={() => handleStartPosition(position.id)}
                            >
                                <CardHeader className="pb-3">
                                    <div className="aspect-[4/3] rounded-md overflow-hidden mb-3 bg-muted relative group">
                                        <img
                                            src={position.image}
                                            alt={position.name}
                                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                                        />
                                        <div className="absolute top-2 right-2">
                                            <img 
                                                src={difficultyConfig.icon} 
                                                alt={difficultyConfig.label}
                                                className="h-8 w-8 drop-shadow-lg"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <Badge className={`text-xs border ${difficultyConfig.color}`}>
                                            {difficultyConfig.label}
                                        </Badge>
                                    </div>
                                    <CardTitle className="text-lg">{position.name}</CardTitle>
                                    <CardDescription className="line-clamp-2">
                                        {technique.description}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <Button className="w-full gap-2 group">
                                        从这里开始
                                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                                    </Button>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            </div>
        );
    }

    return (
        <div className={`space-y-6 transition-opacity duration-300 ${isTransitioning ? 'opacity-50' : 'opacity-100'}`}>
            <div className="flex items-center justify-between animate-in fade-in slide-in-from-top-4 duration-500">
                <div>
                    <h2 className="text-2xl font-bold mb-1">技术探索</h2>
                    <p className="text-muted-foreground">
                        浏览技术并建立您的理解
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button 
                        variant={showMindmap ? "default" : "outline"} 
                        onClick={() => setShowMindmap(!showMindmap)} 
                        className="gap-2"
                    >
                        <Map className="h-4 w-4" />
                        {showMindmap ? '详细视图' : '思维导图'}
                    </Button>
                    <Button variant="outline" onClick={handleReset} className="gap-2 group">
                        <RotateCcw className="h-4 w-4 transition-transform group-hover:rotate-180 duration-300" />
                        重新开始
                    </Button>
                </div>
            </div>

            {explorationPath.length > 0 && (
                <div className="animate-in fade-in slide-in-from-top-2 duration-500">
                    <ProgressionFlow
                        path={explorationPath}
                        onBacktrack={handleBacktrack}
                    />
                </div>
            )}

            {showMindmap ? (
                <div className="animate-in fade-in duration-500">
                    <MindmapView
                        explorationPath={explorationPath}
                        allTechniques={allTechniques}
                    />
                </div>
            ) : (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <TechniqueExplorer
                        currentTechnique={currentTechnique}
                        allTechniques={allTechniques}
                        onSelectNext={handleSelectNext}
                    />
                </div>
            )}
        </div>
    );
}
