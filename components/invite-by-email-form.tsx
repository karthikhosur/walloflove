"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Mail, Loader2, Plus, X } from "lucide-react";
import { toast } from "sonner";

interface InviteByEmailFormProps {
  spaceSlug: string;
}

export function InviteByEmailForm({ spaceSlug }: InviteByEmailFormProps) {
  const [emails, setEmails] = useState<string[]>([""]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const addEmailField = () => {
    setEmails([...emails, ""]);
  };

  const removeEmailField = (index: number) => {
    setEmails(emails.filter((_, i) => i !== index));
  };

  const updateEmail = (index: number, value: string) => {
    const newEmails = [...emails];
    newEmails[index] = value;
    setEmails(newEmails);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validEmails = emails.filter((email) => email.trim() !== "");

    if (validEmails.length === 0) {
      toast.error("Please enter at least one email address");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/testimonials/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          spaceSlug,
          emails: validEmails,
          message: message || undefined,
          source: "EMAIL",
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to send invitations");
      }

      const data = await response.json();
      toast.success(`${data.count} invitation(s) sent successfully!`);

      // Reset form
      setEmails([""]);
      setMessage("");
    } catch (error) {
      toast.error("Failed to send invitations");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>Email Addresses</Label>
        <div className="space-y-2">
          {emails.map((email, index) => (
            <div key={index} className="flex gap-2">
              <Input
                type="email"
                placeholder="customer@example.com"
                value={email}
                onChange={(e) => updateEmail(index, e.target.value)}
                required={index === 0}
              />
              {emails.length > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => removeEmailField(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))}
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addEmailField}
          className="w-full"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Another Email
        </Button>
      </div>

      <div className="space-y-2">
        <Label>Custom Message (Optional)</Label>
        <Textarea
          placeholder="Hi! I'd love to hear your feedback about..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={4}
        />
        <p className="text-xs text-muted-foreground">
          Add a personal touch to your invitation email
        </p>
      </div>

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Sending Invitations...
          </>
        ) : (
          <>
            <Mail className="mr-2 h-4 w-4" />
            Send Invitations
          </>
        )}
      </Button>
    </form>
  );
}
