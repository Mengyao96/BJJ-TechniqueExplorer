import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ExplorationView from '@/components/ExplorationView';
import SavedPathView from '@/components/SavedPathView';

export default function LearningPathPage() {
    const [activeTab, setActiveTab] = useState('explore');

    return (
        <div className="flex min-h-screen flex-col">
            <Header />
            
            <main className="flex-1 container mx-auto px-4 py-8 max-w-7xl">
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8">
                        <TabsTrigger value="explore">探索技术</TabsTrigger>
                        <TabsTrigger value="saved">我的学习路径</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="explore" className="mt-0">
                        <ExplorationView />
                    </TabsContent>
                    
                    <TabsContent value="saved" className="mt-0">
                        <SavedPathView />
                    </TabsContent>
                </Tabs>
            </main>

            <Footer />
        </div>
    );
}
