import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import { z } from "zod";

// Schema de validación
const createUserSchema = z.object({
    name: z.string().min(1, "El nombre es requerido").max(100),
    email: z.string().email("Email inválido"),
    password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres").max(32),
    role: z.enum(["CLIENT", "AGENT"]),
});

// POST /api/users/create - Create new user (Agent only)
export async function POST(req: Request) {
    try {
        const session = await auth();

        if (!session || !session.user) {
            return NextResponse.json(
                { error: "No autorizado" },
                { status: 401 }
            );
        }

        // Solo los agentes pueden crear usuarios
        const { role } = session.user as { role: "CLIENT" | "AGENT"; id: string };

        if (role !== "AGENT") {
            return NextResponse.json(
                { error: "Prohibido - Solo los agentes pueden crear usuarios" },
                { status: 403 }
            );
        }

        const body = await req.json();

        // Validar datos
        const validation = createUserSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { error: "Datos inválidos", details: validation.error },
                { status: 400 }
            );
        }

        const { name, email, password, role: userRole } = validation.data;

        // Verificar si el email ya existe
        const existingUser = await db.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return NextResponse.json(
                { error: "El email ya está registrado" },
                { status: 400 }
            );
        }

        // Hashear la contraseña
        const hashedPassword = await bcrypt.hash(password, 10);

        // Crear el usuario
        const user = await db.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role: userRole,
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
            },
        });

        return NextResponse.json(user, { status: 201 });
    } catch (error) {
        console.error("[USER_CREATE]", error);
        return NextResponse.json(
            { error: "Error interno del servidor" },
            { status: 500 }
        );
    }
}
