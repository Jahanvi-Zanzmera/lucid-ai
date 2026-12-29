/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
    Eye,
    Edit,
    Trash2,
    Mail,
    CheckCircle,
    XCircle,
    Calendar,
    Loader2,
} from "lucide-react";
import { format } from "date-fns";
import { EmailTemplate, EmailTemplateCategory } from "@/api/admin/types";
import { adminApi } from "@/api/admin";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

interface EmailTemplateActionProps {
    template: EmailTemplate;
    onActionComplete?: () => void;
}

export default function EmailTemplateAction({ template, onActionComplete }: EmailTemplateActionProps) {
    const [isViewOpen, setIsViewOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const queryClient = useQueryClient();

    const deleteMutation = useMutation({
        mutationFn: async (id: string) => {
            const response = await adminApi.deleteEmailTemplate(id);
            if (!response.success) throw new Error(response.message);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['email-templates'] });
            toast.success("Email template deleted successfully");
            setIsDeleteDialogOpen(false);
            onActionComplete?.();
        },
        onError: (error: Error) => {
            toast.error(error.message || "Failed to delete template");
        },
    });

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                        </svg>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setIsViewOpen(true)}>
                        <Eye className="h-4 w-4 mr-2" />
                        View
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setIsEditOpen(true)}>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onClick={() => setIsDeleteDialogOpen(true)}
                        className="text-destructive"
                    >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Mail className="h-5 w-5" />
                            {template.name}
                        </DialogTitle>
                    </DialogHeader>
                    <TemplateView template={template} />
                </DialogContent>
            </Dialog>

            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Edit Email Template</DialogTitle>
                    </DialogHeader>
                    <TemplateForm
                        template={template}
                        onSuccess={() => {
                            setIsEditOpen(false);
                            onActionComplete?.();
                        }}
                    />
                </DialogContent>
            </Dialog>

            <ConfirmDialog
                open={isDeleteDialogOpen}
                onOpenChange={setIsDeleteDialogOpen}
                title="Delete Email Template"
                description={`Are you sure you want to delete "${template.name}"? This action cannot be undone.`}
                confirmLabel="Delete"
                cancelLabel="Cancel"
                onConfirm={() => deleteMutation.mutate(template.id)}
                loading={deleteMutation.isPending}
            />
        </>
    );
}

function TemplateView({ template }: { template: EmailTemplate }) {
    return (
        <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <Label>Name</Label>
                    <p className="font-medium mt-1">{template.name}</p>
                </div>
                <div>
                    <Label>Category</Label>
                    <div className="mt-1">
                        <Badge>{template.category}</Badge>
                    </div>
                </div>
            </div>

            <div>
                <Label>Subject</Label>
                <p className="mt-1">{template.subject}</p>
            </div>

            {template.description && (
                <div>
                    <Label>Description</Label>
                    <p className="mt-1 text-sm text-muted-foreground">{template.description}</p>
                </div>
            )}

            <div>
                <Label>HTML Content</Label>
                <div className="border rounded p-4 bg-muted max-h-96 overflow-auto mt-1">
                    <pre className="text-sm whitespace-pre-wrap font-mono">{template.htmlContent}</pre>
                </div>
            </div>

            {template.textContent && (
                <div>
                    <Label>Text Content</Label>
                    <div className="border rounded p-4 bg-muted max-h-48 overflow-auto mt-1">
                        <pre className="text-sm whitespace-pre-wrap font-mono">{template.textContent}</pre>
                    </div>
                </div>
            )}

            {template.variables.length > 0 && (
                <div>
                    <Label>Variables</Label>
                    <div className="flex flex-wrap gap-2 mt-1">
                        {template.variables.map((v) => (
                            <Badge key={v} variant="outline">
                                {`{{${v}}}`}
                            </Badge>
                        ))}
                    </div>
                </div>
            )}

            <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div>
                    <Label>Status</Label>
                    <div className="mt-1">
                        <Badge variant={template.isActive ? "default" : "secondary"}>
                            {template.isActive ? (
                                <>
                                    <CheckCircle className="h-3 w-3 mr-1" />
                                    Active
                                </>
                            ) : (
                                <>
                                    <XCircle className="h-3 w-3 mr-1" />
                                    Inactive
                                </>
                            )}
                        </Badge>
                    </div>
                </div>
                <div>
                    <Label>Last Updated</Label>
                    <div className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {format(new Date(template.updatedAt), "MMM dd, yyyy")}
                    </div>
                </div>
            </div>
        </div>
    );
}

