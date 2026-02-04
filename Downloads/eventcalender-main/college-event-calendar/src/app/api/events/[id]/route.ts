import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromToken } from '@/lib/auth';

export async function PUT(request: Request, { params }: { params: { id: string } }) {
    const user = await getUserFromToken();
    const { id } = await Promise.resolve(params);

    if (!user || user.role !== 'ORGANIZER') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    try {
        const event = await prisma.event.findUnique({ where: { id } });

        if (!event) return NextResponse.json({ error: 'Not found' }, { status: 404 });
        if (event.organizerId !== user.userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });

        const body = await request.json();
        const updated = await prisma.event.update({
            where: { id },
            data: {
                title: body.title,
                description: body.description,
                venue: body.venue,
                date: body.date ? new Date(body.date) : undefined,
                limit: body.limit ? parseInt(body.limit) : undefined,
            }
        });

        return NextResponse.json(updated);
    } catch (error) {
        return NextResponse.json({ error: 'Error updating event' }, { status: 500 });
    }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
    const user = await getUserFromToken();
    const { id } = await Promise.resolve(params);

    if (!user || user.role !== 'ORGANIZER') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    try {
        const event = await prisma.event.findUnique({ where: { id } });

        if (!event) return NextResponse.json({ error: 'Not found' }, { status: 404 });
        if (event.organizerId !== user.userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });

        await prisma.event.delete({ where: { id } });

        return NextResponse.json({ message: 'Deleted successfully' });
    } catch (error) {
        return NextResponse.json({ error: 'Error deleting event' }, { status: 500 });
    }
}
