// Calendar service for creating pickup events in Google Calendar
import { getUncachableGoogleCalendarClient } from './calendarClient';
import type { PickupRequest } from '@shared/schema';

function getItemsList(request: PickupRequest): string[] {
  const items: string[] = [];
  if (request.hasMattress) items.push(`${request.mattressSize || ''} Mattress`.trim());
  if (request.hasBoxSpring) items.push(`${request.boxSpringSize || ''} Box Spring`.trim());
  if (request.hasBedFrame) items.push(`${request.bedFrameSize || ''} Bed Frame`.trim());
  if (request.hasMattressTopper) items.push(`${request.mattressTopperSize || ''} Mattress Topper`.trim());
  if (request.hasAdjustableBase) items.push(`${request.adjustableBaseSize || ''} Adjustable Base`.trim());
  return items;
}

function parseTimeSlot(timeStr: string): { startHour: number; endHour: number } {
  // Handles "1:00 PM" or "9:00 AM" or "9 AM - 10 AM"
  const match = timeStr.match(/(\d+)(?::\d+)?\s*(AM|PM)/i);
  if (!match) {
    return { startHour: 9, endHour: 10 };
  }

  let startHour = parseInt(match[1]);
  const period = match[2].toUpperCase();

  if (period === 'PM' && startHour !== 12) startHour += 12;
  if (period === 'AM' && startHour === 12) startHour = 0;

  // Default to a 1-hour window if only one time is provided
  let endHour = startHour + 1;

  return { startHour, endHour };
}

export async function createPickupCalendarEvent(pickup: PickupRequest): Promise<string | null> {
  try {
    const calendar = await getUncachableGoogleCalendarClient();
    const items = getItemsList(pickup);
    const { startHour, endHour } = parseTimeSlot(pickup.scheduledTime);

    // Format strings manually to avoid ISO conversion shifting the timezone
    const dateStr = pickup.scheduledDate; // YYYY-MM-DD
    const startTimeStr = `${dateStr}T${startHour.toString().padStart(2, '0')}:00:00`;
    const endTimeStr = `${dateStr}T${endHour.toString().padStart(2, '0')}:00:00`;

    const event = {
      summary: `Mattress Pickup - ${pickup.confirmationNumber}`,
      description: `
Kernovate Mattress Recycling Pickup

Confirmation #: ${pickup.confirmationNumber}
Customer: ${pickup.fullName}
Email: ${pickup.email}
Phone: ${pickup.phone}

Items: ${items.join(', ')}

Address:
${pickup.address1}${pickup.address2 ? `\n${pickup.address2}` : ''}
${pickup.city}, ${pickup.state} ${pickup.zip}

Access Type: ${pickup.accessType}
${pickup.gateCode ? `Gate Code: ${pickup.gateCode}` : ''}
${pickup.instructions ? `\nSpecial Instructions:\n${pickup.instructions}` : ''}

Amount: $${pickup.amount}.00
      `.trim(),
      location: `${pickup.address1}, ${pickup.city}, ${pickup.state} ${pickup.zip}`,
      start: {
        dateTime: startTimeStr,
        timeZone: 'America/Chicago',
      },
      end: {
        dateTime: endTimeStr,
        timeZone: 'America/Chicago',
      },
      // ADDED KERRY AND EMILY HERE
      attendees: [
        { email: 'Kerry.kern@kernovate.com' },
        { email: 'emily.borst@kernovate.com' },
        { email: 'info@kernovate.com' }
      ],
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'email', minutes: 24 * 60 }, // 1 day before
          { method: 'popup', minutes: 60 }, // 1 hour before
        ],
      },
    };

    const response = await calendar.events.insert({
      calendarId: 'primary',
      requestBody: event,
      sendUpdates: 'all', // This sends the email invite to the attendees
    });

    console.log(`Calendar event created for ${pickup.confirmationNumber}: ${response.data.htmlLink}`);
    return response.data.id || null;
  } catch (error) {
    console.error('Failed to create calendar event:', error);
    return null;
  }
}