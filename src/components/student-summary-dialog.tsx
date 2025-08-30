"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Sparkles } from "lucide-react";

import type { Student } from "@/lib/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { handleGenerateSummary } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

interface StudentSummaryDialogProps {
  student: Student;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const formSchema = z.object({
  performanceData: z.string().min(10, {
    message: "Please provide some details about performance.",
  }),
  additionalNotes: z.string().optional(),
});

export default function StudentSummaryDialog({
  student,
  isOpen,
  setIsOpen,
}: StudentSummaryDialogProps) {
  const [summary, setSummary] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      performanceData: "",
      additionalNotes: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsLoading(true);
    setSummary(null);

    const result = await handleGenerateSummary({
      studentName: student.name,
      attendanceRecords: "The student was marked present today.",
      ...values,
    });

    setIsLoading(false);
    if (result.error) {
      toast({
        variant: "destructive",
        title: "Error Generating Summary",
        description: result.error,
      });
    } else if (result.summary) {
      setSummary(result.summary);
    }
  };
  
  const handleOpenChange = (open: boolean) => {
    if (!open) {
        form.reset();
        setSummary(null);
        setIsLoading(false);
    }
    setIsOpen(open);
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <div className="flex items-center gap-4">
            <Avatar className="h-12 w-12">
              <AvatarImage src={student.avatarUrl} alt={student.name} data-ai-hint="student person"/>
              <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <DialogTitle className="text-2xl">{student.name}</DialogTitle>
              <DialogDescription>
                Generate an AI-powered summary for this student.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="performanceData"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Performance Data</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., 'Scored 85% on the recent math test. Actively participates in class discussions.'"
                      {...field}
                      rows={4}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="additionalNotes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Additional Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., 'Seems distracted in the afternoons. Excels at creative writing tasks.'"
                      {...field}
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <DialogFooter className="pt-4">
                <Button type="submit" disabled={isLoading}>
                    {isLoading ? (
                    <Loader2 className="animate-spin" />
                    ) : (
                    <Sparkles />
                    )}
                    Generate Summary
                </Button>
            </DialogFooter>
          </form>
        </Form>
        
        {(isLoading || summary) && (
            <div className="mt-6 space-y-4">
                <h3 className="font-semibold">Generated Summary</h3>
                {isLoading ? (
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                    </div>
                ) : (
                    <div className="max-w-none rounded-md border bg-muted p-4">
                        <p className="text-sm text-muted-foreground">{summary}</p>
                    </div>
                )}
            </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
