/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { EmailTemplateCategory } from "@/api/admin/types";
import { adminApi } from "@/api/admin";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus } from "lucide-react";

interface EmailTemplateCreateProps {
    onSuccess?: () => void;
}

export default function EmailTemplateCreate({ onSuccess }: EmailTemplateCreateProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        subject: "",
        htmlContent: "",
        textContent: "",
        category: "system" as EmailTemplateCategory,
        description: "",
        variables: "",
    });

    const queryClient = useQueryClient();

    const createMutation = useMutation({
        mutationFn: async (data: any) => {
            const response = await adminApi.createEmailTemplate(data);
            if (!response.success) throw new Error(response.message);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['email-templates'] });
            toast.success("Email template created successfully");
            setIsOpen(false);
            setFormData({
                name: "",
                subject: "",
                htmlContent: "",
                textContent: "",
                category: "system",
                description: "",
                variables: "",
            });
            onSuccess?.();
        },
        onError: (error: Error) => {
            toast.error(error.message || "Failed to create template");
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        createMutation.mutate({
            ...formData,
            variables: formData.variables
                .split(",")
                .map((v) => v.trim())
                .filter((v) => v.length > 0),
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Template
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Create Email Template</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <Label htmlFor="name">Template Name *</Label>
                        <Input
                            id="name"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                            placeholder="e.g., welcome-email"
                        />
                    </div>

                    <div>
                        <Label htmlFor="subject">Subject *</Label>
                        <Input
                            id="subject"
                            value={formData.subject}
                            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                            required
                        />
                    </div>

                    <div>
                        <Label htmlFor="category">Category</Label>
                        <Select
                            value={formData.category}
                            onValueChange={(value) => setFormData({ ...formData, category: value as EmailTemplateCategory })}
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
                        />
                    </div>

                    <div>
                        <Label htmlFor="variables">Variables (comma-separated)</Label>
                        <Input
                            id="variables"
                            value={formData.variables}
                            onChange={(e) => setFormData({ ...formData, variables: e.target.value })}
                            placeholder="username, email, resetLink"
                        />
                    </div>

                    <div className="flex justify-end space-x-2 pt-4">
                        <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={createMutation.isPending}>
                            {createMutation.isPending ? "Creating..." : "Create Template"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}

