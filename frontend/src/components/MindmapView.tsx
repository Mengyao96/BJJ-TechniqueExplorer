import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useGetAllNotes } from '@/hooks/useQueries';
import { StickyNote, Box, User, Users } from 'lucide-react';
import Technique3DViewer from './Technique3DViewer';
import type { Technique, Difficulty, Note } from '../backend';

interface MindmapViewProps {
    explorationPath: Technique[];
    allTechniques: Technique[];
}

const DIFFICULTY_CONFIG: Record<Difficulty, { label: string; color: string; icon: string }> = {
    beginner: { label: '初级', color: 'bg-green-500/15 text-green-700 dark:text-green-300 border-green-500/30', icon: '/assets/generated/beginner-badge-transparent.dim_48x48.png' },
    intermediate: { label: '中级', color: 'bg-yellow-500/15 text-yellow-700 dark:text-yellow-300 border-yellow-500/30', icon: '/assets/generated/intermediate-badge-transparent.dim_48x48.png' },
    advanced: { label: '高级', color: 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30', icon: '/assets/generated/advanced-badge-transparent.dim_48x48.png' },
};

const FLOW_LABELS: Record<string, string> = {
    explosive: '爆发式',
    controlled: '控制式',
    static: '静态',
    pressure: '压力式',
    control: '控制',
};

export default function MindmapView({ explorationPath, allTechniques }: MindmapViewProps) {
    const { data: allNotes = [] } = useGetAllNotes();
    const notesMap = new Map<string, Note>(allNotes);

    return (
        <Card className="border-2 border-primary/20 shadow-lg">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <img src="/assets/generated/mindmap-bg.dim_800x600.png" alt="" className="h-6 w-6" />
                    3D 思维导图 / 动作流程视图
                </CardTitle>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-[600px] w-full">
                    <div className="relative p-8">
                        {/* Background pattern */}
                        <div className="absolute inset-0 opacity-5 pointer-events-none">
                            <div className="grid grid-cols-8 gap-4 h-full">
                                {Array.from({ length: 64 }).map((_, i) => (
                                    <div key={i} className="border border-primary rounded" />
                                ))}
                            </div>
                        </div>

                        {/* Technique nodes */}
                        <div className="relative space-y-8">
                            {explorationPath.map((technique, index) => {
                                const difficultyConfig = DIFFICULTY_CONFIG[technique.difficulty];
                                const note = notesMap.get(technique.id);
                                const nextTechniques = allTechniques.filter(t =>
                                    technique.nextPositions.includes(t.id)
                                );
                                const isLast = index === explorationPath.length - 1;

                                return (
                                    <div key={`${technique.id}-${index}`} className="relative">
                                        {/* Main technique node */}
                                        <div className={`flex items-start gap-4 ${isLast ? 'scale-105' : ''}`}>
                                            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-lg font-bold shadow-lg">
                                                {index + 1}
                                            </div>
                                            
                                            <Card className={`flex-1 ${isLast ? 'border-2 border-primary shadow-xl' : 'border-primary/30'}`}>
                                                <CardHeader className="pb-3">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <Badge className={`text-xs border ${difficultyConfig.color}`}>
                                                            {difficultyConfig.label}
                                                        </Badge>
                                                        <img 
                                                            src={difficultyConfig.icon} 
                                                            alt={difficultyConfig.label}
                                                            className="h-5 w-5 drop-shadow-md"
                                                        />
                                                    </div>
                                                    <CardTitle className="text-lg">{technique.name}</CardTitle>
                                                </CardHeader>
                                                <CardContent className="space-y-4">
                                                    <p className="text-sm text-muted-foreground">{technique.description}</p>
                                                    
                                                    {/* 3D Visualization */}
                                                    <div>
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <Box className="h-4 w-4 text-primary" />
                                                            <span className="text-xs font-semibold">3D 动画</span>
                                                        </div>
                                                        <Technique3DViewer technique={technique} autoPlay={isLast} />
                                                    </div>

                                                    {/* Motion details */}
                                                    <div className="flex items-center gap-3 text-xs bg-muted/50 p-2 rounded">
                                                        <span className="font-semibold">方向:</span>
                                                        <span className="capitalize">{technique.motionDetails.direction}</span>
                                                        <span>•</span>
                                                        <span className="font-semibold">节奏:</span>
                                                        <span className="capitalize">{FLOW_LABELS[technique.motionDetails.flow.toLowerCase()] || technique.motionDetails.flow}</span>
                                                    </div>

                                                    {/* Key points count */}
                                                    {technique.keyPoints.length > 0 && (
                                                        <div className="text-xs text-muted-foreground">
                                                            <span className="font-semibold">{technique.keyPoints.length}</span> 个分步关键点
                                                        </div>
                                                    )}

                                                    {/* Derived techniques count */}
                                                    {technique.derivedTechniques.length > 0 && (
                                                        <div className="text-xs text-muted-foreground">
                                                            <span className="font-semibold">{technique.derivedTechniques.length}</span> 个衍生技术/反击
                                                        </div>
                                                    )}

                                                    {/* Dual-perspective notes */}
                                                    {note && (note.me || note.opponent) && (
                                                        <div className="border border-yellow-200 dark:border-yellow-800 rounded-lg overflow-hidden">
                                                            <div className="flex items-center gap-2 px-3 py-2 bg-yellow-50 dark:bg-yellow-950/20 border-b border-yellow-200 dark:border-yellow-800">
                                                                <StickyNote className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                                                                <span className="text-xs font-semibold text-yellow-700 dark:text-yellow-300">个人笔记：</span>
                                                            </div>
                                                            <Tabs defaultValue="me" className="w-full">
                                                                <TabsList className="w-full grid grid-cols-2 rounded-none bg-yellow-50/50 dark:bg-yellow-950/10">
                                                                    <TabsTrigger value="me" className="gap-1.5 text-xs">
                                                                        <User className="h-3 w-3" />
                                                                        我方
                                                                    </TabsTrigger>
                                                                    <TabsTrigger value="opponent" className="gap-1.5 text-xs">
                                                                        <Users className="h-3 w-3" />
                                                                        对手
                                                                    </TabsTrigger>
                                                                </TabsList>
                                                                <TabsContent value="me" className="p-3 m-0">
                                                                    <p className="text-xs text-yellow-800 dark:text-yellow-200 italic whitespace-pre-wrap">
                                                                        {note.me || '暂无我方视角笔记。'}
                                                                    </p>
                                                                </TabsContent>
                                                                <TabsContent value="opponent" className="p-3 m-0">
                                                                    <p className="text-xs text-orange-800 dark:text-orange-200 italic whitespace-pre-wrap">
                                                                        {note.opponent || '暂无对手视角笔记。'}
                                                                    </p>
                                                                </TabsContent>
                                                            </Tabs>
                                                        </div>
                                                    )}
                                                </CardContent>
                                            </Card>
                                        </div>

                                        {/* Connection to next techniques with animated lines */}
                                        {isLast && nextTechniques.length > 0 && (
                                            <div className="ml-16 mt-4 space-y-2">
                                                <div className="flex items-center gap-2 mb-3">
                                                    <img 
                                                        src="/assets/generated/mindmap-connector-transparent.dim_100x20.png" 
                                                        alt="Connector"
                                                        className="h-4 w-auto opacity-50 animate-pulse"
                                                    />
                                                    <span className="text-xs font-semibold text-muted-foreground">可用的下一步动作：</span>
                                                </div>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pl-4 border-l-2 border-dashed border-primary/30 animate-in fade-in slide-in-from-left duration-500">
                                                    {nextTechniques.map((nextTech) => {
                                                        const nextDifficultyConfig = DIFFICULTY_CONFIG[nextTech.difficulty];
                                                        return (
                                                            <div key={nextTech.id} className="flex items-center gap-2 p-2 bg-muted/30 rounded border border-primary/20 hover:border-primary/50 transition-colors">
                                                                <img 
                                                                    src={nextDifficultyConfig.icon} 
                                                                    alt={nextDifficultyConfig.label}
                                                                    className="h-4 w-4 drop-shadow-sm flex-shrink-0"
                                                                />
                                                                <span className="text-xs font-medium truncate">{nextTech.name}</span>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        )}

                                        {/* Animated connector line to next node */}
                                        {index < explorationPath.length - 1 && (
                                            <div className="ml-6 my-2 flex items-center">
                                                <div className="w-0.5 h-8 bg-gradient-to-b from-primary to-primary/30 animate-pulse" />
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
    );
}
