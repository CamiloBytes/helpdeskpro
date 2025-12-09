import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { Prisma, TicketStatus, TicketPriority } from "@prisma/client";

// Valid enum values for validation
const VALID_STATUSES = Object.values(TicketStatus);
const VALID_PRIORITIES = Object.values(TicketPriority);

export async function GET(request: NextRequest) {
    try {
        // 1. Authentication check
        const session = await auth();

        if (!session || !session.user) {
            return NextResponse.json(
                { error: "Unauthorized. Please login to access this resource." },
                { status: 401 }
            );
        }

        // 2. Extract and parse query parameters
        const searchParams = request.nextUrl.searchParams;

        const q = searchParams.get("q") || undefined;
        const status = searchParams.get("status") || undefined;
        const priority = searchParams.get("priority") || undefined;
        const assignedToId = searchParams.get("assignedToId") || undefined;
        const createdById = searchParams.get("createdById") || undefined;
        const dateFrom = searchParams.get("dateFrom") || undefined;
        const dateTo = searchParams.get("dateTo") || undefined;

        // Parse pagination parameters
        const limitParam = searchParams.get("limit");
        const offsetParam = searchParams.get("offset");

        let limit = limitParam ? parseInt(limitParam, 10) : 50;
        let offset = offsetParam ? parseInt(offsetParam, 10) : 0;

        // Validate and cap limit
        if (isNaN(limit) || limit < 1) {
            limit = 50;
        }
        if (limit > 100) {
            limit = 100;
        }

        // Validate offset
        if (isNaN(offset) || offset < 0) {
            offset = 0;
        }

        // 3. Validate enum parameters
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

        // 4. Validate date parameters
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

        // 5. Build Prisma where clause
        const where: Prisma.TicketWhereInput = {};

        // Role-based filtering: CLIENTs can only see their own tickets
        if (session.user.role === "CLIENT") {
            where.createdById = session.user.id;
        }

        // Text search in title and description (case-insensitive)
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

        // Status filter
        if (status) {
            where.status = status as TicketStatus;
        }

        // Priority filter
        if (priority) {
            where.priority = priority as TicketPriority;
        }

        // Assigned to filter
        if (assignedToId) {
            where.assignedToId = assignedToId;
        }

        // Created by filter (only for agents, clients are already filtered)
        if (createdById && session.user.role === "AGENT") {
            where.createdById = createdById;
        }

        // Date range filters
        if (dateFromObj || dateToObj) {
            where.createdAt = {};
            if (dateFromObj) {
                where.createdAt.gte = dateFromObj;
            }
            if (dateToObj) {
                where.createdAt.lte = dateToObj;
            }
        }

        // 6. Execute Prisma queries
        const [tickets, total] = await Promise.all([
            db.ticket.findMany({
                where,
                include: {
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
                orderBy: {
                    createdAt: "desc",
                },
                skip: offset,
                take: limit,
            }),
            db.ticket.count({ where }),
        ]);

        // 7. Return response
        return NextResponse.json({
            tickets,
            total,
            limit,
            offset,
        });

    } catch (error) {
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
