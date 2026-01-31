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
  // Time format: "9 AM - 10 AM" or "10 AM - 11 AM", etc.
  const match = timeStr.match(/(\d+)\s*(AM|PM)\s*-\s*(\d+)\s*(AM|PM)/i);
  if (!match) {
    return { startHour: 9, endHour: 10 };
  }

  let startHour = parseInt(match[1]);
  const startPeriod = match[2].toUpperCase();
  let endHour = parseInt(match[3]);
  const endPeriod = match[4].toUpperCase();

  if (startPeriod === 'PM' && startHour !== 12) startHour += 12;
  if (startPeriod === 'AM' && startHour === 12) startHour = 0;
  if (endPeriod === 'PM' && endHour !== 12) endHour += 12;
  if (endPeriod === 'AM' && endHour === 12) endHour = 0;

  return { startHour, endHour };
}

export async function createPickupCalendarEvent(pickup: PickupRequest): Promise<string | null> {
  try {
    const calendar = await getUncachableGoogleCalendarClient();
    const items = getItemsList(pickup);
    const { startHour, endHour } = parseTimeSlot(pickup.scheduledTime);

    // Parse the scheduled date and set times
    const dateStr = pickup.scheduledDate; // Format: YYYY-MM-DD
    const startDateTime = new Date(`${dateStr}T${startHour.toString().padStart(2, '0')}:00:00`);
    const endDateTime = new Date(`${dateStr}T${endHour.toString().padStart(2, '0')}:00:00`);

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
        dateTime: startDateTime.toISOString(),
        timeZone: 'America/Chicago',
      },
      end: {
        dateTime: endDateTime.toISOString(),
        timeZone: 'America/Chicago',
      },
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
    });

    console.log(`Calendar event created for ${pickup.confirmationNumber}: ${response.data.htmlLink}`);
    return response.data.id || null;
  } catch (error) {
    console.error('Failed to create calendar event:', error);
    return null;
  }
}
