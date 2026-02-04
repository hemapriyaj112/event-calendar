import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromToken } from '@/lib/auth';

export async function GET(request: Request) {
    const user = await getUserFromToken();

    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const registrations = await prisma.registration.findMany({
            where: { userId: user.userId },
            include: {
                event: true // Include event details
            },
            orderBy: { createdAt: 'desc' }
        });

        return NextResponse.json(registrations);
    } catch (error) {
        console.error('Fetch registrations error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
