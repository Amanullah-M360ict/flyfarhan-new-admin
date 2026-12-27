import 'server-only';
import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import { launch, defaultArgs, type Browser } from 'puppeteer-core';
import { backendFetch } from '@/lib/auth/backend-fetch';
import type { TB2BFlightBookingDetails } from '../api/types';
import { buildTicketHtml as buildGdsTicket } from './ticket';
import { buildTicketHtml as buildAgencyTicket } from './agency-ticket';

type TicketKind = 'gds' | 'agent';
type DownloadOption = 'with-fare' | 'without-fare';

const chromiumVersion = '138.0.2';
const runtime = globalThis as typeof globalThis & { farhanPdfBrowser?: Promise<Browser> };

async function findLocalChrome() {
  const configured =
    process.env.PDF_CHROME_EXECUTABLE_PATH || process.env.PUPPETEER_EXECUTABLE_PATH;
  const candidates = configured
    ? [configured]
    : process.platform === 'win32'
      ? [
          path.join(
            process.env.ProgramFiles || 'C:/Program Files',
            'Google/Chrome/Application/chrome.exe'
          ),
          path.join(
            process.env['ProgramFiles(x86)'] || 'C:/Program Files (x86)',
            'Google/Chrome/Application/chrome.exe'
          ),
          path.join(process.env.LOCALAPPDATA || '', 'Google/Chrome/Application/chrome.exe'),
          path.join(
            process.env['ProgramFiles(x86)'] || 'C:/Program Files (x86)',
            'Microsoft/Edge/Application/msedge.exe'
          )
        ]
      : process.platform === 'darwin'
        ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']
        : ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
  for (const candidate of candidates) {
    try {
      await access(candidate);
      return candidate;
    } catch {
      /* Try the next installed browser. */
    }
  }
  if (configured) throw new Error('Configured PDF Chromium executable is unavailable.');
  return undefined;
}

async function launchBrowser() {
  const localChrome = await findLocalChrome();
  if (localChrome) {
    return launch({
      executablePath: localChrome,
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
  }
  if (process.platform !== 'linux')
    throw new Error('Install Chrome or configure PDF_CHROME_EXECUTABLE_PATH.');
  const { default: chromium } = await import('@sparticuz/chromium-min');
  const architecture = process.arch === 'arm64' ? 'arm64' : 'x64';
  const pack =
    process.env.PDF_CHROMIUM_PACK_URL ||
    'https://github.com/Sparticuz/chromium/releases/download/v' +
      chromiumVersion +
      '/chromium-v' +
      chromiumVersion +
      '-pack.' +
      architecture +
      '.tar';
  return launch({
    executablePath: await chromium.executablePath(pack),
    args: defaultArgs({ args: chromium.args, headless: 'shell' }),
    headless: 'shell'
  });
}

function getBrowser() {
  if (!runtime.farhanPdfBrowser) {
    const pending = launchBrowser();
    runtime.farhanPdfBrowser = pending;
    pending.then(
      (browser) => {
        browser.once('disconnected', () => {
          if (runtime.farhanPdfBrowser === pending) runtime.farhanPdfBrowser = undefined;
        });
      },
      () => {
        if (runtime.farhanPdfBrowser === pending) runtime.farhanPdfBrowser = undefined;
      }
    );
  }
  return runtime.farhanPdfBrowser;
}

function escapeTemplateFields(value: unknown): unknown {
  if (typeof value === 'string')
    return value.replace(/[&<>"']/g, (character) => '&#' + character.charCodeAt(0) + ';');
  if (Array.isArray(value)) return value.map(escapeTemplateFields);
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, escapeTemplateFields(item)])
    );
  return value;
}

function allowedImage(url: string) {
  if (url.startsWith('data:image/')) return true;
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === 'https:' &&
      ((parsed.hostname === 'm360-trabill.s3.ap-south-1.amazonaws.com' &&
        parsed.pathname.startsWith('/farhan-ota-storage/')) ||
        (parsed.hostname === 'www.b2b.flyfarhan.com.bd' &&
          ['/plan2.png', '/arrow.png'].includes(parsed.pathname)))
    );
  } catch {
    return false;
  }
}

