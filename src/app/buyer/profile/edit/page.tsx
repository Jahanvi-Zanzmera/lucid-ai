import { ProtectedLayout } from "@/components/layout";
import BuyerProfileEdit from "@/modules/buyer/page/profile/profile-edit";

export default function BuyerEditProfileRoute() {
    return (
        <ProtectedLayout requiredRole="buyer">
            <BuyerProfileEdit />
        </ProtectedLayout>
    );
}

