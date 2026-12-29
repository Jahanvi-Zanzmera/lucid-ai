/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Input, Button } from "@/components/ui";
import { Label } from "@/components/ui/label";
import { userApi } from "@/api/user";
import { Eye, EyeOff, Key, Loader2, ShieldCheck } from "lucide-react";
import clsx from "clsx";

type ChangePasswordSectionProps = {
    /**
     * When true, renders a "Change Password" button and hides the form until clicked.
     * Useful for cramped layouts (buyer/artist dashboards). Defaults to false.
     */
    collapsible?: boolean;
    /**
     * Whether the form should be open on first render when `collapsible` is true.
     */
    defaultOpen?: boolean;
    /**
     * Optional heading text. Defaults to "Change Password".
     */
    title?: string;
    /**
     * Optional helper text shown under the title.
     */
    description?: string;
    /**
     * Class name passed to the outer container.
     */
    className?: string;
    /**
     * Invoked after a successful password change so parent screens can react (e.g. close modal).
     */
    onSuccess?: () => void;
};

type PasswordData = {
    oldPassword: string;
    newPassword: string;
    confirmPassword: string;
};

const passwordRequirements = [
    {
        label: "At least 8 characters",
        test: (pwd: string) => pwd.length >= 8,
    },
    {
        label: "One uppercase letter (A-Z)",
        test: (pwd: string) => /[A-Z]/.test(pwd),
    },
    {
        label: "One lowercase letter (a-z)",
        test: (pwd: string) => /[a-z]/.test(pwd),
    },
    {
        label: "One number (0-9)",
        test: (pwd: string) => /\d/.test(pwd),
    },
    {
        label: "One special character (!@#$…)",
        test: (pwd: string) => /[^A-Za-z0-9]/.test(pwd),
    },
];

