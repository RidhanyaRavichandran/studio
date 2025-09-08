
"use client";

import { useState, useRef, ChangeEvent } from 'react';
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { Edit, Save, XCircle } from "lucide-react";

export default function AccountProfile() {
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);

  // Store original values to revert on cancel
  const [originalProfile, setOriginalProfile] = useState({
    name: "The Teacher",
    email: "teacher@attendease.com",
    avatarUrl: "https://picsum.photos/seed/teacher/100/100",
    role: "Administrator",
  });

  const [profile, setProfile] = useState({ ...originalProfile });
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const handleEditToggle = () => {
    if (isEditing) {
      // Logic to save data would go here
      setOriginalProfile({ ...profile });
      toast({
        title: "Profile Updated",
        description: "Your account details have been saved successfully.",
      });
    }
    setIsEditing(!isEditing);
  };
  
  const handleCancel = () => {
    setProfile({ ...originalProfile });
    setIsEditing(false);
  }

  const handleAvatarClick = () => {
    if (isEditing) {
      avatarInputRef.current?.click();
    }
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfile(prev => ({...prev, avatarUrl: reader.result as string}));
      };
      reader.readAsDataURL(file);
    }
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
            <div className="relative">
                 <Avatar className={`h-24 w-24 ${isEditing ? 'cursor-pointer' : ''}`} onClick={handleAvatarClick}>
                    <AvatarImage src={profile.avatarUrl} alt="Teacher" data-ai-hint="person teacher" />
                    <AvatarFallback>T</AvatarFallback>
                </Avatar>
                {isEditing && (
                     <div className="absolute bottom-0 right-0 rounded-full bg-primary p-1.5 text-primary-foreground">
                        <Edit className="h-4 w-4" />
                    </div>
                )}
                 <Input 
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageChange}
                />
            </div>
            <div className="space-y-1">
              <h2 className="text-2xl font-bold">{profile.name}</h2>
              <p className="text-muted-foreground">{profile.email}</p>
            </div>
          </div>
          <div className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" value={profile.name} onChange={(e) => setProfile({...profile, name: e.target.value})} disabled={!isEditing} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" type="email" value={profile.email} onChange={(e) => setProfile({...profile, email: e.target.value})} disabled={!isEditing} />
            </div>
             <div className="grid gap-2">
              <Label htmlFor="role">Role</Label>
              <Input id="role" value={profile.role} onChange={(e) => setProfile({...profile, role: e.target.value})} disabled={!isEditing} />
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex justify-end gap-2">
            {isEditing && (
                 <Button onClick={handleCancel} variant="outline">
                    <XCircle />
                    Cancel
                </Button>
            )}
            <Button onClick={handleEditToggle} className="button-interactive">
                {isEditing ? <Save /> : <Edit />}
                {isEditing ? 'Save Changes' : 'Edit Profile'}
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
