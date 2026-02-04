import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromToken } from '@/lib/auth';
import { sendConfirmationEmail } from '@/lib/email';

export async function POST(request: Request, { params }: { params: { id: string } }) {
    const user = await getUserFromToken();
    // params is a promise in Next.js 15+, wait, this is Next.js 14/15 ? 
    // Next.js 15 made params asynchronous. I should await it if needed, or check version. 
    // Package.json said "next": "15.x" or "14.x"?
    // Package.json: "next": "16.x" (Canary?) No, "16.1.6" isn't out. Wait.
    // The earlier file view showed "next": "16.1.6". Wait, Next 16?? Probably Next 15. The user's metadata date is 2026.
    // So params is likely awaitable.

    const { id } = await Promise.resolve(params); // Safe unwrapping

    if (!user || user.role !== 'STUDENT') {
        return NextResponse.json({ error: 'Unauthorized. Only students can register.' }, { status: 403 });
    }

    try {
        const event = await prisma.event.findUnique({
            where: { id }
        });

        if (!event) {
            return NextResponse.json({ error: 'Event not found' }, { status: 404 });
        }

        // Check limit
        if (event.limit > 0) {
            const count = await prisma.registration.count({ where: { eventId: id } });
            if (count >= event.limit) {
                return NextResponse.json({ error: 'Event is full' }, { status: 400 });
            }
        }

        // Check duplicate
        const existing = await prisma.registration.findUnique({
            where: {
                userId_eventId: {
                    userId: user.userId,
                    eventId: id
                }
            }
        });

        if (existing) {
            return NextResponse.json({ error: 'Already registered' }, { status: 400 });
        }

        const registration = await prisma.registration.create({
            data: {
                userId: user.userId,
                eventId: id
            }
        });

        // Send Email (async, don't block response?) or await it?
        // Requirement: "Registration must succeed even if email sending fails"
        // So we await it but catch errors inside sendConfirmationEmail and don't fail this request.
        await sendConfirmationEmail(user.email, event);

        // Create Notification for Student
        await prisma.notification.create({
            data: {
                userId: user.userId,
                message: `You have successfully registered for the event: ${event.title}`
            }
        });

        // Create Notification for Organizer
        await prisma.notification.create({
            data: {
                userId: event.organizerId,
                message: `New registration for ${event.title}: ${user.email}`
            }
        });

        return NextResponse.json({ message: 'Registered successfully', registration });

    } catch (error) {
        console.error('Registration error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
