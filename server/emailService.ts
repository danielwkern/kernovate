import { getUncachableGmailClient } from './gmailClient';
import type { PickupRequest, AgencyReferral, Pickup, PickupItem } from '@shared/schema';
import fs from 'fs';
import path from 'path';

function formatDate(dateStr: string): string {
  const date = new Date(dateStr + "T12:00:00");
  return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

function getItemsList(request: PickupRequest): string[] {
  const items: string[] = [];
  if (request.hasMattress) items.push(`${request.mattressSize || ''} Mattress`.trim());
  if (request.hasBoxSpring) items.push(`${request.boxSpringSize || ''} Box Spring`.trim());
  if (request.hasBedFrame) items.push(`${request.bedFrameSize || ''} Bed Frame`.trim());
  if (request.hasMattressTopper) items.push(`${request.mattressTopperSize || ''} Mattress Topper`.trim());
  if (request.hasAdjustableBase) items.push(`${request.adjustableBaseSize || ''} Adjustable Base`.trim());
  return items;
}

function createPickupConfirmationEmail(pickup: PickupRequest): string {
  const items = getItemsList(pickup);
  const isDropOff = pickup.serviceType === "dropoff";
  const serviceLabel = isDropOff ? "Drop-Off" : "Pickup";

  const whatsNext = isDropOff
    ? `<li>Bring your items to the drop-off location by your scheduled time</li>
                  <li>Our team will be ready to receive your items</li>
                  <li>We'll responsibly recycle your mattress materials</li>`
    : `<li>Place your items outside by your scheduled pickup time</li>
                  <li>Our team will arrive during your selected time window</li>
                  <li>We'll responsibly recycle your mattress materials</li>`;

  const addressLabel = isDropOff ? "📍 Drop-Off Location" : "📍 Address";

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${serviceLabel} Confirmation - Kernovate</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 20px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
          <!-- Header -->
          <tr>
            <td style="background-color: #6FA34D; padding: 30px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">Kernovate</h1>
              <p style="color: #D8CFC4; margin: 8px 0 0 0; font-size: 14px;">Mattress Recycling & BEDS Program</p>
            </td>
          </tr>

          <!-- Success Badge -->
          <tr>
            <td style="padding: 40px 30px 20px 30px; text-align: center;">
              <div style="display: inline-block; background-color: #6FA34D; border-radius: 50%; width: 80px; height: 80px; line-height: 80px;">
                <span style="color: #ffffff; font-size: 40px;">✓</span>
              </div>
              <h2 style="color: #333333; margin: 20px 0 10px 0; font-size: 24px;">${serviceLabel} Scheduled!</h2>
              <p style="color: #666666; margin: 0; font-size: 16px;">Your mattress recycling ${serviceLabel.toLowerCase()} has been confirmed.</p>
            </td>
          </tr>

          <!-- Confirmation Number -->
          <tr>
            <td style="padding: 0 30px;">
              <div style="background-color: #f8f9fa; border-radius: 8px; padding: 20px; text-align: center; border: 2px dashed #6FA34D;">
                <p style="color: #666666; margin: 0 0 5px 0; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;">Confirmation Number</p>
                <p style="color: #6FA34D; margin: 0; font-size: 28px; font-weight: 700; font-family: monospace;">${pickup.confirmationNumber}</p>
              </div>
            </td>
          </tr>

          <!-- Booking Details -->
          <tr>
            <td style="padding: 30px;">
              <h3 style="color: #333333; margin: 0 0 20px 0; font-size: 18px; border-bottom: 2px solid #D8CFC4; padding-bottom: 10px;">Booking Details</h3>

              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #eeeeee;">
                    <span style="color: #666666; font-size: 14px;">📅 Date & Time</span>
                  </td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #eeeeee; text-align: right;">
                    <span style="color: #333333; font-size: 14px; font-weight: 600;">${formatDate(pickup.scheduledDate)}, ${pickup.scheduledTime}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #eeeeee;">
                    <span style="color: #666666; font-size: 14px;">${addressLabel}</span>
                  </td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #eeeeee; text-align: right;">
                    <span style="color: #333333; font-size: 14px; font-weight: 600;">
                      ${pickup.address1}${pickup.address2 ? `, ${pickup.address2}` : ''}<br>
                      ${pickup.city}, ${pickup.state} ${pickup.zip}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #eeeeee;">
                    <span style="color: #666666; font-size: 14px;">📦 Items</span>
                  </td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #eeeeee; text-align: right;">
                    <span style="color: #333333; font-size: 14px; font-weight: 600;">${items.join(', ')}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0;">
                    <span style="color: #666666; font-size: 14px;">💰 Total Paid</span>
                  </td>
                  <td style="padding: 12px 0; text-align: right;">
                    <span style="color: #6FA34D; font-size: 20px; font-weight: 700;">$${pickup.amount}.00</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- What's Next -->
          <tr>
            <td style="padding: 0 30px 30px 30px;">
              <div style="background-color: #FFF8E7; border-radius: 8px; padding: 20px; border-left: 4px solid #D4A845;">
                <h4 style="color: #333333; margin: 0 0 10px 0; font-size: 16px;">What's Next?</h4>
                <ul style="color: #666666; margin: 0; padding: 0 0 0 20px; font-size: 14px; line-height: 1.8;">
                  ${whatsNext}
                </ul>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #eeeeee;">
              <p style="color: #666666; margin: 0 0 10px 0; font-size: 14px;">
                Need to reschedule? Contact us at<br>
                <a href="mailto:info@kernovate.com" style="color: #6FA34D; text-decoration: none; font-weight: 600;">info@kernovate.com</a>
              </p>
              <p style="color: #999999; margin: 20px 0 0 0; font-size: 12px;">
                Kernovate • McLean County, Illinois<br>
                Diverting mattresses from landfills, one mattress at a time.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

function getReferralManifest(referral: AgencyReferral): string[] {
  const items: string[] = [];
  if (referral.mattressTwin && referral.mattressTwin > 0) items.push(`${referral.mattressTwin}x Twin Mattress`);
  if (referral.mattressFull && referral.mattressFull > 0) items.push(`${referral.mattressFull}x Full Mattress`);
  if (referral.mattressQueen && referral.mattressQueen > 0) items.push(`${referral.mattressQueen}x Queen Mattress`);
  if (referral.mattressKing && referral.mattressKing > 0) items.push(`${referral.mattressKing}x King Mattress`);
  if (referral.boxspringTwin && referral.boxspringTwin > 0) items.push(`${referral.boxspringTwin}x Twin Boxspring`);
  if (referral.boxspringFull && referral.boxspringFull > 0) items.push(`${referral.boxspringFull}x Full Boxspring`);
  if (referral.boxspringQueen && referral.boxspringQueen > 0) items.push(`${referral.boxspringQueen}x Queen Boxspring`);
  if (referral.boxspringKing && referral.boxspringKing > 0) items.push(`${referral.boxspringKing}x King Boxspring`);
  return items;
}

function getFundingStatusHtml(referral: AgencyReferral): { label: string; detail: string; color: string } {
  switch (referral.fundingSource) {
    case 'agency_invoice':
      return {
        label: 'Agency Invoice',
        detail: `Your agency will be invoiced $${referral.amount}.00 for the delivery fee.`,
        color: '#3B82F6',
      };
    case 'hardship_waiver':
      return {
        label: 'Hardship Waiver (Pending Review)',
        detail: 'The waiver request has been submitted and is under review. No payment is required at this time.',
        color: '#8B5CF6',
      };
    default:
      return {
        label: 'Paid',
        detail: `Payment of $${referral.amount}.00 has been confirmed.`,
        color: '#6FA34D',
      };
  }
}

function createReferralConfirmationEmail(referral: AgencyReferral, stripeInvoiceId?: string | null): string {
  const items = getReferralManifest(referral);
  const funding = getFundingStatusHtml(referral);
  const isWarehousePickup = referral.fulfillmentType === 'warehouse_pickup';
  const typeLabel = isWarehousePickup ? 'Warehouse Pickup' : 'Delivery';
  const payBillUrl = (referral.fundingSource === 'agency_invoice' && stripeInvoiceId)
    ? `https://kernovate.com/invoice/${stripeInvoiceId}`
    : null;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>BEDS Referral Confirmation - Kernovate</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 20px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
          <tr>
            <td style="background-color: #6FA34D; padding: 30px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">Kernovate</h1>
              <p style="color: #D8CFC4; margin: 8px 0 0 0; font-size: 14px;">BEDS Program — ${typeLabel} Confirmation</p>
            </td>
          </tr>

          <tr>
            <td style="padding: 40px 30px 20px 30px; text-align: center;">
              <div style="display: inline-block; background-color: #6FA34D; border-radius: 50%; width: 80px; height: 80px; line-height: 80px;">
                <span style="color: #ffffff; font-size: 40px;">✓</span>
              </div>
              <h2 style="color: #333333; margin: 20px 0 10px 0; font-size: 24px;">Referral Submitted!</h2>
              <p style="color: #666666; margin: 0; font-size: 16px;">A BEDS ${typeLabel.toLowerCase()} has been scheduled for your client.</p>
            </td>
          </tr>

          <tr>
            <td style="padding: 0 30px;">
              <div style="background-color: #f8f9fa; border-radius: 8px; padding: 20px; text-align: center; border: 2px dashed #6FA34D;">
                <p style="color: #666666; margin: 0 0 5px 0; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;">Confirmation Number</p>
                <p style="color: #6FA34D; margin: 0; font-size: 28px; font-weight: 700; font-family: monospace;">${referral.confirmationNumber}</p>
              </div>
            </td>
          </tr>

          <tr>
            <td style="padding: 30px;">
              <h3 style="color: #333333; margin: 0 0 20px 0; font-size: 18px; border-bottom: 2px solid #D8CFC4; padding-bottom: 10px;">Referral Details</h3>

              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #eeeeee;">
                    <span style="color: #666666; font-size: 14px;">Agency</span>
                  </td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #eeeeee; text-align: right;">
                    <span style="color: #333333; font-size: 14px; font-weight: 600;">${referral.agencyName}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #eeeeee;">
                    <span style="color: #666666; font-size: 14px;">Case Manager</span>
                  </td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #eeeeee; text-align: right;">
                    <span style="color: #333333; font-size: 14px; font-weight: 600;">${referral.caseManagerName || 'N/A'}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #eeeeee;">
                    <span style="color: #666666; font-size: 14px;">Client</span>
                  </td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #eeeeee; text-align: right;">
                    <span style="color: #333333; font-size: 14px; font-weight: 600;">${referral.clientName}${referral.clientPhone ? ` (${referral.clientPhone})` : ''}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #eeeeee;">
                    <span style="color: #666666; font-size: 14px;">Household Type</span>
                  </td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #eeeeee; text-align: right;">
                    <span style="color: #333333; font-size: 14px; font-weight: 600;">${referral.householdType || 'N/A'}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #eeeeee;">
                    <span style="color: #666666; font-size: 14px;">📅 Date & Time</span>
                  </td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #eeeeee; text-align: right;">
                    <span style="color: #333333; font-size: 14px; font-weight: 600;">${formatDate(referral.scheduledDate)}, ${referral.scheduledTime}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #eeeeee;">
                    <span style="color: #666666; font-size: 14px;">📍 ${isWarehousePickup ? 'Pickup' : 'Delivery'} Address</span>
                  </td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #eeeeee; text-align: right;">
                    <span style="color: #333333; font-size: 14px; font-weight: 600;">
                      ${referral.address1}${referral.address2 ? `, ${referral.address2}` : ''}<br>
                      ${referral.city}, ${referral.state} ${referral.zip}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #eeeeee;">
                    <span style="color: #666666; font-size: 14px;">📦 Items</span>
                  </td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #eeeeee; text-align: right;">
                    <span style="color: #333333; font-size: 14px; font-weight: 600;">${items.length > 0 ? items.join(', ') : 'None specified'}</span>
                  </td>
                </tr>
                ${referral.urgencyLevel ? `
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #eeeeee;">
                    <span style="color: #666666; font-size: 14px;">⚡ Urgency</span>
                  </td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #eeeeee; text-align: right;">
                    <span style="color: ${referral.urgencyLevel === 'High' ? '#DC2626' : '#333333'}; font-size: 14px; font-weight: 600;">${referral.urgencyLevel}</span>
                  </td>
                </tr>
                ` : ''}
                <tr>
                  <td style="padding: 12px 0;">
                    <span style="color: #666666; font-size: 14px;">💳 Funding</span>
                  </td>
                  <td style="padding: 12px 0; text-align: right;">
                    <span style="color: ${funding.color}; font-size: 16px; font-weight: 700;">${funding.label}</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding: 0 30px 30px 30px;">
              <div style="background-color: #FFF8E7; border-radius: 8px; padding: 20px; border-left: 4px solid #D4A845;">
                <h4 style="color: #333333; margin: 0 0 10px 0; font-size: 16px;">What's Next?</h4>
                <ul style="color: #666666; margin: 0; padding: 0 0 0 20px; font-size: 14px; line-height: 1.8;">
                  ${isWarehousePickup
                    ? '<li>Pick up the items from Kernovate Warehouse on the scheduled date</li>'
                    : '<li>Our team will deliver the items to the client on the scheduled date</li>'}
                  <li>${funding.detail}</li>
                  <li>Contact us to reschedule if needed</li>
                </ul>
              </div>
            </td>
          </tr>

          ${payBillUrl ? `
          <tr>
            <td style="padding: 0 30px 30px 30px; text-align: center;">
              <p style="color: #333333; margin: 0 0 16px 0; font-size: 15px; font-weight: 600;">Ready to pay your invoice?</p>
              <a href="${payBillUrl}" target="_blank" style="display: inline-block; background-color: #16a34a; color: #ffffff; text-decoration: none; font-size: 16px; font-weight: 700; padding: 14px 36px; border-radius: 8px; letter-spacing: 0.3px;">
                Pay Bill
              </a>
              <p style="color: #999999; margin: 12px 0 0 0; font-size: 12px;">
                Or copy this link: <a href="${payBillUrl}" style="color: #6FA34D;">${payBillUrl}</a>
              </p>
            </td>
          </tr>
          ` : ''}

          <tr>
            <td style="background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #eeeeee;">
              <p style="color: #666666; margin: 0 0 10px 0; font-size: 14px;">
                Questions? Contact us at<br>
                <a href="mailto:info@kernovate.com" style="color: #6FA34D; text-decoration: none; font-weight: 600;">info@kernovate.com</a>
              </p>
              <p style="color: #999999; margin: 20px 0 0 0; font-size: 12px;">
                Kernovate • McLean County, Illinois<br>
                Beds Emergency Delivery Service — No one turned away.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

function sanitizeMimeHeader(value: string): string {
  return value.replace(/[\r\n]/g, ' ').trim();
}

function createRawEmail(to: string, subject: string, htmlContent: string): string {
  const boundary = 'boundary_' + Date.now().toString(16);

  const emailLines = [
    'From: Kernovate <info@kernovate.com>',
    `To: ${sanitizeMimeHeader(to)}`,
    `Cc: Kerry.kern@kernovate.com, emily.borst@kernovate.com, daniel.kern@kernovate.com`,
    `Subject: ${sanitizeMimeHeader(subject)}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    '',
    'Your Kernovate mattress pickup has been confirmed. Please view this email in an HTML-capable email client for full details.',
    '',
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    '',
    htmlContent,
    '',
    `--${boundary}--`,
  ];

  return Buffer.from(emailLines.join('\r\n'))
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function createRawEmailWithAttachment(
  to: string,
  subject: string,
  htmlContent: string,
  pdfBuffer: Buffer,
  pdfFilename: string,
): string {
  const outerBoundary = 'outer_' + Date.now().toString(16);
  const altBoundary = 'alt_' + (Date.now() + 1).toString(16);
  const pdfBase64 = pdfBuffer.toString('base64');

  const lines: string[] = [
    'From: Kernovate <info@kernovate.com>',
    `To: ${to}`,
    `Cc: Kerry.kern@kernovate.com, emily.borst@kernovate.com, daniel.kern@kernovate.com`,
    `Subject: ${subject}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/mixed; boundary="${outerBoundary}"`,
    '',
    `--${outerBoundary}`,
    `Content-Type: multipart/alternative; boundary="${altBoundary}"`,
    '',
    `--${altBoundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    '',
    'Please view this email in an HTML-capable client to see your invoice details. The PDF invoice is attached.',
    '',
    `--${altBoundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    '',
    htmlContent,
    '',
    `--${altBoundary}--`,
    '',
    `--${outerBoundary}`,
    `Content-Type: application/pdf; name="${pdfFilename}"`,
    'Content-Transfer-Encoding: base64',
    `Content-Disposition: attachment; filename="${pdfFilename}"`,
    '',
    ...pdfBase64.match(/.{1,76}/g)!,
    '',
    `--${outerBoundary}--`,
  ];

  return Buffer.from(lines.join('\r\n'))
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function createInvoiceEmailHtml(
  recipientName: string,
  invoiceNumber: string,
  totalDisplay: string,
  dueDateDisplay: string,
  payLink: string | null,
  lineRows: string,
  subjectLine: string,
  logoDataUri: string | null,
): string {
  const achBlock = `
      <tr>
        <td style="padding: 0 30px 20px 30px;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f0f5f2; border-left: 4px solid #6FA34D; border-radius: 4px; padding: 0;">
            <tr>
              <td style="padding: 14px 16px;">
                <p style="color: #1B2A4A; font-size: 12px; font-weight: 700; margin: 0 0 8px 0; text-transform: uppercase; letter-spacing: 0.5px;">ACH Payment Information</p>
                <table cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="color: #555555; font-size: 13px; padding: 1px 0; width: 130px;">Bank:</td>
                    <td style="color: #1A1A1A; font-size: 13px; font-weight: 600; padding: 1px 0;">PNC Bank</td>
                  </tr>
                  <tr>
                    <td style="color: #555555; font-size: 13px; padding: 1px 0;">ACH Routing:</td>
                    <td style="color: #1A1A1A; font-size: 13px; font-weight: 600; padding: 1px 0;">${process.env.ACH_ROUTING ?? "071921891"}</td>
                  </tr>
                  <tr>
                    <td style="color: #555555; font-size: 13px; padding: 1px 0;">Account Number:</td>
                    <td style="color: #1A1A1A; font-size: 13px; font-weight: 600; padding: 1px 0;">${process.env.ACH_ACCOUNT ?? "4767652176"}</td>
                  </tr>
                  <tr>
                    <td style="color: #555555; font-size: 13px; padding: 4px 0 1px 0;">Payable to:</td>
                    <td style="color: #1A1A1A; font-size: 13px; font-weight: 600; padding: 4px 0 1px 0;">Kernovate Inc.</td>
                  </tr>
                </table>
                <p style="color: #888888; font-size: 11px; margin: 8px 0 0 0;">Checks: 107 Caroline St, Bloomington, IL 61701</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>`;

  const paySection = payLink
    ? `
      <tr>
        <td style="padding: 0 30px 20px 30px; text-align: center;">
          <p style="color: #333333; margin: 0 0 16px 0; font-size: 15px; font-weight: 600;">Ready to pay online?</p>
          <a href="${payLink}" target="_blank" style="display: inline-block; background-color: #6FA34D; color: #ffffff; text-decoration: none; font-size: 16px; font-weight: 700; padding: 14px 36px; border-radius: 8px; letter-spacing: 0.3px;">Pay Invoice</a>
          <p style="color: #999999; margin: 12px 0 0 0; font-size: 12px;">Or copy this link: <a href="${payLink}" style="color: #6FA34D;">${payLink}</a></p>
        </td>
      </tr>${achBlock}`
    : achBlock;

  const headerContent = logoDataUri
    ? `<img src="${logoDataUri}" alt="Kernovate" style="height: 56px; width: auto; display: block; margin: 0 auto 10px auto;" />`
    : `<h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">Kernovate</h1>`;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subjectLine}</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 20px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
          <tr>
            <td style="background-color: #6FA34D; padding: 28px 30px; text-align: center;">
              ${headerContent}
              <p style="color: #D8CFC4; margin: 6px 0 0 0; font-size: 13px;">Mattress Recycling &amp; BEDS Program</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 30px 30px 20px 30px;">
              <p style="color: #333333; font-size: 16px; margin: 0 0 6px 0;">Hello ${recipientName},</p>
              <p style="color: #555555; font-size: 15px; margin: 0 0 20px 0;">Please find your invoice <strong>${invoiceNumber}</strong> attached as a PDF. A summary is below.</p>
              <table width="100%" cellpadding="0" cellspacing="0" style="border: 1px solid #eeeeee; border-radius: 8px; overflow: hidden;">
                <tr style="background-color: #f8f9fa;">
                  <td style="padding: 10px 16px; font-size: 12px; font-weight: 600; color: #888888; text-transform: uppercase; letter-spacing: 0.5px;">Description</td>
                  <td style="padding: 10px 16px; font-size: 12px; font-weight: 600; color: #888888; text-transform: uppercase; letter-spacing: 0.5px; text-align: right;">Qty</td>
                  <td style="padding: 10px 16px; font-size: 12px; font-weight: 600; color: #888888; text-transform: uppercase; letter-spacing: 0.5px; text-align: right;">Amount</td>
                </tr>
                ${lineRows}
                <tr style="background-color: #f8f9fa;">
                  <td colspan="2" style="padding: 12px 16px; font-size: 15px; font-weight: 700; color: #1B2A4A; text-align: right;">Total Due:</td>
                  <td style="padding: 12px 16px; font-size: 15px; font-weight: 700; color: #6FA34D; text-align: right;">${totalDisplay}</td>
                </tr>
              </table>
              <p style="color: #888888; font-size: 13px; margin: 12px 0 0 0;">Due date: ${dueDateDisplay} &nbsp;·&nbsp; Net 30</p>
            </td>
          </tr>
          ${paySection}
          <tr>
            <td style="background-color: #f8f9fa; padding: 24px 30px; text-align: center; border-top: 1px solid #eeeeee;">
              <p style="color: #666666; margin: 0 0 6px 0; font-size: 14px;">Questions? Contact us at <a href="mailto:daniel.kern@kernovate.com" style="color: #6FA34D; text-decoration: none; font-weight: 600;">daniel.kern@kernovate.com</a></p>
              <p style="color: #999999; margin: 0; font-size: 12px;">Kernovate Inc. &nbsp;·&nbsp; 107 Caroline St, Bloomington, IL 61701 &nbsp;·&nbsp; EIN: 41-2681068</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

export async function sendBrandedInvoiceEmail(opts: {
  to: string;
  recipientName: string;
  invoiceNumber: string;
  totalDisplay: string;
  dueDateDisplay: string;
  payLink: string | null;
  lineRows: string;
  pdfBuffer: Buffer;
  pdfFilename: string;
  subject: string;
}): Promise<boolean> {
  try {
    const gmail = await getUncachableGmailClient();

    // Load logo from public folder and embed as base64 data URI
    let logoDataUri: string | null = null;
    try {
      const logoPath = path.resolve('client/public/logo.png');
      const logoBuffer = fs.readFileSync(logoPath);
      logoDataUri = `data:image/png;base64,${logoBuffer.toString('base64')}`;
    } catch {
      console.warn('[Invoice] Logo file not found, falling back to text header');
    }

    const htmlContent = createInvoiceEmailHtml(
      opts.recipientName,
      opts.invoiceNumber,
      opts.totalDisplay,
      opts.dueDateDisplay,
      opts.payLink,
      opts.lineRows,
      opts.subject,
      logoDataUri,
    );
    const raw = createRawEmailWithAttachment(
      opts.to,
      opts.subject,
      htmlContent,
      opts.pdfBuffer,
      opts.pdfFilename,
    );
    await gmail.users.messages.send({ userId: 'me', requestBody: { raw } });
    console.log(`[Invoice] Branded invoice email sent to ${opts.to} — ${opts.invoiceNumber}`);
    return true;
  } catch (error) {
    console.error('[Invoice] Failed to send branded invoice email:', error);
    return false;
  }
}

export async function sendReferralConfirmationEmail(referral: AgencyReferral): Promise<boolean> {
  try {
    const gmail = await getUncachableGmailClient();
    const htmlContent = createReferralConfirmationEmail(referral, referral.stripeInvoiceId);
    const typeLabel = referral.fulfillmentType === 'warehouse_pickup' ? 'Pickup' : 'Delivery';
    const rawEmail = createRawEmail(
      referral.agencyEmail,
      `BEDS ${typeLabel} Confirmed - ${referral.confirmationNumber} | Kernovate`,
      htmlContent
    );

    await gmail.users.messages.send({
      userId: 'me',
      requestBody: {
        raw: rawEmail,
      },
    });

    console.log(`Referral confirmation email sent to ${referral.agencyEmail} for ${referral.confirmationNumber}`);
    return true;
  } catch (error) {
    console.error('Failed to send referral confirmation email:', error);
    return false;
  }
}

function formatWindowLabel(window: string): string {
  if (window === 'morning') return 'Morning (9 AM – 12 PM)';
  if (window === 'afternoon') return 'Afternoon (1 PM – 5 PM)';
  if (window === 'anytime') return 'Anytime';
  return window;
}

function createManualPickupPaymentEmail(pickup: Pickup & { items: PickupItem[] }, stripeUrl: string): string {
  const itemsList = pickup.items.map(i =>
    `${i.size.replace(/_/g, ' ')} ${i.itemType.replace(/_/g, ' ')}`
      .replace(/\b\w/g, c => c.toUpperCase())
  ).join(', ');

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Pickup Scheduled – Payment Required</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 20px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
          <tr>
            <td style="background-color: #6FA34D; padding: 30px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">Kernovate</h1>
              <p style="color: #D8CFC4; margin: 8px 0 0 0; font-size: 14px;">Mattress Recycling & BEDS Program</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 40px 30px 20px 30px; text-align: center;">
              <div style="display: inline-block; background-color: #D4A845; border-radius: 50%; width: 80px; height: 80px; line-height: 80px;">
                <span style="color: #ffffff; font-size: 40px;">💳</span>
              </div>
              <h2 style="color: #333333; margin: 20px 0 10px 0; font-size: 24px;">Pickup Scheduled – Payment Due</h2>
              <p style="color: #666666; margin: 0; font-size: 16px;">Hi ${pickup.customerName}, your mattress pickup has been booked. Please complete your payment to confirm.</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 0 30px 20px 30px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="border: 1px solid #eeeeee; border-radius: 8px;">
                <tr><td style="padding: 12px 16px; border-bottom: 1px solid #eeeeee;"><span style="color: #666; font-size: 13px;">📅 Date</span></td><td style="padding: 12px 16px; border-bottom: 1px solid #eeeeee; text-align: right;"><span style="color: #333; font-size: 14px; font-weight: 600;">${formatDate(pickup.scheduledDate)}</span></td></tr>
                <tr><td style="padding: 12px 16px; border-bottom: 1px solid #eeeeee;"><span style="color: #666; font-size: 13px;">🕐 Window</span></td><td style="padding: 12px 16px; border-bottom: 1px solid #eeeeee; text-align: right;"><span style="color: #333; font-size: 14px; font-weight: 600;">${formatWindowLabel(pickup.scheduledWindow)}</span></td></tr>
                <tr><td style="padding: 12px 16px; border-bottom: 1px solid #eeeeee;"><span style="color: #666; font-size: 13px;">📍 Address</span></td><td style="padding: 12px 16px; border-bottom: 1px solid #eeeeee; text-align: right;"><span style="color: #333; font-size: 14px; font-weight: 600;">${pickup.pickupAddressLine1}${pickup.pickupAddressLine2 ? ', ' + pickup.pickupAddressLine2 : ''}<br>${pickup.pickupCity}, ${pickup.pickupState} ${pickup.pickupZip}</span></td></tr>
                <tr><td style="padding: 12px 16px; border-bottom: 1px solid #eeeeee;"><span style="color: #666; font-size: 13px;">📦 Items</span></td><td style="padding: 12px 16px; border-bottom: 1px solid #eeeeee; text-align: right;"><span style="color: #333; font-size: 14px; font-weight: 600;">${itemsList}</span></td></tr>
                <tr><td style="padding: 12px 16px;"><span style="color: #666; font-size: 13px;">💰 Total Due</span></td><td style="padding: 12px 16px; text-align: right;"><span style="color: #6FA34D; font-size: 20px; font-weight: 700;">$${parseFloat(pickup.totalAmount).toFixed(2)}</span></td></tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding: 0 30px 30px 30px; text-align: center;">
              <a href="${stripeUrl}" style="display: inline-block; background-color: #6FA34D; color: #ffffff; text-decoration: none; font-size: 18px; font-weight: 700; padding: 16px 40px; border-radius: 8px;">Pay Now →</a>
              <p style="color: #999999; margin: 16px 0 0 0; font-size: 12px;">Secure payment powered by Stripe. This link expires in 24 hours.</p>
            </td>
          </tr>
          <tr>
            <td style="background-color: #f8f9fa; padding: 24px 30px; text-align: center; border-top: 1px solid #eeeeee;">
              <p style="color: #666666; margin: 0 0 6px 0; font-size: 14px;">Questions? Contact us at <a href="mailto:info@kernovate.com" style="color: #6FA34D; text-decoration: none; font-weight: 600;">info@kernovate.com</a></p>
              <p style="color: #999999; margin: 0; font-size: 12px;">Kernovate • McLean County, Illinois</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

function createManualPickupConfirmationEmail(pickup: Pickup & { items: PickupItem[] }): string {
  const itemsList = pickup.items.map(i =>
    `${i.size.replace(/_/g, ' ')} ${i.itemType.replace(/_/g, ' ')}`
      .replace(/\b\w/g, c => c.toUpperCase())
  ).join(', ');

  const paymentLabel: Record<string, string> = {
    cash_on_pickup: 'Cash on Pickup',
    invoice: 'Invoice',
    waived: 'Waived',
    stripe_link: 'Card (link to follow)',
  };

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Pickup Scheduled – Kernovate</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 20px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
          <tr>
            <td style="background-color: #6FA34D; padding: 30px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">Kernovate</h1>
              <p style="color: #D8CFC4; margin: 8px 0 0 0; font-size: 14px;">Mattress Recycling & BEDS Program</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 40px 30px 20px 30px; text-align: center;">
              <div style="display: inline-block; background-color: #6FA34D; border-radius: 50%; width: 80px; height: 80px; line-height: 80px;">
                <span style="color: #ffffff; font-size: 40px;">✓</span>
              </div>
              <h2 style="color: #333333; margin: 20px 0 10px 0; font-size: 24px;">Pickup Scheduled!</h2>
              <p style="color: #666666; margin: 0; font-size: 16px;">Hi ${pickup.customerName}, your mattress pickup has been confirmed.</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 0 30px 30px 30px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="border: 1px solid #eeeeee; border-radius: 8px;">
                <tr><td style="padding: 12px 16px; border-bottom: 1px solid #eeeeee;"><span style="color: #666; font-size: 13px;">📅 Date</span></td><td style="padding: 12px 16px; border-bottom: 1px solid #eeeeee; text-align: right;"><span style="color: #333; font-size: 14px; font-weight: 600;">${formatDate(pickup.scheduledDate)}</span></td></tr>
                <tr><td style="padding: 12px 16px; border-bottom: 1px solid #eeeeee;"><span style="color: #666; font-size: 13px;">🕐 Window</span></td><td style="padding: 12px 16px; border-bottom: 1px solid #eeeeee; text-align: right;"><span style="color: #333; font-size: 14px; font-weight: 600;">${formatWindowLabel(pickup.scheduledWindow)}</span></td></tr>
                <tr><td style="padding: 12px 16px; border-bottom: 1px solid #eeeeee;"><span style="color: #666; font-size: 13px;">📍 Address</span></td><td style="padding: 12px 16px; border-bottom: 1px solid #eeeeee; text-align: right;"><span style="color: #333; font-size: 14px; font-weight: 600;">${pickup.pickupAddressLine1}${pickup.pickupAddressLine2 ? ', ' + pickup.pickupAddressLine2 : ''}<br>${pickup.pickupCity}, ${pickup.pickupState} ${pickup.pickupZip}</span></td></tr>
                <tr><td style="padding: 12px 16px; border-bottom: 1px solid #eeeeee;"><span style="color: #666; font-size: 13px;">📦 Items</span></td><td style="padding: 12px 16px; border-bottom: 1px solid #eeeeee; text-align: right;"><span style="color: #333; font-size: 14px; font-weight: 600;">${itemsList}</span></td></tr>
                <tr><td style="padding: 12px 16px; border-bottom: 1px solid #eeeeee;"><span style="color: #666; font-size: 13px;">💳 Payment</span></td><td style="padding: 12px 16px; border-bottom: 1px solid #eeeeee; text-align: right;"><span style="color: #333; font-size: 14px; font-weight: 600;">${paymentLabel[pickup.paymentMethod] ?? pickup.paymentMethod}</span></td></tr>
                <tr><td style="padding: 12px 16px;"><span style="color: #666; font-size: 13px;">💰 Total</span></td><td style="padding: 12px 16px; text-align: right;"><span style="color: #6FA34D; font-size: 20px; font-weight: 700;">$${parseFloat(pickup.totalAmount).toFixed(2)}</span></td></tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="background-color: #f8f9fa; padding: 24px 30px; text-align: center; border-top: 1px solid #eeeeee;">
              <p style="color: #666666; margin: 0 0 6px 0; font-size: 14px;">Questions? Contact us at <a href="mailto:info@kernovate.com" style="color: #6FA34D; text-decoration: none; font-weight: 600;">info@kernovate.com</a></p>
              <p style="color: #999999; margin: 0; font-size: 12px;">Kernovate • McLean County, Illinois</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

export async function sendManualPickupStripeEmail(pickup: Pickup & { items: PickupItem[] }, stripeUrl: string): Promise<boolean> {
  try {
    if (!pickup.customerEmail) return false;
    const gmail = await getUncachableGmailClient();
    const htmlContent = createManualPickupPaymentEmail(pickup, stripeUrl);
    const rawEmail = createRawEmail(
      pickup.customerEmail,
      `Payment Required – Pickup Scheduled | Kernovate`,
      htmlContent
    );
    await gmail.users.messages.send({ userId: 'me', requestBody: { raw: rawEmail } });
    console.log(`[ManualPickup] Stripe payment email sent to ${pickup.customerEmail}`);
    return true;
  } catch (error) {
    console.error('[ManualPickup] Failed to send Stripe payment email:', error);
    return false;
  }
}

export async function sendManualPickupConfirmationEmail(pickup: Pickup & { items: PickupItem[] }): Promise<boolean> {
  try {
    if (!pickup.customerEmail) return false;
    const gmail = await getUncachableGmailClient();
    const htmlContent = createManualPickupConfirmationEmail(pickup);
    const rawEmail = createRawEmail(
      pickup.customerEmail,
      `Pickup Confirmed | Kernovate`,
      htmlContent
    );
    await gmail.users.messages.send({ userId: 'me', requestBody: { raw: rawEmail } });
    console.log(`[ManualPickup] Confirmation email sent to ${pickup.customerEmail}`);
    return true;
  } catch (error) {
    console.error('[ManualPickup] Failed to send confirmation email:', error);
    return false;
  }
}

export async function sendPickupConfirmationEmail(pickup: PickupRequest): Promise<boolean> {
  try {
    const gmail = await getUncachableGmailClient();
    const htmlContent = createPickupConfirmationEmail(pickup);
    const serviceLabel = pickup.serviceType === "dropoff" ? "Drop-Off" : "Pickup";
    const rawEmail = createRawEmail(
      pickup.email,
      `${serviceLabel} Confirmed - ${pickup.confirmationNumber} | Kernovate`,
      htmlContent
    );

    await gmail.users.messages.send({
      userId: 'me',
      requestBody: {
        raw: rawEmail,
      },
    });

    console.log(`Confirmation email sent to ${pickup.email} for ${pickup.confirmationNumber}`);
    return true;
  } catch (error) {
    console.error('Failed to send confirmation email:', error);
    return false;
  }
}