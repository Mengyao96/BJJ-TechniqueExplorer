import { Heart } from 'lucide-react';

export default function Footer() {
    return (
        <footer className="border-t bg-card/30 backdrop-blur-sm mt-auto">
            <div className="container mx-auto px-4 py-6 max-w-7xl">
                <div className="flex flex-col sm:flex-row items-center justify-center gap-2 text-sm text-muted-foreground">
                    <span>© 2025. Built with</span>
                    <Heart className="h-4 w-4 fill-accent text-accent inline-block" />
                    <span>using</span>
                    <a
                        href="https://caffeine.ai"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-primary hover:underline"
                    >
                        caffeine.ai
                    </a>
                </div>
            </div>
        </footer>
    );
}
