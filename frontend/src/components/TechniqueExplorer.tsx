import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowRight, Plus, MoveRight, Zap, Target, BookOpen, Shield, Swords, Sparkles, StickyNote, Save, Box, User, Users } from 'lucide-react';
import { useInsertTechniqueAtPosition, useGetLearningPath, useGetNote, useSaveNote } from '@/hooks/useQueries';
import { toast } from 'sonner';
import Technique3DViewer from './Technique3DViewer';
import type { Technique, Category, Difficulty, DerivedType } from '../backend';

interface TechniqueExplorerProps {
    currentTechnique: Technique;
    allTechniques: Technique[];
    onSelectNext: (technique: Technique) => void;
}

const CATEGORY_LABELS: Record<Category, string> = {
    standing: '站立',
    guard: '护卫',
    mount: '骑乘',
    sideControl: '侧控',
    backControl: '背控',
    submission: '降服',
    transition: '过渡',
    other: '其他',
};

const CATEGORY_COLORS: Record<Category, string> = {
    standing: 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30',
    guard: 'bg-green-500/10 text-green-700 dark:text-green-300 border-green-500/30',
    mount: 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/30',
    sideControl: 'bg-orange-500/10 text-orange-700 dark:text-orange-300 border-orange-500/30',
    backControl: 'bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/30',
    submission: 'bg-pink-500/10 text-pink-700 dark:text-pink-300 border-pink-500/30',
    transition: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-500/30',
    other: 'bg-gray-500/10 text-gray-700 dark:text-gray-300 border-gray-500/30',
};