async function generateTicket(
  data: TB2BFlightBookingDetails,
  kind: TicketKind,
  option: DownloadOption
) {
  const safeData = escapeTemplateFields({
    ...data,
    downloadOption: option
  }) as TB2BFlightBookingDetails;
  const build = kind === 'gds' ? buildGdsTicket : buildAgencyTicket;
  const logo = await readFile(path.join(process.cwd(), 'public', 'fly-farhan-2.png'));
  const html = build(safeData).replaceAll(
    '/fly-farhan-2.png',
    'data:image/png;base64,' + logo.toString('base64')
  );
  const browser = await getBrowser();
  const context = await browser.createBrowserContext();
  try {
    const page = await context.newPage();
    await page.setJavaScriptEnabled(false);
    await page.setRequestInterception(true);
    page.on('request', (request) => {
      if (request.resourceType() === 'image' && allowedImage(request.url()))
        void request.continue().catch(() => {});
      else void request.abort().catch(() => {});
    });
    await page.setContent(html, { waitUntil: ['load', 'networkidle0'], timeout: 30_000 });
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    return await page.pdf({
      format: 'A4',
      printBackground: true,
      ...(kind === 'agent'
        ? { margin: { top: '0.5cm', right: '0.5cm', bottom: '0.5cm', left: '0.5cm' } }
        : {})
    });
  } finally {
    await context.close();
  }
}

export async function ticketResponse(
  request: Request,
  kind: TicketKind,
  module: 'b2b' | 'b2c' = 'b2b'
): Promise<Response> {
  try {
    const body = await request.json().catch(() => null);
    const bookingId = Number(body?.bookingId);
    const downloadOption = body?.downloadOption;
    if (
      !Number.isSafeInteger(bookingId) ||
      bookingId <= 0 ||
      (downloadOption !== 'with-fare' && downloadOption !== 'without-fare')
    ) {
      return Response.json(
        { success: false, message: 'Invalid ticket download request.' },
        { status: 400 }
      );
    }
    const response = await backendFetch(
      '/admin/' + (module === 'b2c' ? 'btoc' : 'b2b') + '/flight-booking/' + bookingId,
      {
        headers: { Accept: 'application/json' }
      }
    );
    const result = await response.json().catch(() => null);
    if (!response.ok || result?.success !== true)
      return Response.json(
        {
          success: false,
          code: result?.code,
          message: result?.message || 'Unable to load booking.'
        },
        { status: response.ok ? 502 : response.status, headers: { 'Cache-Control': 'no-store' } }
      );
    const data = result.data as TB2BFlightBookingDetails | undefined;
    if (data && module === 'b2c') {
      const user = (
        result.data as import('@/features/b2c-flight-booking/api/types').TB2CFlightBookingDetails
      ).user_info;
      Object.assign(data, {
        booking_id: data.id,
        agency_name: user?.name || '',
        agency_info: {
          id: user?.id,
          name: user?.name || '',
          logo: user?.logo || '',
          phone: user?.phone || '',
          email: user?.email || '',
          address: ''
        }
      });
    }
    if (!data?.segment?.length || !data.traveler?.length) {
      return Response.json(
        { success: false, message: 'Flight and passenger information is required.' },
        { status: 422 }
      );
    }
    const pdf = await generateTicket(data, kind, downloadOption);
    return new Response(new Uint8Array(pdf), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition':
          'attachment; filename="' + (kind === 'agent' ? 'e-ticket.pdf' : 'ticket.pdf') + '"',
        'Cache-Control': 'private, no-store'
      }
    });
  } catch (error) {
    console.error(
      'Ticket PDF generation failed:',
      error instanceof Error ? error.message : 'Unknown error'
    );
    return Response.json(
      { success: false, message: 'Unable to generate ticket PDF. Please retry.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
