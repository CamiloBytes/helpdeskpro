import { useState, useEffect, useCallback } from "react";

export interface TicketSearchParams {
    q?: string;
    status?: string;
    priority?: string;
    assignedToId?: string;
    createdById?: string;
    dateFrom?: string;
    dateTo?: string;
    limit?: number;
    offset?: number;
}

export interface TicketUser {
    id: string;
    name: string | null;
    email: string;
    image?: string | null;
}

export interface Ticket {
    id: string;
    title: string;
    description: string;
    status: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
    priority: "LOW" | "MEDIUM" | "HIGH";
    createdBy: TicketUser;
    createdById: string;
    assignedTo: TicketUser | null;
    assignedToId: string | null;
    createdAt: string;
    updatedAt: string;
    _count: {
        comments: number;
    };
}

export interface TicketSearchResponse {
    tickets: Ticket[];
    total: number;
    limit: number;
    offset: number;
}

export interface UseTicketSearchReturn {
    tickets: Ticket[];
    total: number;
    loading: boolean;
    error: string | null;
    search: (params?: TicketSearchParams) => Promise<void>;
    refresh: () => Promise<void>;
}

export function useTicketSearch(
    initialParams?: TicketSearchParams
): UseTicketSearchReturn {
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [currentParams, setCurrentParams] = useState<TicketSearchParams>(
        initialParams || {}
    );

    const search = useCallback(async (params?: TicketSearchParams) => {
        setLoading(true);
        setError(null);

        try {
            // Merge params with current params
            const searchParams = params || currentParams;
            setCurrentParams(searchParams);

            // Build query string
            const queryParams = new URLSearchParams();

            if (searchParams.q) queryParams.append("q", searchParams.q);
            if (searchParams.status && searchParams.status !== "all") {
                queryParams.append("status", searchParams.status.toUpperCase());
            }
            if (searchParams.priority && searchParams.priority !== "all") {
                queryParams.append("priority", searchParams.priority.toUpperCase());
            }
            if (searchParams.assignedToId) {
                queryParams.append("assignedToId", searchParams.assignedToId);
            }
            if (searchParams.createdById) {
                queryParams.append("createdById", searchParams.createdById);
            }
            if (searchParams.dateFrom) {
                queryParams.append("dateFrom", searchParams.dateFrom);
            }
            if (searchParams.dateTo) {
                queryParams.append("dateTo", searchParams.dateTo);
            }
            if (searchParams.limit) {
                queryParams.append("limit", searchParams.limit.toString());
            }
            if (searchParams.offset !== undefined) {
                queryParams.append("offset", searchParams.offset.toString());
            }

            const queryString = queryParams.toString();
            const url = `/api/tickets/search${queryString ? `?${queryString}` : ""}`;

            const response = await fetch(url);

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || "Error al buscar tickets");
            }

            const data: TicketSearchResponse = await response.json();
            setTickets(data.tickets);
            setTotal(data.total);
        } catch (err) {
            const errorMessage =
                err instanceof Error ? err.message : "Error desconocido";
            setError(errorMessage);
            console.error("Error searching tickets:", err);
        } finally {
            setLoading(false);
        }
    }, [currentParams]);

    const refresh = useCallback(() => {
        return search(currentParams);
    }, [search, currentParams]);

    // Initial search on mount
    useEffect(() => {
        search();
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    return {
        tickets,
        total,
        loading,
        error,
        search,
        refresh,
    };
}
