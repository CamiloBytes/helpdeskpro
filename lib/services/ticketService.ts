import { TicketSearchParams, TicketSearchResponse } from "@/hooks/use-ticket-search";
import { CreateTicketInput, UpdateTicketInput } from "@/types/ticket-types";
import { Ticket } from "@prisma/client";
import axios from "axios";



// Axios instance with default config
const api = axios.create({
    baseURL: "/api",
    headers: {
        "Content-Type": "application/json",
    },
});

// Error handler
const handleError = (error: any) => {
    if (axios.isAxiosError(error)) {
        const message = error.response?.data?.error || error.message || "An error occurred";
        throw new Error(message);
    }
    throw error;
};

/**
 * Get all tickets (role-based filtering applied on server)
 */
export async function getTickets(): Promise<Ticket[]> {
    try {
        const response = await api.get<Ticket[]>("/tickets");
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
}

/**
 * Get a single ticket by ID with full details including comments
 */
export async function getTicketById(id: string): Promise<Ticket> {
    try {
        const response = await api.get<Ticket>(`/tickets/${id}`);
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
}

/**
 * Create a new ticket (clients only)
 */
export async function createTicket(data: CreateTicketInput): Promise<Ticket> {
    try {
        const response = await api.post<Ticket>("/tickets", data);
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
}

/**
 * Update a ticket
 * - Agents can update status, priority, assignedToId, title, description
 * - Clients can only update title and description of their own tickets
 */
export async function updateTicket(id: string, data: UpdateTicketInput): Promise<Ticket> {
    try {
        const response = await api.patch<Ticket>(`/tickets/${id}`, data);
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
}

/**
 * Delete a ticket (agents only)
 */
export async function deleteTicket(id: string): Promise<void> {
    try {
        await api.delete(`/tickets/${id}`);
    } catch (error) {
        throw handleError(error);
    }
}

/**
 * Search tickets with advanced filters
 */
export async function searchTickets(params?: TicketSearchParams): Promise<TicketSearchResponse> {
    try {
        const queryParams = new URLSearchParams();

        if (params?.q) queryParams.append("q", params.q);
        if (params?.status && params.status !== "all") {
            queryParams.append("status", params.status.toUpperCase());
        }
        if (params?.priority && params.priority !== "all") {
            queryParams.append("priority", params.priority.toUpperCase());
        }
        if (params?.assignedToId) {
            queryParams.append("assignedToId", params.assignedToId);
        }
        if (params?.createdById) {
            queryParams.append("createdById", params.createdById);
        }
        if (params?.dateFrom) {
            queryParams.append("dateFrom", params.dateFrom);
        }
        if (params?.dateTo) {
            queryParams.append("dateTo", params.dateTo);
        }
        if (params?.limit) {
            queryParams.append("limit", params.limit.toString());
        }
        if (params?.offset !== undefined) {
            queryParams.append("offset", params.offset.toString());
        }

        const queryString = queryParams.toString();
        const url = `/tickets/search${queryString ? `?${queryString}` : ""}`;

        const response = await api.get<TicketSearchResponse>(url);
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
}
