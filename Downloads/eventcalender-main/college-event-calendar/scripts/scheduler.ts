import { PrismaClient } from '@prisma/client';
import nodemailer from 'nodemailer';
import { addHours, startOfHour, endOfHour } from 'date-fns';

const prisma = new PrismaClient();

// Email Setup (Duplicate from lib/email for independent script execution)
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.ethereal.email',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: {
        user: process.env.SMTP_USER || 'ethereal_user',
        pass: process.env.SMTP_PASS || 'ethereal_pass',
    },
});

async function main() {
    console.log('Running reminder check...');

    const now = new Date();
    const tomorrowStart = startOfHour(addHours(now, 24));
    const tomorrowEnd = endOfHour(addHours(now, 24));

    // Find events happening in 24 hours (roughly)
    const events = await prisma.event.findMany({
        where: {
            date: {
                gte: tomorrowStart,
                lte: tomorrowEnd
            }
        },
        include: {
            registrations: {
                include: { user: true }
            }
        }
    });

    console.log(`Found ${events.length} events starting around ${tomorrowStart.toISOString()}`);

    for (const event of events) {
        for (const reg of event.registrations) {
            if (reg.status !== 'REGISTERED') continue;

            // Send Email
            try {
                await transporter.sendMail({
                    from: '"College Events" <noreply@collegeevents.com>',
                    to: reg.user.email,
                    subject: `Reminder: ${event.title} is tomorrow!`,
                    text: `Hi ${reg.user.name},\n\nJust a reminder that ${event.title} is starting tomorrow at ${event.date.toLocaleTimeString()}.\nVenue: ${event.venue}\n\nSee you there!`,
                });
                console.log(`Sent reminder to ${reg.user.email}`);

                // Create In-App Notification
                await prisma.notification.create({
                    data: {
                        userId: reg.user.id,
                        message: `Reminder: ${event.title} is tomorrow at ${event.date.toLocaleTimeString()}!`
                    }
                });

            } catch (error) {
                console.error(`Failed to send reminder to ${reg.user.email}`, error);
            }
        }
    }

    console.log('Done.');
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });
