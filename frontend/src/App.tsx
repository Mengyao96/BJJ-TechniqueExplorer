import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import LearningPathPage from './pages/LearningPathPage';
import AuthWrapper from './components/AuthWrapper';
import AppInitializer from './components/AppInitializer';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 1,
            refetchOnWindowFocus: false,
        },
    },
});

function App() {
    return (
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            <QueryClientProvider client={queryClient}>
                <AuthWrapper>
                    <AppInitializer>
                        <div className="min-h-screen bg-background">
                            <LearningPathPage />
                        </div>
                    </AppInitializer>
                </AuthWrapper>
                <Toaster />
            </QueryClientProvider>
        </ThemeProvider>
    );
}

export default App;
