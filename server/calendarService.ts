// Calendar service for creating pickup/referral events in Google Calendar
import { getUncachableGoogleCalendarClient, getUncachableGoogleTasksClient } from './calendarClient';
import type { PickupRequest, AgencyReferral } from '@shared/schema';
import { gcalDateTime } from './lib/gcal';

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
  // Handles "1:00 PM", "9:00 AM", or range "9 AM - 10 AM" / "9:00 AM - 11:00 AM"
  const matches = [...timeStr.matchAll(/(\d+)(?::\d+)?\s*(AM|PM)/gi)];
  if (matches.length === 0) {
    return { startHour: 9, endHour: 10 };
  }

  const toHour = (h: string, period: string): number => {
    let hour = parseInt(h);
    if (period.toUpperCase() === 'PM' && hour !== 12) hour += 12;
    if (period.toUpperCase() === 'AM' && hour === 12) hour = 0;
    return hour;
  };

  const startHour = toHour(matches[0][1], matches[0][2]);
  const endHour = matches.length > 1
    ? toHour(matches[1][1], matches[1][2])
    : startHour + 1;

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
      summary: pickup.serviceType === 'dropoff'
        ? `Mattress Drop-Off - ${pickup.confirmationNumber}`
        : `Mattress Pickup - ${pickup.confirmationNumber}`,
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
      start: gcalDateTime(startTimeStr),
      end: gcalDateTime(endTimeStr),
      attendees: [
        { email: 'Kerry.kern@kernovate.com' },
        { email: 'emily.borst@kernovate.com' },
        { email: 'info@kernovate.com' },
        { email: 'daniel.kern@kernovate.com' }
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
    throw error;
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

export async function createReferralCalendarEvent(referral: AgencyReferral): Promise<string | null> {
  try {
    const calendar = await getUncachableGoogleCalendarClient();
    const manifest = getReferralManifest(referral);
    const { startHour, endHour } = parseTimeSlot(referral.scheduledTime);

    const dateStr = referral.scheduledDate;
    const startTimeStr = `${dateStr}T${startHour.toString().padStart(2, '0')}:00:00`;
    const endHourAdjusted = startHour + 2;
    const endTimeStr = `${dateStr}T${endHourAdjusted.toString().padStart(2, '0')}:00:00`;

    const accessInfo = referral.remoteAccess
      ? `\nRemote Access: ${referral.accessMethod || 'Not specified'}\nAccess Detail: ${referral.accessDetail || 'N/A'}`
      : '\nAccess: In-person / On-site';

    const challengesStr = referral.deliveryChallenges && referral.deliveryChallenges.length > 0
      ? `\nDelivery Challenges: ${referral.deliveryChallenges.join(', ')}`
      : '';

    const fundingLabel = referral.fundingSource === 'agency_invoice' ? 'Agency Invoice (pending)'
      : referral.fundingSource === 'hardship_waiver' ? 'Hardship Waiver (pending review)'
      : 'Credit/Debit Card';

    const event = {
      summary: `BEDS ${referral.fulfillmentType === 'warehouse_pickup' ? 'Pickup' : 'Delivery'} - ${referral.confirmationNumber}`,
      description: `
Kernovate BEDS Program ${referral.fulfillmentType === 'warehouse_pickup' ? 'Warehouse Pickup' : 'Delivery'}

Confirmation #: ${referral.confirmationNumber}
Agency: ${referral.agencyName}
Agency Contact: ${referral.agencyEmail} | ${referral.agencyPhone}
Case Manager: ${referral.caseManagerName || 'N/A'}

Client: ${referral.clientName}
Client Phone: ${referral.clientPhone || 'N/A'}
Household Type: ${referral.householdType || 'N/A'}
Urgency: ${referral.urgencyLevel || 'N/A'}
Reason: ${referral.reasonForReferral || 'N/A'}
${referral.deliveryContactName ? `Delivery Contact: ${referral.deliveryContactName}` : ''}

MANIFEST:
${manifest}

Address:
${referral.address1}${referral.address2 ? `\n${referral.address2}` : ''}
${referral.city}, ${referral.state} ${referral.zip}
${accessInfo}${challengesStr}

Funding: ${fundingLabel}
${referral.fundingSource === 'hardship_waiver' && referral.waiverReason ? `Waiver Reason: ${referral.waiverReason}` : ''}
Base Fee: $${referral.amount}.00
      `.trim(),
      location: `${referral.address1}, ${referral.city}, ${referral.state} ${referral.zip}`,
      start: gcalDateTime(startTimeStr),
      end: gcalDateTime(endTimeStr),
      attendees: [
        { email: 'Kerry.kern@kernovate.com' },
        { email: 'emily.borst@kernovate.com' },
        { email: 'info@kernovate.com' },
        { email: 'daniel.kern@kernovate.com' }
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

export async function createPickupTask(pickup: PickupRequest): Promise<string | null> {
  try {
    const tasks = await getUncachableGoogleTasksClient();
    const items = getItemsList(pickup);

    const notes = `Confirmation #: ${pickup.confirmationNumber}
Customer: ${pickup.fullName}
Phone: ${pickup.phone}
Email: ${pickup.email}

Date & Time: ${pickup.scheduledDate}, ${pickup.scheduledTime}

Address:
${pickup.address1}${pickup.address2 ? `\n${pickup.address2}` : ''}
${pickup.city}, ${pickup.state} ${pickup.zip}

Items: ${items.join(', ')}
Amount: $${pickup.amount}.00
Access Type: ${pickup.accessType}${pickup.gateCode ? `\nGate Code: ${pickup.gateCode}` : ''}${pickup.instructions ? `\nInstructions: ${pickup.instructions}` : ''}`;

    const dueDate = new Date(pickup.scheduledDate + 'T00:00:00Z').toISOString();

    const response = await tasks.tasks.insert({
      tasklist: '@default',
      requestBody: {
        title: `Recycling Pickup ${pickup.confirmationNumber} - ${pickup.fullName}`,
        notes,
        due: dueDate,
      },
    });

    console.log(`Google Tasks task created for pickup ${pickup.confirmationNumber}`);
    return response.data.id || null;
  } catch (error: any) {
    if (error?.code === 'TASKS_CONNECTOR_UNAVAILABLE') {
      console.warn(`[TASKS DISABLED] Google Tasks connector not configured — skipping task creation for pickup ${pickup.confirmationNumber}. Add a google-tasks connector in Replit integrations to enable this.`);
    } else {
      console.error('Failed to create pickup task:', error);
    }
    return null;
  }
}

export async function createReferralTask(referral: AgencyReferral): Promise<string | null> {
  try {
    const tasks = await getUncachableGoogleTasksClient();
    const manifest = getReferralManifest(referral);
    const accessInfo = referral.remoteAccess
      ? `Access: ${referral.accessMethod} - ${referral.accessDetail || 'N/A'}`
      : 'Access: In-person';

    const urgencyTag = referral.urgencyLevel === 'High' ? 'HIGH URGENCY' : referral.urgencyLevel === 'Medium' ? 'MEDIUM URGENCY' : '';
    const typeLabel = referral.fulfillmentType === 'warehouse_pickup' ? 'BEDS Warehouse Pickup' : 'BEDS Delivery';

    const notes = `Confirmation #: ${referral.confirmationNumber}
Agency: ${referral.agencyName}
Case Manager: ${referral.caseManagerName || 'N/A'}
Agency Contact: ${referral.agencyEmail} | ${referral.agencyPhone}${urgencyTag ? `\nUrgency: ${urgencyTag}` : ''}

Client: ${referral.clientName}${referral.clientPhone ? ` | ${referral.clientPhone}` : ''}
Household: ${referral.householdType || 'N/A'}

Date & Time: ${referral.scheduledDate}, ${referral.scheduledTime}

Address:
${referral.address1}${referral.address2 ? `\n${referral.address2}` : ''}
${referral.city}, ${referral.state} ${referral.zip}
${accessInfo}

Items: ${manifest}${referral.deliveryChallenges && referral.deliveryChallenges.length > 0 ? `\nChallenges: ${referral.deliveryChallenges.join(', ')}` : ''}`;

    const dueDate = new Date(referral.scheduledDate + 'T00:00:00Z').toISOString();

    const response = await tasks.tasks.insert({
      tasklist: '@default',
      requestBody: {
        title: `${typeLabel} ${referral.confirmationNumber} - ${referral.clientName}`,
        notes,
        due: dueDate,
      },
    });

    console.log(`Google Tasks task created for referral ${referral.confirmationNumber}`);
    return response.data.id || null;
  } catch (error: any) {
    if (error?.code === 'TASKS_CONNECTOR_UNAVAILABLE') {
      console.warn(`[TASKS DISABLED] Google Tasks connector not configured — skipping task creation for referral ${referral.confirmationNumber}. Add a google-tasks connector in Replit integrations to enable this.`);
    } else {
      console.error('Failed to create referral task:', error);
    }
    return null;
  }
}