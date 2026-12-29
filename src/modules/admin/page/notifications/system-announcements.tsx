/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import TextArea from "@/components/ui/text-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { adminApi, AnnouncementRecipients } from "@/api/admin";
import { useQuery, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Send, Mail, Users, AlertCircle } from "lucide-react";

export default function SystemAnnouncementsForm() {
    const [formData, setFormData] = useState({
        title: "",
        message: "",
        recipients: "all" as AnnouncementRecipients,
        sendEmail: false,
        emailTemplateId: "",
        emailSubject: "",
        emailContent: "",
    });

    const emailTemplatesFilters = useMemo(() => ({ isActive: true }), []);

    const { data: templates, isLoading: templatesLoading } = useQuery({
        queryKey: ['email-templates', emailTemplatesFilters],
        queryFn: async () => {
            const response: any = await adminApi.listEmailTemplates(emailTemplatesFilters);
            if (response.success) {
                return response.data.templates;
            }
            return [];
        },
        staleTime: 5 * 60 * 1000, // Consider data fresh for 5 minutes
        gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes (formerly cacheTime)
        refetchOnMount: false, // Don't refetch on component remount
        refetchOnWindowFocus: false, // Don't refetch on window focus
        refetchOnReconnect: false, // Don't refetch on reconnect
    });

    const sendMutation = useMutation({
        mutationFn: async (data: any) => {
            const response = await adminApi.sendSystemAnnouncement(data);
            if (!response.success) throw new Error(response.message);
            return response.data;
        },
        onSuccess: (data) => {
            const response = data as any;
            toast.success(
                `Announcement sent! ${response.notificationsCreated} notifications created, ${response.emailsSent} emails sent.`
            );
            setFormData({
                title: "",
                message: "",
                recipients: "all",
                sendEmail: false,
                emailTemplateId: "",
                emailSubject: "",
                emailContent: "",
            });
        },
        onError: (error: Error) => {
            toast.error(error.message || "Failed to send announcement");
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        sendMutation.mutate(formData);
    };

    const activeTemplates = templates?.filter((t: any) => t.isActive) || [];

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Create Announcement</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <Label htmlFor="title">Title *</Label>
                            <Input
                                id="title"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                required
                                placeholder="e.g., Platform Maintenance Scheduled"
                            />
                        </div>

                        <div>
                            <Label htmlFor="message">Message *</Label>
                            <TextArea
                                id="message"
                                value={formData.message}
                                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData({ ...formData, message: e.target.value })}
                                required
                                rows={6}
                                placeholder="Enter the announcement message..."
                            />
                        </div>

                        <div>
                            <Label htmlFor="recipients">Recipients *</Label>
                            <Select
                                value={formData.recipients}
                                onValueChange={(value) =>
                                    setFormData({ ...formData, recipients: value as AnnouncementRecipients })
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Users</SelectItem>
                                    <SelectItem value="buyers">Buyers Only</SelectItem>
                                    <SelectItem value="artists">Artists Only</SelectItem>
                                    <SelectItem value="admins">Admins Only</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <Checkbox
                            id="sendEmail"
                            label="Also send via email"
                            checked={formData.sendEmail}
                            onChange={(e) =>
                                setFormData({ ...formData, sendEmail: e.target.checked })
                            }
                        />

                        {formData.sendEmail && (
                            <div className="space-y-4 border rounded-lg p-4 bg-muted/50">
                                <div>
                                    <Label htmlFor="emailTemplate">Email Template (Optional)</Label>
                                    {templatesLoading ? (
                                        <div className="py-4 text-center text-sm text-muted-foreground">Loading templates...</div>
                                    ) : (
                                        <Select
                                            value={formData.emailTemplateId || "custom"}
                                            onValueChange={(value) =>
                                                setFormData({ ...formData, emailTemplateId: value === "custom" ? "" : value })
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a template or use custom" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="custom">Custom Email</SelectItem>
                                                {activeTemplates.map((template: any) => (
                                                    <SelectItem key={template.id} value={template.id}>
                                                        {template.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    )}
                                    <p className="text-xs text-muted-foreground mt-1">
                                        If a template is selected, it will be used with variable replacement
                                    </p>
                                </div>

                                {!formData.emailTemplateId && (
                                    <>
                                        <div>
                                            <Label htmlFor="emailSubject">Email Subject *</Label>
                                            <Input
                                                id="emailSubject"
                                                value={formData.emailSubject}
                                                onChange={(e) =>
                                                    setFormData({ ...formData, emailSubject: e.target.value })
                                                }
                                                required={!formData.emailTemplateId}
                                                placeholder="Email subject line"
                                            />
                                        </div>

                                        <div>
                                            <Label htmlFor="emailContent">Email Content *</Label>
                                            <TextArea
                                                id="emailContent"
                                                value={formData.emailContent}
                                                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                                                    setFormData({ ...formData, emailContent: e.target.value })
                                                }
                                                required={!formData.emailTemplateId}
                                                rows={8}
                                                placeholder="HTML email content..."
                                            />
                                        </div>
                                    </>
                                )}
                            </div>
                        )}

                        <div className="flex justify-end space-x-2">
                            <Button
                                type="submit"
                                disabled={sendMutation.isPending}
                                className="min-w-[120px]"
                            >
                                {sendMutation.isPending ? (
                                    <>
                                        <div className="h-4 w-4 mr-2 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                        Sending...
                                    </>
                                ) : (
                                    <>
                                        <Send className="h-4 w-4 mr-2" />
                                        Send Announcement
                                    </>
                                )}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Quick Tips</CardTitle>
                </CardHeader>
                <CardContent>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                        <li className="flex items-start">
                            <AlertCircle className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0" />
                            <span>
                                Announcements are sent as in-app notifications to all selected recipients
                            </span>
                        </li>
                        <li className="flex items-start">
                            <Mail className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0" />
                            <span>
                                If email is enabled, users will receive both a notification and an email
                            </span>
                        </li>
                        <li className="flex items-start">
                            <Users className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0" />
                            <span>
                                Use email templates to maintain consistent branding and formatting
                            </span>
                        </li>
                    </ul>
                </CardContent>
            </Card>
        </div>
    );
}