const DIFFICULTY_CONFIG: Record<Difficulty, { label: string; color: string; icon: string }> = {
    beginner: { label: '初级', color: 'bg-green-500/15 text-green-700 dark:text-green-300 border-green-500/30', icon: '/assets/generated/beginner-badge-transparent.dim_48x48.png' },
    intermediate: { label: '中级', color: 'bg-yellow-500/15 text-yellow-700 dark:text-yellow-300 border-yellow-500/30', icon: '/assets/generated/intermediate-badge-transparent.dim_48x48.png' },
    advanced: { label: '高级', color: 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30', icon: '/assets/generated/advanced-badge-transparent.dim_48x48.png' },
};

const DERIVED_TYPE_CONFIG: Record<DerivedType, { label: string; icon: any; color: string }> = {
    defense: { label: '防御', icon: Shield, color: 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30' },
    counter: { label: '反击', icon: Swords, color: 'bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/30' },
    variation: { label: '变化', icon: Sparkles, color: 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/30' },
    advanced: { label: '进阶', icon: Target, color: 'bg-orange-500/10 text-orange-700 dark:text-orange-300 border-orange-500/30' },
};

const DIRECTION_ARROWS: Record<string, string> = {
    forward: '/assets/generated/forward-arrow-transparent.dim_48x24.png',
    lateral: '/assets/generated/lateral-arrow-transparent.dim_48x24.png',
    downward: '/assets/generated/downward-arrow-transparent.dim_24x48.png',
};

const FLOW_LABELS: Record<string, string> = {
    explosive: '爆发式',
    controlled: '控制式',
    static: '静态',
    pressure: '压力式',
    control: '控制',
};

export default function TechniqueExplorer({ currentTechnique, allTechniques, onSelectNext }: TechniqueExplorerProps) {
    const insertMutation = useInsertTechniqueAtPosition();
    const { data: learningPath = [] } = useGetLearningPath();
    const { data: existingNote } = useGetNote(currentTechnique.id);
    const saveNoteMutation = useSaveNote();
    
    const [meNote, setMeNote] = useState('');
    const [opponentNote, setOpponentNote] = useState('');
    const [showNoteEditor, setShowNoteEditor] = useState(false);

    // Update local state when existingNote changes
    useEffect(() => {
        if (existingNote) {
            setMeNote(existingNote.me || '');
            setOpponentNote(existingNote.opponent || '');
        } else {
            setMeNote('');
            setOpponentNote('');
        }
    }, [existingNote]);

    const nextTechniques = allTechniques.filter(t =>
        currentTechnique.nextPositions.includes(t.id)
    );

    const handleAddToPath = async () => {
        try {
            await insertMutation.mutateAsync({
                id: currentTechnique.id,
                position: learningPath.length,
            });
            toast.success('已添加到学习路径');
        } catch (error) {
            toast.error('添加失败');
        }
    };

    const handleSaveNote = async () => {
        try {
            await saveNoteMutation.mutateAsync({
                techniqueId: currentTechnique.id,
                me: meNote,
                opponent: opponentNote,
            });
            toast.success('笔记保存成功');
            setShowNoteEditor(false);
        } catch (error) {
            toast.error('笔记保存失败');
        }
    };

    const isInPath = learningPath.some(t => t.id === currentTechnique.id);
    const difficultyConfig = DIFFICULTY_CONFIG[currentTechnique.difficulty];
    const directionArrow = DIRECTION_ARROWS[currentTechnique.motionDetails.direction.toLowerCase()] || DIRECTION_ARROWS.forward;

    return (
        <div className="space-y-6">
            <Card className="border-2 border-primary/30 shadow-lg relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/50 via-primary to-primary/50 animate-pulse" />
                <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-3 flex-wrap">
                                <Badge className={`border ${CATEGORY_COLORS[currentTechnique.category]}`}>
                                    {CATEGORY_LABELS[currentTechnique.category]}
                                </Badge>
                                <Badge className={`border ${difficultyConfig.color}`}>
                                    {difficultyConfig.label}
                                </Badge>
                            </div>
                            <CardTitle className="text-2xl mb-3 flex items-center gap-3">
                                {currentTechnique.name}
                                <img 
                                    src={difficultyConfig.icon} 
                                    alt={difficultyConfig.label}
                                    className="h-8 w-8 drop-shadow-md"
                                />
                            </CardTitle>
                            <CardDescription className="text-base mb-4">
                                {currentTechnique.description}
                            </CardDescription>
                        </div>
                        <Button
                            onClick={handleAddToPath}
                            disabled={isInPath || insertMutation.isPending}
                            className="gap-2 flex-shrink-0"
                        >
                            <Plus className="h-4 w-4" />
                            {isInPath ? '已在路径中' : '添加到路径'}
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* 3D Visualization and Dual-Perspective Notes Side by Side */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* 3D Viewer */}
                        <div>
                            <div className="flex items-center gap-2 mb-3">
                                <Box className="h-5 w-5 text-primary" />
                                <h3 className="text-sm font-semibold">3D 动作可视化</h3>
                            </div>
                            <Technique3DViewer technique={currentTechnique} autoPlay={false} />
                        </div>

                        {/* Dual-Perspective Notes Section */}
                        <div>
                            <div className="flex items-center gap-2 mb-3">
                                <StickyNote className="h-5 w-5 text-primary" />
                                <h3 className="text-sm font-semibold">双视角笔记</h3>
                            </div>
                            {!showNoteEditor ? (
                                <div className="space-y-3">
                                    <Button
                                        variant="outline"
                                        onClick={() => setShowNoteEditor(true)}
                                        className="gap-2 w-full"
                                    >
                                        <StickyNote className="h-4 w-4" />
                                        {existingNote ? '编辑双视角笔记' : '添加双视角笔记'}
                                    </Button>
                                    {existingNote && (existingNote.me || existingNote.opponent) && (
                                        <Tabs defaultValue="me" className="w-full">
                                            <TabsList className="grid w-full grid-cols-2">
                                                <TabsTrigger value="me" className="gap-2">
                                                    <User className="h-3 w-3" />
                                                    我方
                                                </TabsTrigger>
                                                <TabsTrigger value="opponent" className="gap-2">
                                                    <Users className="h-3 w-3" />
                                                    对手
                                                </TabsTrigger>
                                            </TabsList>
                                            <TabsContent value="me" className="mt-3">
                                                <div className="p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg min-h-[180px]">
                                                    <p className="text-sm text-blue-800 dark:text-blue-200 whitespace-pre-wrap">
                                                        {existingNote.me || '暂无我方视角笔记。'}
                                                    </p>
                                                </div>
                                            </TabsContent>
                                            <TabsContent value="opponent" className="mt-3">
                                                <div className="p-4 bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-800 rounded-lg min-h-[180px]">
                                                    <p className="text-sm text-orange-800 dark:text-orange-200 whitespace-pre-wrap">
                                                        {existingNote.opponent || '暂无对手视角笔记。'}
                                                    </p>
                                                </div>
                                            </TabsContent>
                                        </Tabs>
                                    )}
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    <Tabs defaultValue="me" className="w-full">
                                        <TabsList className="grid w-full grid-cols-2">
                                            <TabsTrigger value="me" className="gap-2">
                                                <User className="h-3 w-3" />
                                                我方
                                            </TabsTrigger>
                                            <TabsTrigger value="opponent" className="gap-2">
                                                <Users className="h-3 w-3" />
                                                对手
                                            </TabsTrigger>
                                        </TabsList>
                                        <TabsContent value="me" className="mt-3">
                                            <Textarea
                                                value={meNote}
                                                onChange={(e) => setMeNote(e.target.value)}
                                                placeholder="记录我方视角的见解：应该做什么、关键抓握、身体定位..."
                                                className="min-h-[180px]"
                                            />
                                        </TabsContent>
                                        <TabsContent value="opponent" className="mt-3">
                                            <Textarea
                                                value={opponentNote}
                                                onChange={(e) => setOpponentNote(e.target.value)}
                                                placeholder="记录对手视角的见解：对手可能做什么、需要注意的反击、防御选项..."
                                                className="min-h-[180px]"
                                            />
                                        </TabsContent>
                                    </Tabs>
                                    <div className="flex gap-2">
                                        <Button
                                            onClick={handleSaveNote}
                                            disabled={saveNoteMutation.isPending}
                                            className="gap-2"
                                        >
                                            <Save className="h-4 w-4" />
                                            保存笔记
                                        </Button>
                                        <Button
                                            variant="outline"
                                            onClick={() => setShowNoteEditor(false)}
                                        >
                                            取消
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Enhanced Technique Description */}
                    <div className="p-4 bg-accent/5 rounded-lg border border-accent/20">
                        <div className="flex items-center gap-2 mb-3">
                            <BookOpen className="h-5 w-5 text-accent" />
                            <h3 className="text-sm font-semibold">技术说明</h3>
                        </div>
                        <div className="prose prose-sm dark:prose-invert max-w-none">
                            <p className="text-sm leading-relaxed">
                                {currentTechnique.description}
                            </p>
                            <p className="text-sm leading-relaxed mt-2 text-muted-foreground">
                                此技术强调<strong className="text-foreground">{FLOW_LABELS[currentTechnique.motionDetails.flow.toLowerCase()] || currentTechnique.motionDetails.flow}</strong>动作，
                                方向为<strong className="text-foreground">{currentTechnique.motionDetails.direction}</strong>。
                                掌握以下 {currentTechnique.keyPoints.length} 个关键步骤以有效执行此技术。
                            </p>
                        </div>
                    </div>

                    {/* Motion Details with Direction Arrow */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 bg-muted/50 rounded-lg border">
                        <div className="flex items-start gap-2">
                            <img 
                                src={directionArrow} 
                                alt={currentTechnique.motionDetails.direction}
                                className="h-6 w-auto mt-0.5 flex-shrink-0 opacity-70"
                            />
                            <div>
                                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">方向</p>
                                <p className="text-sm font-medium capitalize">{currentTechnique.motionDetails.direction}</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-2">
                            <Zap className="h-5 w-5 text-accent mt-0.5 flex-shrink-0" />
                            <div>
                                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">节奏</p>
                                <p className="text-sm font-medium capitalize">{FLOW_LABELS[currentTechnique.motionDetails.flow.toLowerCase()] || currentTechnique.motionDetails.flow}</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-2">
                            <Target className="h-5 w-5 text-destructive mt-0.5 flex-shrink-0" />
                            <div>
                                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">关键点</p>
                                <p className="text-sm font-medium">{currentTechnique.motionDetails.keyPoints.length} 个要点</p>
                            </div>
                        </div>
                    </div>

                    {/* Step-by-Step Key Points */}
                    {currentTechnique.keyPoints.length > 0 && (
                        <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                            <div className="flex items-center gap-2 mb-3">
                                <BookOpen className="h-5 w-5 text-primary" />
                                <p className="text-sm font-semibold">分步详解：</p>
                            </div>
                            <div className="space-y-3">
                                {currentTechnique.keyPoints.map((point) => (
                                    <div key={Number(point.step)} className="flex gap-3 items-start">
                                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                                            {Number(point.step)}
                                        </div>
                                        <div className="flex-1 space-y-1">
                                            <p className="text-sm font-medium">{point.description}</p>
                                            <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                                                <div className="flex items-center gap-1">
                                                    <img src="/assets/generated/key-point-bullet.dim_16x16.png" alt="" className="h-3 w-3" />
                                                    <span><strong>抓握:</strong> {point.grip}</span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <img src="/assets/generated/key-point-bullet.dim_16x16.png" alt="" className="h-3 w-3" />
                                                    <span><strong>角度:</strong> {point.bodyAngle}</span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <img src="/assets/generated/key-point-bullet.dim_16x16.png" alt="" className="h-3 w-3" />
                                                    <span><strong>杠杆:</strong> {point.leverage}</span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <img src="/assets/generated/key-point-bullet.dim_16x16.png" alt="" className="h-3 w-3" />
                                                    <span><strong>时机:</strong> {point.timing}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Derived Techniques */}
                    {currentTechnique.derivedTechniques.length > 0 && (
                        <div className="p-4 bg-accent/5 rounded-lg border border-accent/20">
                            <div className="flex items-center gap-2 mb-3">
                                <img src="/assets/generated/branch-icon-transparent.dim_32x32.png" alt="" className="h-5 w-5" />
                                <p className="text-sm font-semibold">衍生技术与反击：</p>
                            </div>
                            <div className="space-y-2">
                                {currentTechnique.derivedTechniques.map((derived) => {
                                    const derivedConfig = DERIVED_TYPE_CONFIG[derived.type];
                                    const Icon = derivedConfig.icon;
                                    return (
                                        <div key={derived.id} className="flex items-start gap-2 p-2 rounded bg-background/50 border">
                                            <Icon className="h-4 w-4 mt-0.5 flex-shrink-0 text-muted-foreground" />
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <p className="text-sm font-medium">{derived.name}</p>
                                                    <Badge variant="outline" className={`text-xs ${derivedConfig.color}`}>
                                                        {derivedConfig.label}
                                                    </Badge>
                                                </div>
                                                <p className="text-xs text-muted-foreground">{derived.description}</p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {nextTechniques.length > 0 ? (
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <h3 className="text-lg font-semibold">可用的下一步技术</h3>
                        <img 
                            src="/assets/generated/motion-arrow-transparent.dim_64x32.png" 
                            alt="Next"
                            className="h-6 opacity-70 animate-pulse"
                        />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {nextTechniques.map((technique, idx) => {
                            const techDifficultyConfig = DIFFICULTY_CONFIG[technique.difficulty];
                            const techDirectionArrow = DIRECTION_ARROWS[technique.motionDetails.direction.toLowerCase()] || DIRECTION_ARROWS.forward;
                            return (
                                <Card
                                    key={technique.id}
                                    className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:scale-105 hover:border-primary/50 relative overflow-hidden group animate-in fade-in slide-in-from-bottom-2"
                                    style={{ animationDelay: `${idx * 100}ms` }}
                                    onClick={() => onSelectNext(technique)}
                                >
                                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                    <CardHeader className="pb-3 relative">
                                        <div className="flex items-center justify-between gap-2 mb-2">
                                            <Badge variant="secondary" className={`text-xs border ${CATEGORY_COLORS[technique.category]}`}>
                                                {CATEGORY_LABELS[technique.category]}
                                            </Badge>
                                            <img 
                                                src={techDifficultyConfig.icon} 
                                                alt={techDifficultyConfig.label}
                                                className="h-6 w-6 drop-shadow-md"
                                            />
                                        </div>
                                        <CardTitle className="text-lg group-hover:text-primary transition-colors">
                                            {technique.name}
                                        </CardTitle>
                                        <CardDescription className="line-clamp-3 text-sm">
                                            {technique.description}
                                        </CardDescription>
                                        
                                        {/* Mini motion preview with direction arrow */}
                                        <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                                            <img src={techDirectionArrow} alt="" className="h-4 w-auto opacity-60" />
                                            <span className="capitalize">{technique.motionDetails.direction}</span>
                                            <span>•</span>
                                            <Zap className="h-3 w-3" />
                                            <span className="capitalize">{FLOW_LABELS[technique.motionDetails.flow.toLowerCase()] || technique.motionDetails.flow}</span>
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <Button variant="outline" className="w-full gap-2 group/btn">
                                            探索
                                            <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                                        </Button>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                </div>
            ) : (
                <Card className="border-dashed animate-in fade-in duration-500">
                    <CardContent className="py-12 text-center">
                        <div className="inline-block p-4 rounded-full bg-muted mb-4">
                            <Target className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <p className="text-muted-foreground font-medium">
                            这是一个终结技术。没有进一步的过渡可用。
                        </p>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
