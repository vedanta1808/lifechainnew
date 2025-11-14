/**
 * Reminder Notifications Component
 * Displays automatic reminders for pending uploads, expired documents, and unverified documents
 */

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import {
  Bell,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  X,
  FileText,
} from "lucide-react";
import { toast } from "sonner";
import { Reminder, getPendingReminders, markReminderSent } from "@/utils/reminders";
import { getStatusColor } from "@/utils/documentStatus";

interface ReminderNotificationsProps {
  documents: any[];
  onRefresh?: () => void;
}

const ReminderNotifications = ({
  documents,
  onRefresh,
}: ReminderNotificationsProps) => {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dismissedReminders, setDismissedReminders] = useState<Set<string>>(
    new Set()
  );

  useEffect(() => {
    loadReminders();
    // Check for reminders every minute
    const interval = setInterval(loadReminders, 60000);
    return () => clearInterval(interval);
  }, [documents]);

  const loadReminders = async () => {
    setIsLoading(true);
    try {
      const pending = await getPendingReminders();
      setReminders(pending);
    } catch (error) {
      console.error("Error loading reminders:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDismiss = async (reminderId: string) => {
    await markReminderSent(reminderId);
    setDismissedReminders((prev) => new Set(prev).add(reminderId));
    setReminders((prev) => prev.filter((r) => r.id !== reminderId));
    toast.success("Reminder dismissed");
  };

  const getReminderIcon = (type: Reminder["type"]) => {
    switch (type) {
      case "expired":
        return <XCircle className="h-4 w-4 text-red-400" />;
      case "expiring_soon":
        return <AlertTriangle className="h-4 w-4 text-yellow-400" />;
      case "unverified":
        return <Clock className="h-4 w-4 text-yellow-400" />;
      case "pending_upload":
        return <FileText className="h-4 w-4 text-blue-400" />;
      default:
        return <Bell className="h-4 w-4 text-primary" />;
    }
  };

  const getReminderTitle = (type: Reminder["type"]) => {
    switch (type) {
      case "expired":
        return "Document Expired";
      case "expiring_soon":
        return "Expiring Soon";
      case "unverified":
        return "Unverified Document";
      case "pending_upload":
        return "Pending Upload";
      default:
        return "Reminder";
    }
  };

  const visibleReminders = reminders.filter(
    (r) => !dismissedReminders.has(r.id)
  );

  if (isLoading) {
    return null;
  }

  if (visibleReminders.length === 0) {
    return null;
  }

  return (
    <Card className="bg-card border-primary/30 mb-6">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-primary" />
          <CardTitle>Reminders & Alerts</CardTitle>
          <Badge className="ml-auto">{visibleReminders.length}</Badge>
        </div>
        <CardDescription>
          Automatic reminders for pending and expired documents
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {visibleReminders.map((reminder) => (
          <Alert
            key={reminder.id}
            className={`${
              reminder.priority === "urgent"
                ? "border-red-500/50 bg-red-500/10"
                : reminder.priority === "high"
                ? "border-yellow-500/50 bg-yellow-500/10"
                : "border-primary/30"
            }`}
          >
            <div className="flex items-start gap-3">
              {getReminderIcon(reminder.type)}
              <div className="flex-1">
                <AlertTitle className="flex items-center gap-2">
                  {getReminderTitle(reminder.type)}
                  <Badge
                    className={`text-xs ${
                      reminder.priority === "urgent"
                        ? "bg-red-500/20 text-red-400"
                        : reminder.priority === "high"
                        ? "bg-yellow-500/20 text-yellow-400"
                        : "bg-blue-500/20 text-blue-400"
                    }`}
                  >
                    {reminder.priority}
                  </Badge>
                </AlertTitle>
                <AlertDescription className="mt-1">
                  <div className="flex items-center gap-2 mb-1">
                    <FileText className="h-3 w-3" />
                    <span className="font-medium">{reminder.documentName}</span>
                  </div>
                  <p className="text-sm">{reminder.message}</p>
                </AlertDescription>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleDismiss(reminder.id)}
                className="h-6 w-6"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </Alert>
        ))}
      </CardContent>
    </Card>
  );
};

export default ReminderNotifications;


