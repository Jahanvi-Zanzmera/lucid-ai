import VerifyOtp from "@/modules/auth/hooks/verify-otp";
import { Suspense } from "react";

export default function SignUpPage() {
    return (
        <Suspense fallback={null}>
            <VerifyOtp />
        </Suspense>
    );
}

