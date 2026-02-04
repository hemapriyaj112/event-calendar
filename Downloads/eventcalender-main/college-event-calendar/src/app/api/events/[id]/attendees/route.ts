import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromToken } from '@/lib/auth';

export async function GET(request: Request, { params }: { params: { id: string } }) {
    const user = await getUserFromToken();
    const { id } = await Promise.resolve(params);

    if (!user || user.role !== 'ORGANIZER') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    try {
        const event = await prisma.event.findUnique({ where: { id } });
        if (!event) return NextResponse.json({ error: 'Not found' }, { status: 404 });
        if (event.organizerId !== user.userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });

        const registrations = await prisma.registration.findMany({
            where: { eventId: id },
            include: {
                user: {
                    select: { id: true, name: true, email: true }
                }
            }
        });

        return NextResponse.json(registrations);
    } catch (error) {
        return NextResponse.json({ error: 'Error fetching attendees' }, { status: 500 });
    }
}