export function ChangePasswordSection({
    collapsible = false,
    defaultOpen = false,
    title = "Change Password",
    description = "Update your password to keep your account secure",
    className,
    onSuccess,
}: ChangePasswordSectionProps) {
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [showPasswordForm, setShowPasswordForm] = useState(!collapsible || defaultOpen);
    const [passwordData, setPasswordData] = useState<PasswordData>({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
    });
    const [showPasswords, setShowPasswords] = useState({
        old: false,
        new: false,
        confirm: false,
    });

    const requirementResults = useMemo(() => {
        const candidate = passwordData.newPassword.trim();
        return passwordRequirements.map((req) => ({
            ...req,
            passed: req.test(candidate),
        }));
    }, [passwordData.newPassword]);

    const resetForm = () => {
        setPasswordData({
            oldPassword: "",
            newPassword: "",
            confirmPassword: "",
        });
        setShowPasswords({
            old: false,
            new: false,
            confirm: false,
        });
    };

    const validatePasswords = () => {
        const rawOld = passwordData.oldPassword;
        const rawNew = passwordData.newPassword;
        const rawConfirm = passwordData.confirmPassword;
        const oldPassword = rawOld.trim();
        const newPassword = rawNew.trim();
        const confirmPassword = rawConfirm.trim();

        if (!oldPassword || !newPassword || !confirmPassword) {
            return "Please fill out all fields.";
        }

        if ([rawOld, rawNew, rawConfirm].some((pwd) => /\s/.test(pwd))) {
            return "Passwords cannot contain spaces.";
        }

        if (newPassword === oldPassword) {
            return "New password must be different from your current password.";
        }

        if (newPassword !== confirmPassword) {
            return "New passwords do not match.";
        }

        const unmet = passwordRequirements.find((req) => !req.test(newPassword));
        if (unmet) {
            return `Password requirement not met: ${unmet.label}`;
        }

        return null;
    };

    // Handler to filter out spaces from password input
    const handlePasswordInput = (field: keyof PasswordData) => (e: React.ChangeEvent<HTMLInputElement>) => {
        const filteredValue = e.target.value.replace(/\s/g, "");
        if (e.target.value !== filteredValue) {
            e.target.value = filteredValue;
        }
        setPasswordData((prev) => ({ ...prev, [field]: filteredValue }));
    };

    // Handler to prevent space key from being pressed
    const handlePasswordKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === " ") {
            e.preventDefault();
        }
    };

    const handleChangePassword = async () => {
        const validationError = validatePasswords();
        if (validationError) {
            toast.error(validationError);
            return;
        }

        try {
            setIsChangingPassword(true);
            const response = await userApi.changePassword({
                oldPassword: passwordData.oldPassword.trim(),
                newPassword: passwordData.newPassword.trim(),
            });

            if (response.success) {
                toast.success("Password changed successfully");
                resetForm();
                if (collapsible) {
                    setShowPasswordForm(false);
                }
                onSuccess?.();
            } else {
                toast.error(response.message || "Failed to change password");
            }
        } catch (error: any) {
            console.error("Error changing password:", error);
            toast.error(error?.message || "Failed to change password");
        } finally {
            setIsChangingPassword(false);
        }
    };

    return (
        <div className={clsx("bg-paper border border-gray-200 rounded-lg p-6", className)}>
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                        {/* <Key className="h-5 w-5" /> */}
                        {title}
                    </h4>
                    <p className="text-sm text-gray-500 mt-1">{description}</p>
                </div>
                {collapsible && !showPasswordForm && (
                    <Button onClick={() => setShowPasswordForm(true)} variant="outline" size="sm">
                        Change Password
                    </Button>
                )}
            </div>

            {(!collapsible || showPasswordForm) && (
                <div className="space-y-4 pt-4 border-t border-gray-200">
                    <div className="grid gap-4 md:grid-cols-2">
                        <div>
                            <Label htmlFor="oldPassword" className="text-sm font-medium text-gray-700">
                                Current Password
                            </Label>
                            <div className="relative mt-1">
                                <Input
                                    id="oldPassword"
                                    type={showPasswords.old ? "text" : "password"}
                                    value={passwordData.oldPassword}
                                    onChange={handlePasswordInput("oldPassword")}
                                    onKeyDown={handlePasswordKeyDown}
                                    className="pr-10"
                                    placeholder="Enter current password"
                                    autoComplete="current-password"
                                />
                                <button
                                    type="button"
                                    className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
                                    onClick={() => setShowPasswords((prev) => ({ ...prev, old: !prev.old }))}
                                    aria-label={showPasswords.old ? "Hide current password" : "Show current password"}
                                >
                                    {showPasswords.old ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="newPassword" className="text-sm font-medium text-gray-700">
                                New Password
                            </Label>
                            <div className="relative mt-1">
                                <Input
                                    id="newPassword"
                                    type={showPasswords.new ? "text" : "password"}
                                    value={passwordData.newPassword}
                                    onChange={handlePasswordInput("newPassword")}
                                    onKeyDown={handlePasswordKeyDown}
                                    className="pr-10"
                                    placeholder="Enter strong password"
                                    autoComplete="new-password"
                                />
                                <button
                                    type="button"
                                    className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
                                    onClick={() => setShowPasswords((prev) => ({ ...prev, new: !prev.new }))}
                                    aria-label={showPasswords.new ? "Hide new password" : "Show new password"}
                                >
                                    {showPasswords.new ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div>
                        <Label htmlFor="confirmPassword" className="text-sm font-medium text-gray-700">
                            Confirm New Password
                        </Label>
                        <div className="relative mt-1">
                            <Input
                                id="confirmPassword"
                                type={showPasswords.confirm ? "text" : "password"}
                                value={passwordData.confirmPassword}
                                onChange={handlePasswordInput("confirmPassword")}
                                onKeyDown={handlePasswordKeyDown}
                                className="pr-10"
                                placeholder="Confirm new password"
                                autoComplete="new-password"
                            />
                            <button
                                type="button"
                                className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
                                onClick={() => setShowPasswords((prev) => ({ ...prev, confirm: !prev.confirm }))}
                                aria-label={showPasswords.confirm ? "Hide confirm password" : "Show confirm password"}
                            >
                                {showPasswords.confirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                        </div>
                    </div>

                    <div className="rounded-md bg-gray-50 border border-gray-200 p-3 space-y-2">
                        <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                            <ShieldCheck className="h-4 w-4 text-green-600" />
                            Password must include:
                        </div>
                        <ul className="grid sm:grid-cols-2 gap-1 text-xs text-gray-600">
                            {requirementResults.map((req) => (
                                <li
                                    key={req.label}
                                    className={clsx(
                                        "flex items-center gap-2",
                                        req.passed ? "text-green-700" : "text-gray-600"
                                    )}
                                >
                                    <span
                                        className={clsx(
                                            "h-2 w-2 rounded-full",
                                            req.passed ? "bg-green-500" : "bg-gray-300"
                                        )}
                                    />
                                    {req.label}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        {collapsible && (
                            <Button
                                variant="outline"
                                onClick={() => {
                                    resetForm();
                                    setShowPasswordForm(false);
                                }}
                                disabled={isChangingPassword}
                            >
                                Cancel
                            </Button>
                        )}
                        <Button
                            onClick={handleChangePassword}
                            disabled={
                                isChangingPassword ||
                                !passwordData.oldPassword ||
                                !passwordData.newPassword ||
                                !passwordData.confirmPassword
                            }
                        >
                            {isChangingPassword ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    Changing...
                                </>
                            ) : (
                                <>
                                    <Key className="h-4 w-4 mr-2" />
                                    Change Password
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ChangePasswordSection;