function TemplateForm({
    template,
    onSuccess,
}: {
    template: EmailTemplate;
    onSuccess: () => void;
}) {
    const [formData, setFormData] = useState({
        name: template.name,
        subject: template.subject,
        htmlContent: template.htmlContent,
        textContent: template.textContent || "",
        category: template.category,
        description: template.description || "",
        variables: template.variables.join(", "),
        isActive: template.isActive,
    });

    const queryClient = useQueryClient();

    const updateMutation = useMutation({
        mutationFn: async (data: any) => {
            const response = await adminApi.updateEmailTemplate(template.id, data);
            if (!response.success) throw new Error(response.message);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['email-templates'] });
            toast.success("Email template updated successfully");
            onSuccess();
        },
        onError: (error: Error) => {
            toast.error(error.message || "Failed to update template");
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        updateMutation.mutate({
            ...formData,
            variables: formData.variables
                .split(",")
                .map((v) => v.trim())
                .filter((v) => v.length > 0),
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <Label htmlFor="name">Template Name *</Label>
                <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    disabled={updateMutation.isPending}
                />
            </div>

            <div>
                <Label htmlFor="subject">Subject *</Label>
                <Input
                    id="subject"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    required
                    disabled={updateMutation.isPending}
                />
            </div>

            <div>
                <Label htmlFor="category">Category</Label>
                <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData({ ...formData, category: value as EmailTemplateCategory })}
                    disabled={updateMutation.isPending}
                >
                    <SelectTrigger>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="system">System</SelectItem>
                        <SelectItem value="user">User</SelectItem>
                        <SelectItem value="transaction">Transaction</SelectItem>
                        <SelectItem value="marketing">Marketing</SelectItem>
                        <SelectItem value="notification">Notification</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={2}
                    disabled={updateMutation.isPending}
                />
            </div>

            <div>
                <Label htmlFor="htmlContent">HTML Content *</Label>
                <Textarea
                    id="htmlContent"
                    value={formData.htmlContent}
                    onChange={(e) => setFormData({ ...formData, htmlContent: e.target.value })}
                    required
                    rows={10}
                    className="font-mono text-sm"
                    disabled={updateMutation.isPending}
                />
                <p className="text-xs text-muted-foreground mt-1">
                    Use variables like {"{{username}}"}, {"{{email}}"}, etc.
                </p>
            </div>

            <div>
                <Label htmlFor="textContent">Text Content (Optional)</Label>
                <Textarea
                    id="textContent"
                    value={formData.textContent}
                    onChange={(e) => setFormData({ ...formData, textContent: e.target.value })}
                    rows={5}
                    disabled={updateMutation.isPending}
                />
            </div>

            <div>
                <Label htmlFor="variables">Variables (comma-separated)</Label>
                <Input
                    id="variables"
                    value={formData.variables}
                    onChange={(e) => setFormData({ ...formData, variables: e.target.value })}
                    placeholder="username, email, resetLink"
                    disabled={updateMutation.isPending}
                />
            </div>

            <div className="flex items-center space-x-2">
                <input
                    type="checkbox"
                    id="isActive"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="rounded"
                    disabled={updateMutation.isPending}
                />
                <Label htmlFor="isActive">Active</Label>
            </div>

            <div className="flex justify-end space-x-2 pt-4">
                <Button type="submit" disabled={updateMutation.isPending}>
                    {updateMutation.isPending ? (
                        <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Updating...
                        </>
                    ) : (
                        "Update Template"
                    )}
                </Button>
            </div>
        </form>
    );
}

export { TemplateForm };

