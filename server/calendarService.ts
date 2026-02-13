// Calendar service for creating pickup/referral events in Google Calendar
import { getUncachableGoogleCalendarClient } from './calendarClient';
import type { PickupRequest, AgencyReferral } from '@shared/schema';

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

function getReferralManifest(referral: AgencyReferral): string {
  const pieces: string[] = [];
  if (referral.mattressTwin && referral.mattressTwin > 0) pieces.push(`${referral.mattressTwin}x Twin Mattress`);
  if (referral.mattressFull && referral.mattressFull > 0) pieces.push(`${referral.mattressFull}x Full Mattress`);
  if (referral.mattressQueen && referral.mattressQueen > 0) pieces.push(`${referral.mattressQueen}x Queen Mattress`);
  if (referral.mattressKing && referral.mattressKing > 0) pieces.push(`${referral.mattressKing}x King Mattress`);
  if (referral.boxspringTwin && referral.boxspringTwin > 0) pieces.push(`${referral.boxspringTwin}x Twin Boxspring`);
  if (referral.boxspringFull && referral.boxspringFull > 0) pieces.push(`${referral.boxspringFull}x Full Boxspring`);
  if (referral.boxspringQueen && referral.boxspringQueen > 0) pieces.push(`${referral.boxspringQueen}x Queen Boxspring`);
  if (referral.boxspringKing && referral.boxspringKing > 0) pieces.push(`${referral.boxspringKing}x King Boxspring`);
  return pieces.length > 0 ? pieces.join(', ') : 'No pieces specified';
}

function getReferralAddons(referral: AgencyReferral): string[] {
  const addons: string[] = [];
  if (referral.addonSmallMove) addons.push('Small Move Service');
  if (referral.addonEvictionRescue) addons.push('Eviction Rescue');
  if (referral.addonApplianceHookup) addons.push('Appliance Hookup');
  if (referral.addonBareBoneToolkit) addons.push('Bare Bone Toolkit');
  return addons;
}

export async function createReferralCalendarEvent(referral: AgencyReferral): Promise<string | null> {
  try {
    const calendar = await getUncachableGoogleCalendarClient();
    const manifest = getReferralManifest(referral);
    const addons = getReferralAddons(referral);
    const { startHour, endHour } = parseTimeSlot(referral.scheduledTime);

    const dateStr = referral.scheduledDate;
    const startTimeStr = `${dateStr}T${startHour.toString().padStart(2, '0')}:00:00`;
    const endHourAdjusted = startHour + 2;
    const endTimeStr = `${dateStr}T${endHourAdjusted.toString().padStart(2, '0')}:00:00`;

    const accessInfo = referral.remoteAccess
      ? `\nRemote Access: ${referral.accessMethod || 'Not specified'}\nAccess Detail: ${referral.accessDetail || 'N/A'}`
      : '\nAccess: In-person / On-site';

    const event = {
      summary: `BEDS Delivery - ${referral.confirmationNumber}`,
      description: `
Kernovate BEDS Program Delivery

Confirmation #: ${referral.confirmationNumber}
Agency: ${referral.agencyName}
Agency Contact: ${referral.agencyEmail} | ${referral.agencyPhone}

Client: ${referral.clientName}

MANIFEST:
${manifest}

${addons.length > 0 ? `ADD-ONS:\n${addons.join('\n')}` : 'No add-ons'}

Address:
${referral.address1}${referral.address2 ? `\n${referral.address2}` : ''}
${referral.city}, ${referral.state} ${referral.zip}
${accessInfo}

Base Fee: $${referral.amount}.00
      `.trim(),
      location: `${referral.address1}, ${referral.city}, ${referral.state} ${referral.zip}`,
      start: {
        dateTime: startTimeStr,
        timeZone: 'America/Chicago',
      },
      end: {
        dateTime: endTimeStr,
        timeZone: 'America/Chicago',
      },
      attendees: [
        { email: 'Kerry.kern@kernovate.com' },
        { email: 'emily.borst@kernovate.com' },
        { email: 'info@kernovate.com' }
      ],
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'email', minutes: 24 * 60 },
          { method: 'popup', minutes: 60 },
        ],
      },
    };

    const response = await calendar.events.insert({
      calendarId: 'primary',
      requestBody: event,
      sendUpdates: 'all',
    });

    console.log(`Referral calendar event created for ${referral.confirmationNumber}: ${response.data.htmlLink}`);
    return response.data.id || null;
  } catch (error) {
    console.error('Failed to create referral calendar event:', error);
    return null;
  }
}

export async function createReferralTask(referral: AgencyReferral): Promise<string | null> {
  try {
    const calendar = await getUncachableGoogleCalendarClient();
    const manifest = getReferralManifest(referral);
    const addons = getReferralAddons(referral);

    const accessInfo = referral.remoteAccess
      ? `Access: ${referral.accessMethod} - ${referral.accessDetail || 'N/A'}`
      : 'Access: In-person';

    const taskDescription = `
${referral.confirmationNumber} | ${referral.agencyName}
Client: ${referral.clientName}
Address: ${referral.address1}, ${referral.city}, ${referral.state} ${referral.zip}
${accessInfo}
Pieces: ${manifest}
${addons.length > 0 ? `Add-ons: ${addons.join(', ')}` : ''}
    `.trim();

    // Create a reminder event as a task-like all-day event the day before
    const deliveryDate = new Date(referral.scheduledDate + 'T00:00:00');
    const reminderDate = new Date(deliveryDate);
    reminderDate.setDate(reminderDate.getDate() - 1);
    const reminderDateStr = reminderDate.toISOString().split('T')[0];

    const taskEvent = {
      summary: `PREP: ${referral.confirmationNumber} - ${referral.clientName}`,
      description: taskDescription,
      start: { date: reminderDateStr },
      end: { date: reminderDateStr },
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'popup', minutes: 480 },
        ],
      },
    };

    const response = await calendar.events.insert({
      calendarId: 'primary',
      requestBody: taskEvent,
    });

    console.log(`Referral prep task created for ${referral.confirmationNumber}`);
    return response.data.id || null;
  } catch (error) {
    console.error('Failed to create referral task:', error);
    return null;
  }
}