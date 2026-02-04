import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromToken } from '@/lib/auth';
import { startOfDay, endOfDay } from 'date-fns';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const dateStr = searchParams.get('date'); // YYYY-MM-DD

    try {
        let whereClause = {};
        if (dateStr) {
            const date = new Date(dateStr);
            if (!isNaN(date.getTime())) {
                whereClause = {
                    date: {
                        gte: startOfDay(date),
                        lte: endOfDay(date)
                    }
                }
            }
        }

        const events = await prisma.event.findMany({
            where: whereClause,
            include: {
                organizer: {
                    select: { name: true, email: true }
                }
            },
            orderBy: { date: 'asc' }
        });

        return NextResponse.json(events);
    } catch (error) {
        console.error('Fetch events error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    const user = await getUserFromToken();

    if (!user || user.role !== 'ORGANIZER') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    try {
        const body = await request.json();
        const { title, description, date, venue, category, posterUrl, limit } = body;

        if (!title || !date || !venue) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const event = await prisma.event.create({
            data: {
                title,
                description: description || '',
                date: new Date(date),
                venue,
                category: category || 'General',
                posterUrl: posterUrl || '',
                limit: parseInt(limit) || 0,
                organizerId: user.userId
            }
        });

        return NextResponse.json(event);
    } catch (error) {
        console.error('Create event error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
