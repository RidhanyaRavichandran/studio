
"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from '@/hooks/use-toast';
import { BookMarked, Loader2 } from 'lucide-react';

export default function RegisterPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);

    const handleRegister = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        // Simulate an API call
        setTimeout(() => {
            toast({
                title: "Registration Successful",
                description: "You can now log in with your credentials.",
            });
            router.push('/login');
            setIsLoading(false);
        }, 1500);
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-background">
            <Card className="w-full max-w-sm card-interactive">
                <CardHeader className="text-center">
                     <div className="flex justify-center items-center gap-2 mb-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-r from-primary to-accent text-primary-foreground">
                            <BookMarked className="h-6 w-6" />
                        </div>
                        <span className="text-2xl font-bold text-gradient">AttendEase</span>
                    </div>
                    <CardTitle>Create an Account</CardTitle>
                    <CardDescription>Enter your details to get started.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleRegister} className="grid gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="name">Name</Label>
                            <Input id="name" type="text" placeholder="John Doe" required />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" placeholder="staff@example.com" required />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="password">Password</Label>
                            <Input id="password" type="password" required />
                        </div>
                        <Button type="submit" className="w-full button-interactive" disabled={isLoading}>
                             {isLoading ? <Loader2 className="animate-spin" /> : "Create Account"}
                        </Button>
                    </form>
                     <div className="mt-4 text-center text-sm">
                        Already have an account?{' '}
                        <Button variant="link" className="p-0 h-auto" onClick={() => router.push('/login')}>
                            Login
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
