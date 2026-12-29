import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/utils/api-client";

type User = {
    id: string;
    name: string;
};

export function useUsers() {
    return useQuery({
        queryKey: ["users"],
        queryFn: () => apiGet<User[]>("/api/users"),
    });
}

