
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { handleSendTestEmail } from "@/app/actions";
import { Loader2, Send } from "lucide-react";

const formSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
});

export default function SettingsForm() {
  const [isSending, setIsSending] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsSending(true);
    const result = await handleSendTestEmail({ email: values.email });
    setIsSending(false);

    if (result.error) {
      toast({
        variant: "destructive",
        title: "Test Failed",
        description: result.error,
      });
    } else {
      toast({
        title: "Test Successful",
        description: `A test email has been sent to ${values.email}. Please check your inbox.`,
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Application Settings</CardTitle>
        <CardDescription>
          Verify your application settings and credentials.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
                <h3 className="text-lg font-medium">Email Configuration</h3>
                <p className="text-sm text-muted-foreground">
                    Use this tool to send a test email and confirm that your email service credentials (e.g., RESEND_API_KEY) are set up correctly in your environment variables.
                </p>
            </div>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="max-w-sm">
                  <FormLabel>Recipient Email</FormLabel>
                  <FormControl>
                    <Input placeholder="test@example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isSending}>
              {isSending ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Send />
              )}
              {isSending ? "Sending..." : "Send Test Email"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
