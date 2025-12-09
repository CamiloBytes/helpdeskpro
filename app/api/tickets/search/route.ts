import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { Prisma, TicketStatus, TicketPriority } from "@prisma/client";

// Valid enum values for validation
const VALID_STATUSES = Object.values(TicketStatus);
const VALID_PRIORITIES = Object.values(TicketPriority);

export async function GET(request: NextRequest) {
    try {
        // 1. Authentication check: Ensure the user is authenticated.
        const session = await auth();

        if (!session || !session.user) {
            return NextResponse.json(
                { error: "Unauthorized. Please login to access this resource." },
                { status: 401 }
            );
        }

        // 2. Extract and parse query parameters from the request URL.
        const searchParams = request.nextUrl.searchParams;

        const q = searchParams.get("q") || undefined; // General search query for title/description
        const status = searchParams.get("status") || undefined; // Filter by ticket status
        const priority = searchParams.get("priority") || undefined; // Filter by ticket priority
        const assignedToId = searchParams.get("assignedToId") || undefined; // Filter by assigned user ID
        const createdById = searchParams.get("createdById") || undefined; // Filter by creator user ID
        const dateFrom = searchParams.get("dateFrom") || undefined; // Start date for creation date range
        const dateTo = searchParams.get("dateTo") || undefined; // End date for creation date range

        // Parse pagination parameters: limit (number of items per page) and offset (starting point).
        const limitParam = searchParams.get("limit");
        const offsetParam = searchParams.get("offset");

        let limit = limitParam ? parseInt(limitParam, 10) : 50;
        let offset = offsetParam ? parseInt(offsetParam, 10) : 0;

        // Validate and cap limit: Ensure limit is a positive number and within a reasonable range (1-100).
        if (isNaN(limit) || limit < 1) {
            limit = 50;
        }
        if (limit > 100) {
            limit = 100;
        }

        // Validate offset: Ensure offset is a non-negative number.
        if (isNaN(offset) || offset < 0) {
            offset = 0;
        }

        // 3. Validate enum parameters: Check if provided status and priority values are valid enum members.
        if (status && !VALID_STATUSES.includes(status as TicketStatus)) {
            return NextResponse.json(
                {
                    error: "Invalid status parameter",
                    validValues: VALID_STATUSES
                },
                { status: 400 }
            );
        }

        if (priority && !VALID_PRIORITIES.includes(priority as TicketPriority)) {
            return NextResponse.json(
                {
                    error: "Invalid priority parameter",
                    validValues: VALID_PRIORITIES
                },
                { status: 400 }
            );
        }

        // 4. Validate date parameters: Parse date strings and check for validity.
        let dateFromObj: Date | undefined;
        let dateToObj: Date | undefined;

        if (dateFrom) {
            dateFromObj = new Date(dateFrom);
            if (isNaN(dateFromObj.getTime())) {
                return NextResponse.json(
                    { error: "Invalid dateFrom parameter. Use ISO 8601 format." },
                    { status: 400 }
                );
            }
        }

        if (dateTo) {
            dateToObj = new Date(dateTo);
            if (isNaN(dateToObj.getTime())) {
                return NextResponse.json(
                    { error: "Invalid dateTo parameter. Use ISO 8601 format." },
                    { status: 400 }
                );
            }
        }

        // 5. Build Prisma where clause: Construct the filter object for the database query.
        const where: Prisma.TicketWhereInput = {};

        // Role-based filtering: CLIENTs can only see their own tickets.
        if (session.user.role === "CLIENT") {
            where.createdById = session.user.id;
        }

        // Text search in title and description (case-insensitive) using OR condition.
        if (q) {
            where.OR = [
                {
                    title: {
                        contains: q,
                        mode: "insensitive",
                    },
                },
                {
                    description: {
                        contains: q,
                        mode: "insensitive",
                    },
                },
            ];
        }

        // Status filter: Apply if a valid status is provided.
        if (status) {
            where.status = status as TicketStatus;
        }

        // Priority filter: Apply if a valid priority is provided.
        if (priority) {
            where.priority = priority as TicketPriority;
        }

        // Assigned to filter: Apply if an assignedToId is provided.
        if (assignedToId) {
            where.assignedToId = assignedToId;
        }

        // Created by filter: Only apply for agents, as clients are already filtered by their own ID.
        if (createdById && session.user.role === "AGENT") {
            where.createdById = createdById;
        }

        // Date range filters for ticket creation date.
        if (dateFromObj || dateToObj) {
            where.createdAt = {};
            if (dateFromObj) {
                where.createdAt.gte = dateFromObj; // Greater than or equal to dateFrom
            }
            if (dateToObj) {
                where.createdAt.lte = dateToObj; // Less than or equal to dateTo
            }
        }

        // 6. Execute Prisma queries: Fetch tickets and their total count concurrently.
        const [tickets, total] = await Promise.all([
            db.ticket.findMany({
                where, // Apply all constructed filters
                include: { // Include related user data and comment count
                    createdBy: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            image: true,
                        },
                    },
                    assignedTo: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            image: true,
                        },
                    },
                    _count: {
                        select: {
                            comments: true,
                        },
                    },
                },
                orderBy: { // Order tickets by creation date in descending order
                    createdAt: "desc",
                },
                skip: offset, // Apply offset for pagination
                take: limit, // Apply limit for pagination
            }),
            db.ticket.count({ where }), // Get total count of tickets matching the filters
        ]);

        // 7. Return response: Send back the fetched tickets, total count, and pagination info.
        return NextResponse.json({
            tickets,
            total,
            limit,
            offset,
        });

    } catch (error) {
        // Handle any unexpected errors during the process.
        console.error("Error in ticket search:", error);

        return NextResponse.json(
            {
                error: "Internal server error occurred while searching tickets.",
                message: error instanceof Error ? error.message : "Unknown error"
            },
            { status: 500 }
        );
    }
}

