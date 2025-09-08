
"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { Edit } from "lucide-react";

export default function AccountProfile() {
  const { toast } = useToast();

  const handleEditProfile = () => {
    toast({
      title: "Feature not available",
      description: "Profile editing is not yet implemented.",
    });
  };

  return (
    <div className="flex justify-center items-start pt-8">
      <Card className="w-full max-w-2xl card-interactive">
        <CardHeader>
          <CardTitle>My Account</CardTitle>
          <CardDescription>
            View and manage your account details.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center space-x-6">
            <Avatar className="h-24 w-24">
              <AvatarImage src="https://picsum.photos/seed/teacher/100/100" alt="Teacher" data-ai-hint="person teacher" />
              <AvatarFallback>T</AvatarFallback>
            </Avatar>
            <div className="space-y-1">
              <h2 className="text-2xl font-bold">The Teacher</h2>
              <p className="text-muted-foreground">teacher@attendease.com</p>
            </div>
          </div>
          <div className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" defaultValue="The Teacher" disabled />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" type="email" defaultValue="teacher@attendease.com" disabled />
            </div>
             <div className="grid gap-2">
              <Label htmlFor="role">Role</Label>
              <Input id="role" defaultValue="Administrator" disabled />
            </div>
          </div>
          <div className="flex justify-end">
            <Button onClick={handleEditProfile} className="button-interactive">
                <Edit className="mr-2"/>
                Edit Profile
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
