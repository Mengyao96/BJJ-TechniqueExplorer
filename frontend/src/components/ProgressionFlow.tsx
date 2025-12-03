import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import type { Technique, Difficulty } from '../backend';

interface ProgressionFlowProps {
    path: Technique[];
    onBacktrack: (index: number) => void;
}

const DIFFICULTY_CONFIG: Record<Difficulty, { label: string; color: string; icon: string }> = {
    beginner: { label: '初级', color: 'bg-green-500/15 text-green-700 dark:text-green-300 border-green-500/30', icon: '/assets/generated/beginner-badge-transparent.dim_48x48.png' },
    intermediate: { label: '中级', color: 'bg-yellow-500/15 text-yellow-700 dark:text-yellow-300 border-yellow-500/30', icon: '/assets/generated/intermediate-badge-transparent.dim_48x48.png' },
    advanced: { label: '高级', color: 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30', icon: '/assets/generated/advanced-badge-transparent.dim_48x48.png' },
};

export default function ProgressionFlow({ path, onBacktrack }: ProgressionFlowProps) {
    return (
        <Card className="border-primary/20 shadow-md">
            <CardContent className="p-4">
                <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-muted-foreground">当前进度路径</h3>
                    <Badge variant="secondary" className="text-xs">
                        {path.length} {path.length === 1 ? '步' : '步'}
                    </Badge>
                </div>
                <ScrollArea className="w-full">
                    <div className="flex items-center gap-2 pb-4">
                        {path.map((technique, index) => {
                            const difficultyConfig = DIFFICULTY_CONFIG[technique.difficulty];
                            const isLast = index === path.length - 1;
                            
                            return (
                                <div key={`${technique.id}-${index}`} className="flex items-center gap-2 animate-in fade-in slide-in-from-left-2" style={{ animationDelay: `${index * 50}ms` }}>
                                    <Button
                                        variant={isLast ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => onBacktrack(index)}
                                        className={`whitespace-nowrap transition-all duration-300 ${
                                            isLast 
                                                ? 'shadow-md scale-105 border-2 border-primary' 
                                                : 'hover:bg-primary/10 hover:scale-105'
                                        }`}
                                    >
                                        <Badge 
                                            variant="secondary" 
                                            className="mr-2 text-xs bg-background/50"
                                        >
                                            {index + 1}
                                        </Badge>
                                        <span className="max-w-[150px] truncate">{technique.name}</span>
                                        <img 
                                            src={difficultyConfig.icon} 
                                            alt={difficultyConfig.label}
                                            className="h-4 w-4 ml-2 drop-shadow-sm"
                                        />
                                    </Button>
                                    {index < path.length - 1 && (
                                        <div className="flex items-center gap-1 flex-shrink-0">
                                            <img 
                                                src="/assets/generated/connection-line-transparent.dim_200x8.png" 
                                                alt="Connection"
                                                className="h-1 w-8 opacity-50"
                                            />
                                            <ChevronRight className="h-4 w-4 text-primary animate-pulse" />
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                    <ScrollBar orientation="horizontal" />
                </ScrollArea>
            </CardContent>
        </Card>
    );
}
