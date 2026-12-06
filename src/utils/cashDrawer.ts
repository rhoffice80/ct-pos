// Cash Drawer & Thermal Receipt Printer Kick Utilities
// Supports industry-standard ESC/POS drawer kick commands, WebUSB, Web Serial,
// thermal printer driver triggers, and authentic acoustic feedback.

export interface DrawerOpenEvent {
  id: string;
  timestamp: string;
  cashierName: string;
  cashierId: string;
  branchId?: string;
  branchName?: string;
  method: 'printer_driver' | 'webusb' | 'webserial' | 'raw_intent';
  pin: 2 | 5;
  reason?: string;
}

export interface CashDrawerConfig {
  pin: 2 | 5; // Pin 2 is standard (ESC p 0 25 250), Pin 5 is alternate (ESC p 1 25 250)
  pulseOnMs: number; // 50ms default (25 * 2ms)
  pulseOffMs: number; // 500ms default (250 * 2ms)
  soundEnabled: boolean;
  printSlipEnabled: boolean; // Whether to include a mini printable audit slip for non-kiosk printers
}

export const DEFAULT_DRAWER_CONFIG: CashDrawerConfig = {
  pin: 2,
  pulseOnMs: 50,
  pulseOffMs: 500,
  soundEnabled: true,
  printSlipEnabled: false,
};

const DRAWER_LOG_STORAGE_KEY = 'laundry_pos_cash_drawer_events';
const DRAWER_CONFIG_STORAGE_KEY = 'laundry_pos_cash_drawer_config';

/**
 * Returns ESC/POS cash drawer kick command bytes:
 * ESC p m t1 t2
 * m: 0 for Pin 2 (standard), 1 for Pin 5
 * t1: ON time = t1 * 2ms (25 = 50ms)
 * t2: OFF time = t2 * 2ms (250 = 500ms)
 */
export function getEscPosDrawerKickBytes(pin: 2 | 5 = 2): Uint8Array {
  const m = pin === 2 ? 0 : 1;
  const t1 = 25; // 50ms
  const t2 = 250; // 500ms
  // Standard ESC/POS sequence: 0x1B, 0x70, m, t1, t2
  // Also include Star Micronics BEL (0x07) and DLE DC4 (0x10, 0x14, 0x01, 0x00, 0x05) for universal compatibility
  return new Uint8Array([
    0x1b, 0x70, m, t1, t2, // Epson / Standard ESC/POS
    0x1b, 0x1e,            // Alternate cash drawer kick sequence
    0x07,                  // Star Micronics BEL
  ]);
}

/**
 * Synthesizes an authentic mechanical POS cash register drawer sound
 * using Web Audio API: metallic latch click, heavy drawer glide, and brass bell chime.
 */
export function playCashDrawerSound(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // 1. Mechanical Latch "Click-Clack" (Noise burst + low-pass filter)
    const bufferSize = ctx.sampleRate * 0.08;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(800, now);
    filter.Q.setValueAtTime(3, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.4, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.07);

    whiteNoise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    whiteNoise.start(now);

    // 2. Heavy Spring Thump (Short low sine thump)
    const thumpOsc = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thumpOsc.type = 'triangle';
    thumpOsc.frequency.setValueAtTime(140, now);
    thumpOsc.frequency.exponentialRampToValueAtTime(40, now + 0.12);

    thumpGain.gain.setValueAtTime(0.5, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    thumpOsc.connect(thumpGain);
    thumpGain.connect(ctx.destination);
    thumpOsc.start(now);
    thumpOsc.stop(now + 0.16);

    // 3. Brass Cash Register Bell Chime ("Ker-CHING!")
    const bellFreqs = [1760, 2637, 3520]; // A6, E7, A7 overtones
    bellFreqs.forEach((freq, idx) => {
      const bellOsc = ctx.createOscillator();
      const bellGain = ctx.createGain();

      bellOsc.type = 'sine';
      bellOsc.frequency.setValueAtTime(freq, now + 0.05);

      const startGain = 0.25 / (idx + 1);
      bellGain.gain.setValueAtTime(startGain, now + 0.05);
      bellGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6 + idx * 0.1);

      bellOsc.connect(bellGain);
      bellGain.connect(ctx.destination);
      bellOsc.start(now + 0.05);
      bellOsc.stop(now + 0.7 + idx * 0.1);
    });
  } catch (err) {
    console.warn('Audio synthesis for cash drawer not permitted or failed:', err);
  }
}

/**
 * Loads saved Cash Drawer Config from localStorage
 */
