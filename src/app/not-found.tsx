import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Home, Search } from "lucide-react";
import BackButton from "./components/back-button";

export const metadata = {
    title: "404 - Page Not Found | Lucid Art Intelligence",
    description: "The page you are looking for could not be found.",
};

export default function NotFound() {
    return (
        <div className="min-h-screen flex items-center justify-center px-4 py-16 bg-gradient-to-br from-paper via-paper to-night-sky/5">
            <div className="max-w-2xl w-full text-center space-y-8">
                {/* 404 Number */}
                <div className="space-y-4">
                    <h1 className="text-9xl font-bold text-night-sky/20 select-none">
                        404
                    </h1>
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-64 h-64 bg-night-sky/5 rounded-full blur-3xl"></div>
                        </div>
                        <h2 className="relative text-4xl md:text-5xl font-bold text-night-sky mb-4">
                            Page Not Found
                        </h2>
                    </div>
                </div>

                {/* Message */}
                <div className="space-y-4">
                    <p className="text-lg text-night-sky/70 max-w-md mx-auto">
                        Oops! The page you&apos;re looking for seems to have wandered off into the creative void.
                    </p>
                    <p className="text-base text-night-sky/60">
                        It might be under development or the link might be broken.
                    </p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
                    <Button
                        asChild
                        variant="primary"
                        size="sm"
                        className="group"
                    >
                        <Link href="/">
                            <Home className="mr-2 h-5 w-5 group-hover:translate-x-[-2px] transition-transform" />
                            Go Home
                        </Link>
                    </Button>
                    <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="group"
                    >
                        <Link href="/explore-art">
                            <Search className="mr-2 h-5 w-5 group-hover:rotate-90 transition-transform" />
                            Explore Art
                        </Link>
                    </Button>
                    <BackButton />
                </div>

                {/* Decorative Elements */}
                <div className="pt-12">
                    <div className="flex justify-center space-x-2 opacity-30">
                        <div className="w-2 h-2 bg-night-sky rounded-full animate-pulse"></div>
                        <div className="w-2 h-2 bg-night-sky rounded-full animate-pulse" style={{ animationDelay: "0.2s" }}></div>
                        <div className="w-2 h-2 bg-night-sky rounded-full animate-pulse" style={{ animationDelay: "0.4s" }}></div>
                    </div>
                </div>
            </div>
        </div>
    );
}

