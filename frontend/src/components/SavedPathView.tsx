import { useState } from 'react';
import { GripVertical, Trash2, BookOpen, MoveRight, Zap, Target, StickyNote, User, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useGetLearningPath, useReorderLearningPath, useDeleteTechnique, useGetAllNotes } from '@/hooks/useQueries';
import { toast } from 'sonner';
import type { Technique, Category, Difficulty, Note } from '../backend';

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

const FLOW_LABELS: Record<string, string> = {
    explosive: '爆发式',
    controlled: '控制式',
    static: '静态',
    pressure: '压力式',
    control: '控制',
};

export default function SavedPathView() {
    const { data: techniques = [], isLoading } = useGetLearningPath();
    const { data: allNotes = [] } = useGetAllNotes();
    const reorderMutation = useReorderLearningPath();
    const deleteMutation = useDeleteTechnique();
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

    const notesMap = new Map<string, Note>(allNotes);

    const handleDragStart = (index: number) => {
        setDraggedIndex(index);
    };

    const handleDragOver = (e: React.DragEvent, index: number) => {
        e.preventDefault();
        if (draggedIndex === null || draggedIndex === index) return;

        const newTechniques = [...techniques];
        const draggedItem = newTechniques[draggedIndex];
        newTechniques.splice(draggedIndex, 1);
        newTechniques.splice(index, 0, draggedItem);

        const newOrder = newTechniques.map((t) => t.id);
        reorderMutation.mutate(newOrder);
        setDraggedIndex(index);
    };

    const handleDragEnd = () => {
        setDraggedIndex(null);
    };

    const handleDelete = async (id: string, name: string) => {
        try {
            await deleteMutation.mutateAsync(id);
            toast.success(`已从路径中移除"${name}"`);
        } catch (error) {
            toast.error('移除技术失败');
        }
    };

    if (isLoading) {
        return (
            <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />
                ))}
            </div>
        );
    }

    if (techniques.length === 0) {
        return (
            <Card className="border-dashed animate-in fade-in duration-500">
                <CardContent className="flex flex-col items-center justify-center py-16 px-4">
                    <div className="rounded-full bg-primary/10 p-4 mb-4">
                        <BookOpen className="h-10 w-10 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">暂无技术</h3>
                    <p className="text-muted-foreground text-center mb-6 max-w-md">
                        探索技术并将它们添加到您的学习路径以开始。
                        构建您的个性化巴西柔术课程。
                    </p>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="mb-6">
                <h2 className="text-2xl font-bold mb-1">我的学习路径</h2>
                <p className="text-muted-foreground">
                    您的个性化技术序列，共 {techniques.length} 个技术
                </p>
            </div>

            <div className="space-y-4">
                {techniques.map((technique, index) => {
                    const difficultyConfig = DIFFICULTY_CONFIG[technique.difficulty];
                    const note = notesMap.get(technique.id);
                    
                    return (
                        <Card
                            key={technique.id}
                            draggable
                            onDragStart={() => handleDragStart(index)}
                            onDragOver={(e) => handleDragOver(e, index)}
                            onDragEnd={handleDragEnd}
                            className={`transition-all duration-300 hover:shadow-md hover:border-primary/30 animate-in fade-in slide-in-from-bottom-2 ${
                                draggedIndex === index ? 'opacity-50 scale-98' : ''
                            }`}
                            style={{ animationDelay: `${index * 50}ms` }}
                        >
                            <CardHeader className="pb-3">
                                <div className="flex items-start gap-3">
                                    <div className="drag-handle mt-1 text-muted-foreground hover:text-foreground transition-colors">
                                        <GripVertical className="h-5 w-5" />
                                    </div>
                                    
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                                            <Badge variant="secondary" className="text-xs font-medium">
                                                步骤 {index + 1}
                                            </Badge>
                                            <Badge className={`text-xs border ${CATEGORY_COLORS[technique.category]}`}>
                                                {CATEGORY_LABELS[technique.category]}
                                            </Badge>
                                            <Badge className={`text-xs border ${difficultyConfig.color}`}>
                                                {difficultyConfig.label}
                                            </Badge>
                                            <img 
                                                src={difficultyConfig.icon} 
                                                alt={difficultyConfig.label}
                                                className="h-5 w-5 drop-shadow-sm"
                                            />
                                        </div>
                                        <CardTitle className="text-xl mb-2">{technique.name}</CardTitle>
                                        <p className="text-sm text-muted-foreground leading-relaxed mb-3">
                                            {technique.description}
                                        </p>
                                        
                                        {/* Motion Details Preview */}
                                        <div className="flex items-center gap-4 text-xs text-muted-foreground bg-muted/30 p-2 rounded mb-2">
                                            <div className="flex items-center gap-1">
                                                <MoveRight className="h-3 w-3" />
                                                <span className="capitalize">{technique.motionDetails.direction}</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Zap className="h-3 w-3" />
                                                <span className="capitalize">{FLOW_LABELS[technique.motionDetails.flow.toLowerCase()] || technique.motionDetails.flow}</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Target className="h-3 w-3" />
                                                <span>{technique.keyPoints.length} 个关键步骤</span>
                                            </div>
                                        </div>

                                        {/* Dual-Perspective Note Preview */}
                                        {note && (note.me || note.opponent) && (
                                            <div className="border border-yellow-200 dark:border-yellow-800 rounded-lg overflow-hidden mt-2">
                                                <div className="flex items-center gap-2 px-2 py-1.5 bg-yellow-50 dark:bg-yellow-950/20 border-b border-yellow-200 dark:border-yellow-800">
                                                    <StickyNote className="h-3 w-3 text-yellow-600 dark:text-yellow-400" />
                                                    <span className="text-xs font-semibold text-yellow-700 dark:text-yellow-300">笔记：</span>
                                                </div>
                                                <Tabs defaultValue="me" className="w-full">
                                                    <TabsList className="w-full grid grid-cols-2 rounded-none bg-yellow-50/50 dark:bg-yellow-950/10 h-8">
                                                        <TabsTrigger value="me" className="gap-1 text-xs h-7">
                                                            <User className="h-3 w-3" />
                                                            我方
                                                        </TabsTrigger>
                                                        <TabsTrigger value="opponent" className="gap-1 text-xs h-7">
                                                            <Users className="h-3 w-3" />
                                                            对手
                                                        </TabsTrigger>
                                                    </TabsList>
                                                    <TabsContent value="me" className="p-2 m-0">
                                                        <p className="text-xs text-yellow-800 dark:text-yellow-200 italic line-clamp-2">
                                                            {note.me || '暂无我方视角笔记。'}
                                                        </p>
                                                    </TabsContent>
                                                    <TabsContent value="opponent" className="p-2 m-0">
                                                        <p className="text-xs text-orange-800 dark:text-orange-200 italic line-clamp-2">
                                                            {note.opponent || '暂无对手视角笔记。'}
                                                        </p>
                                                    </TabsContent>
                                                </Tabs>
                                            </div>
                                        )}
                                    </div>

                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10 flex-shrink-0 transition-all"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                                <span className="sr-only">移除</span>
                                            </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader>
                                                <AlertDialogTitle>从路径中移除</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                    您确定要从学习路径中移除"{technique.name}"吗？
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>取消</AlertDialogCancel>
                                                <AlertDialogAction
                                                    onClick={() => handleDelete(technique.id, technique.name)}
                                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                                >
                                                    移除
                                                </AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </div>
                            </CardHeader>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}
