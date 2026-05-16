// Google Calendar / Tasks integration - uses Replit's Google connectors
import { google } from 'googleapis';

let calendarConnectionSettings: any;
let tasksConnectionSettings: any;

function getReplitToken(): string | null {
  return process.env.REPL_IDENTITY
    ? 'repl ' + process.env.REPL_IDENTITY
    : process.env.WEB_REPL_RENEWAL
    ? 'depl ' + process.env.WEB_REPL_RENEWAL
    : null;
}

async function getCalendarAccessToken() {
  if (
    calendarConnectionSettings &&
    calendarConnectionSettings.settings?.expires_at &&
    new Date(calendarConnectionSettings.settings.expires_at).getTime() > Date.now()
  ) {
    return calendarConnectionSettings.settings.access_token;
  }

  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = getReplitToken();

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  calendarConnectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=google-calendar',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken,
      },
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  const accessToken =
    calendarConnectionSettings?.settings?.access_token ||
    calendarConnectionSettings?.settings?.oauth?.credentials?.access_token;

  if (!calendarConnectionSettings || !accessToken) {
    throw new Error('Google Calendar not connected');
  }
  return accessToken;
}

async function getTasksAccessToken() {
  if (
    tasksConnectionSettings &&
    tasksConnectionSettings.settings?.expires_at &&
    new Date(tasksConnectionSettings.settings.expires_at).getTime() > Date.now()
  ) {
    return tasksConnectionSettings.settings.access_token;
  }

  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = getReplitToken();

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  tasksConnectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=google-tasks',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken,
      },
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  const accessToken =
    tasksConnectionSettings?.settings?.access_token ||
    tasksConnectionSettings?.settings?.oauth?.credentials?.access_token;

  if (!tasksConnectionSettings || !accessToken) {
    const err = new Error('Google Tasks connector not available');
    (err as any).code = 'TASKS_CONNECTOR_UNAVAILABLE';
    throw err;
  }
  return accessToken;
}

// WARNING: Never cache this client.
// Access tokens expire, so a new client must be created each time.
export async function getUncachableGoogleCalendarClient() {
  const accessToken = await getCalendarAccessToken();

  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({ access_token: accessToken });

  return google.calendar({ version: 'v3', auth: oauth2Client });
}

// WARNING: Never cache this client.
// Access tokens expire, so a new client must be created each time.
// Uses the google-tasks connector (Tasks scope) — separate from the Calendar connector.
export async function getUncachableGoogleTasksClient() {
  const accessToken = await getTasksAccessToken();

  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({ access_token: accessToken });

  return google.tasks({ version: 'v1', auth: oauth2Client });
}