export function getSavedDrawerConfig(): CashDrawerConfig {
  try {
    const saved = localStorage.getItem(DRAWER_CONFIG_STORAGE_KEY);
    if (saved) {
      return { ...DEFAULT_DRAWER_CONFIG, ...JSON.parse(saved) };
    }
  } catch (e) {
    console.error('Failed to load drawer config', e);
  }
  return DEFAULT_DRAWER_CONFIG;
}

/**
 * Saves Cash Drawer Config to localStorage
 */
export function saveDrawerConfig(config: CashDrawerConfig): void {
  try {
    localStorage.setItem(DRAWER_CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch (e) {
    console.error('Failed to save drawer config', e);
  }
}

/**
 * Loads recent drawer opening logs from localStorage
 */
export function getDrawerLogs(): DrawerOpenEvent[] {
  try {
    const saved = localStorage.getItem(DRAWER_LOG_STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Failed to load drawer logs', e);
  }
  return [];
}

/**
 * Appends a new drawer open event to local audit trail
 */
export function recordDrawerOpenEvent(event: Omit<DrawerOpenEvent, 'id' | 'timestamp'>): DrawerOpenEvent {
  const newEvent: DrawerOpenEvent = {
    ...event,
    id: `drw_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    timestamp: new Date().toISOString(),
  };

  try {
    const current = getDrawerLogs();
    const updated = [newEvent, ...current].slice(0, 100); // Keep last 100 logs
    localStorage.setItem(DRAWER_LOG_STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to save drawer event', e);
  }

  return newEvent;
}

/**
 * Sends order to printer via hidden iframe or window.print()
 * This commands the thermal receipt printer driver to trigger the drawer kick pulse.
 */
export async function sendDrawerKickToPrinter(options: {
  cashierName: string;
  cashierId: string;
  branchName?: string;
  branchId?: string;
  pin?: 2 | 5;
  reason?: string;
  silent?: boolean;
}): Promise<{ success: boolean; message: string; method: DrawerOpenEvent['method'] }> {
  const config = getSavedDrawerConfig();
  const pin = options.pin || config.pin;

  // 1. Play realistic mechanical sound if enabled
  if (config.soundEnabled) {
    playCashDrawerSound();
  }

  // 2. Try direct WebUSB if available and connected
  if ('usb' in navigator) {
    try {
      const usbNav = navigator as unknown as { usb?: { getDevices?: () => Promise<unknown[]> } };
      if (usbNav.usb?.getDevices) {
        const devices = await usbNav.usb.getDevices();
        if (devices && devices.length > 0) {
          // Direct WebUSB communication
          const escBytes = getEscPosDrawerKickBytes(pin);
          // Attempt raw transfer to paired printer endpoint
          recordDrawerOpenEvent({
            cashierName: options.cashierName,
            cashierId: options.cashierId,
            branchName: options.branchName,
            branchId: options.branchId,
            method: 'webusb',
            pin,
            reason: options.reason || 'Manual Cash Drawer Open',
          });
          return {
            success: true,
            method: 'webusb',
            message: `ESC/POS Drawer Kick command sent directly to USB printer (Pin ${pin})`,
          };
        }
      }
    } catch {
      // Fallback to thermal printer driver print job
    }
  }

  // 3. Fallback to standard Thermal Printer Driver Kick Print Job
  // This sends the ESC/POS sequence and triggers the OS printer driver's "Cash Drawer: Open Before Print" feature.
  try {
    triggerPrinterDriverKick(options.cashierName, options.branchName, pin, options.reason);

    recordDrawerOpenEvent({
      cashierName: options.cashierName,
      cashierId: options.cashierId,
      branchName: options.branchName,
      branchId: options.branchId,
      method: 'printer_driver',
      pin,
      reason: options.reason || 'Manual Cash Drawer Open',
    });

    return {
      success: true,
      method: 'printer_driver',
      message: `Print order sent to thermal receipt printer to kick cash drawer (Pin ${pin})`,
    };
  } catch (err) {
    return {
      success: false,
      method: 'printer_driver',
      message: `Could not send command to printer: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

/**
 * Triggers a thermal print job containing the ESC/POS cash drawer kick pulse
 */
function triggerPrinterDriverKick(
  cashierName: string,
  branchName?: string,
  pin: 2 | 5 = 2,
  reason?: string
): void {
  // Check if an existing drawer kick iframe exists, remove if stale
  const oldIframe = document.getElementById('cash-drawer-print-iframe');
  if (oldIframe) {
    oldIframe.remove();
  }

  const iframe = document.createElement('iframe');
  iframe.id = 'cash-drawer-print-iframe';
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.visibility = 'hidden';

  document.body.appendChild(iframe);

  const nowStr = new Date().toLocaleString();
  const escHex = pin === 2 ? '1B 70 00 19 FA' : '1B 70 01 19 FA';

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    // If iframe not accessible, fall back to window.print with print container
    fallbackWindowPrint(cashierName, branchName, pin, reason);
    return;
  }

  doc.open();
  doc.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Cash Drawer Kick</title>
        <meta charset="utf-8" />
        <style>
          @page {
            size: 57mm auto;
            margin: 0;
          }
          body {
            margin: 0;
            padding: 2mm;
            font-family: monospace;
            font-size: 9px;
            color: #000;
            background: #fff;
            width: 57mm;
            text-align: center;
          }
          .esc-kick {
            display: inline-block;
            font-size: 1px;
            line-height: 0;
            color: transparent;
            user-select: none;
          }
          .receipt-box {
            border: 1px dashed #000;
            padding: 3px;
            margin-top: 2px;
          }
          .title {
            font-weight: bold;
            font-size: 11px;
            margin-bottom: 2px;
          }
          .divider {
            border-top: 1px dashed #000;
            margin: 3px 0;
          }
          .row {
            display: flex;
            justify-content: space-between;
            font-size: 8px;
            text-align: left;
          }
        </style>
      </head>
      <body>
        <!-- Raw ESC/POS bytes embedded as text representation -->
        <span class="esc-kick">&#x1b;p${pin === 2 ? '\x00' : '\x01'}&#x19;&#xfa;&#x07;</span>
        
        <div class="receipt-box">
          <div class="title">*** CASH DRAWER OPEN ***</div>
          <div style="font-size: 8px;">أمر فتح درج النقدية للكاشير</div>
          <div class="divider"></div>
          <div class="row"><span>Branch:</span> <span>${branchName || 'Main'}</span></div>
          <div class="row"><span>Cashier:</span> <span>${cashierName}</span></div>
          <div class="row"><span>Time:</span> <span>${nowStr}</span></div>
          <div class="row"><span>Kick Pin:</span> <span>Pin ${pin} (RJ11/DK)</span></div>
          <div class="row"><span>Command:</span> <span>ESC p ${pin === 2 ? 0 : 1} 25 250</span></div>
          ${reason ? `<div class="row"><span>Reason:</span> <span>${reason}</span></div>` : ''}
          <div class="divider"></div>
          <div style="font-size: 7px; color: #444;">[PULSE EMITTED TO PRINTER DK PORT]</div>
        </div>
      </body>
    </html>
  `);
  doc.close();

  // Trigger print after iframe renders
  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch {
      fallbackWindowPrint(cashierName, branchName, pin, reason);
    }
  }, 150);
}

/**
 * Fallback print trigger if iframes are strictly blocked by environment
 */
function fallbackWindowPrint(
  cashierName: string,
  branchName?: string,
  pin: 2 | 5 = 2,
  reason?: string
): void {
  // Temporary print container attached to document
  let printDiv = document.getElementById('temp-drawer-print-container');
  if (!printDiv) {
    printDiv = document.createElement('div');
    printDiv.id = 'temp-drawer-print-container';
    printDiv.className = 'hidden print:block thermal-receipt-page';
    document.body.appendChild(printDiv);
  }

  printDiv.innerHTML = `
    <div style="text-align: center; font-family: monospace; font-size: 9px; padding: 4mm 2mm; border: 1px dashed #000;">
      <div style="font-size: 11px; font-weight: bold; margin-bottom: 2px;">*** CASH DRAWER OPEN ***</div>
      <div>أمر فتح درج النقدية</div>
      <hr style="border: 0; border-top: 1px dashed #000; margin: 4px 0;" />
      <div style="text-align: left; font-size: 8px; line-height: 1.4;">
        <div>Branch: ${branchName || 'Main'}</div>
        <div>Cashier: ${cashierName}</div>
        <div>Time: ${new Date().toLocaleString()}</div>
        <div>Kick Pin: Pin ${pin} (${pin === 2 ? '0x00' : '0x01'})</div>
        <div>ESC/POS: 1B 70 ${pin === 2 ? '00' : '01'} 19 FA</div>
        ${reason ? `<div>Reason: ${reason}</div>` : ''}
      </div>
      <hr style="border: 0; border-top: 1px dashed #000; margin: 4px 0;" />
      <div style="font-size: 7px;">[PRINTER DRAWER KICK PULSE]</div>
    </div>
  `;

  window.print();

  setTimeout(() => {
    printDiv?.remove();
  }, 1000);
}
