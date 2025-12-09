import { TicketSearchParams, TicketSearchResponse } from "@/hooks/use-ticket-search";
import { CreateTicketInput, UpdateTicketInput } from "@/types/ticket-types";
import { Ticket } from "@prisma/client";
import axios from "axios";



// Axios instance with default config
// Create a configured Axios instance
const api = axios.create({
    baseURL: "/api",
    headers: {
        "Content-Type": "application/json",
    },
});

// Helper to handle Axios errors
const handleAxiosError = (error: unknown, defaultMessage: string): never => {
    if (axios.isAxiosError(error)) {
        throw new Error(error.response?.data?.error || defaultMessage);
    }
    throw new Error(defaultMessage);
};

/**
 * Fetches tickets with optional filtering and pagination
 */
export const getTickets = async (params?: TicketSearchParams): Promise<TicketSearchResponse> => {
    try {
        const response = await api.get<TicketSearchResponse>("/tickets/search", { params });
        return response.data;
    } catch (error) {
        throw handleAxiosError(error, "Error al obtener tickets");
    }
};

/**
 * Fetches a single ticket by its ID
 */
export const getTicketById = async (id: string): Promise<Ticket> => {
    try {
        const response = await api.get<Ticket>(`/tickets/${id}`);
        return response.data;
    } catch (error) {
        throw handleAxiosError(error, "Error al obtener el ticket");
    }
};

/**
 * Create a new ticket (clients only)
 */
export async function createTicket(data: CreateTicketInput): Promise<Ticket> {
    try {
        const response = await api.post<Ticket>("/tickets", data);
        return response.data;
    } catch (error) {
        throw handleAxiosError(error, "Error al crear el ticket");
    }
}

/**
 * Updates an existing ticket
 */
export const updateTicket = async (id: string, data: UpdateTicketInput): Promise<Ticket> => {
    try {
        const response = await api.patch<Ticket>(`/tickets/${id}`, data);
        return response.data;
    } catch (error) {
        throw handleAxiosError(error, "Error al actualizar el ticket");
    }
};

/**
 * Deletes a ticket (Agent only)
 */
export const deleteTicket = async (id: string): Promise<void> => {
    try {
        await api.delete(`/tickets/${id}`);
    } catch (error) {
        throw handleAxiosError(error, "Error al eliminar el ticket");
    }
};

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
        throw handleAxiosError(error, "Error al buscar tickets");
    }
}
