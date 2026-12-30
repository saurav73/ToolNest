import React, { useEffect, useRef, useState } from 'react';
import ToolLayout from '../../components/ToolLayout.jsx';
import FileDrop from '../../components/FileDrop.jsx';
import { downloadBlob, loadImageFromFile } from '../../lib/files.js';

const FAQS = [
  {
    q: 'What can a QR code contain?',
    a: 'Any short text: a website link, WiFi network name and password, contact details, a place on the map, a payment address, or a plain message. Phones read the code with the camera and act on the content, opening links in the browser or offering to join a network. Pick a content type above the input and the tool builds the standard format for you, so you never have to type it by hand.',
  },
  {
    q: 'How do I make a QR code for a location?',
    a: 'Pick Location above and enter the latitude and longitude, plus an optional place name. The tool builds a geo: link, the standard map format, so scanning it opens the spot in the phone map app. Right-click a spot in Google Maps, or press and hold it on a phone, to copy its coordinates. On iPhone the geo: link is less reliable, so for iPhone-heavy audiences paste a Google Maps share link into the Link or text mode instead.',
  },
  {
    q: 'How do I make a WiFi QR code?',
    a: 'Pick WiFi above, enter the network name (SSID) and password, and choose the security type: WPA/WPA2 for most home and office networks, WEP for older routers, or None for an open network. Tick "Hidden network" if the network does not broadcast its name. Scanning the code offers to join the network straight away, with no password typing.',
  },
  {
    q: 'Can I make a QR code for a contact?',
    a: 'Yes. Pick Contact above and fill in the name, phone, email, company and website. The tool builds a vCard, the standard contact format, and scanning the code on most phones offers to save the contact straight into the address book. It works well on business cards and email signatures.',
  },
  {
    q: 'How do I make a QR code for email or SMS?',
    a: 'Pick Email above and enter the address, subject and message, or pick SMS and enter the number and message. Scanning the email code opens the mail app with everything pre-filled, and scanning the SMS code opens a text message ready to send.',
  },
  {
    q: 'How do I make a WhatsApp QR code?',
    a: 'Pick WhatsApp above, enter the phone number with its country code (for example +977 for Nepal or +1 for the US), and add an optional first message. Scanning the code opens a WhatsApp chat with that number, with your message already typed, so the person only has to tap send. It suits shop counters, menus and business cards where customers would rather chat than call.',
  },
  {
    q: 'How do I make a calendar event QR code?',
    a: 'Pick Event above, enter the event title, start and optional end, place and notes. The tool builds a standard calendar entry (iCalendar) inside the code, so scanning it offers to add the event to the phone calendar with the right time, converted to each phone time zone. Tick All day for a date only event. Test the code on an iPhone and an Android phone before printing, because camera support for calendar codes varies.',
  },
  {
    q: 'Can I make many QR codes at once?',
    a: 'Yes. Scroll to "Make many codes at once", paste one link or text per line, or upload a .csv or .txt file, and generate up to 100 codes in one run. Each code uses the code and background colors picked above. Download them all as one ZIP file, which also includes a manifest that maps each file name to its row, so you can match codes to products, tables or tickets later.',
  },
  {
    q: 'Can a QR code have a logo in the middle?',
    a: 'Yes. QR codes carry error correction data, spare information woven into the pattern so the code still reads when part of it is hidden. When you add a center image here, the generator switches automatically to the highest error correction level (H), keeps the image small (about a quarter of the code) and clears the modules behind it, so phones can still scan the code reliably. Always test a logo code with your phone before printing it.',
  },
  {
    q: 'Do QR codes expire?',
    a: 'A static QR code like the ones generated here never expires. The pattern itself holds the data, with no server in between, so a printed code keeps working for as long as it stays scannable. Only dynamic codes, which point through a tracking service, can be switched off.',
  },
  {
    q: 'What size should I print a QR code?',
    a: 'Print at least 2 cm (about 0.8 inches) square for close-range scanning, and bigger for posters or signs. Download the 1024 or 2048 pixel PNG for print so edges stay sharp. Always test your printed code with a phone before producing many copies.',
  },
  {
    q: 'Is my link or text uploaded anywhere?',
    a: 'No. The QR code is drawn on your device. The text you enter and any logo you add never leave your browser.',
  },
];

const CONTENT = (
  <>
    <h2>Create a QR code in seconds</h2>
    <p>
      Pick a content type, fill in the details, and download your QR code as a
      PNG or SVG. Alongside links and plain text you can build a WiFi code
      that joins a network in one scan, a contact card that saves straight to
      the phone, a pre-filled email or SMS, a one-tap phone call, a WhatsApp chat, a calendar event, or a location
      code that opens a spot on the map. Then style
      the code with solid colors, gradients (including an Instagram gradient),
      rounded or dotted modules, shaped corner eyes, and a center image: upload
      your own logo or pick one of the built in pictures. QR codes bridge print
      and the web: menus, posters, business cards, product packaging and event
      signs all use them to send people to a page with one camera point. There
      are no watermarks, no sign-up and no download limits.
    </p>
    <h2>WiFi, contact, location and message codes</h2>
    <p>
      The content types use the standard formats phones expect, so a scan does
      the right thing without extra steps. A WiFi code carries the network name,
      password and security type, and joins the network when scanned, which
      suits cafes, guest rooms and offices far better than a password on a
      sticky note. A contact code is a vCard with name, phone, email, company
      and website, ready to save to the address book. A location code carries
      latitude and longitude, and scanning it opens the spot in the phone map
      app, which suits event venues, trailheads and shop windows far better
      than a typed address. An email code opens the
      mail app with the address, subject and message already filled in, an SMS
      code opens a text message ready to send, a phone code starts a call
      to the number, a WhatsApp code opens a chat with that number, with
      an optional first message already typed, and an event code carries a
      calendar entry with title, start, end, place and notes, so scanning it
      offers to add the event to the phone calendar, which suits invitations,
      posters and tickets far better than asking guests to type the date. Keep each code to the fields you need: a short payload
      makes a simpler pattern that scans faster and at smaller sizes.
    </p>
    <h2>Make many codes at once</h2>
    <p>
      One code at a time is slow when every table, product or ticket needs its
      own. Paste a list, one link or text per line, or upload a .csv or .txt
      file, and the generator makes up to 100 codes in one run, each using the
      code and background colors picked above. Download them all as a single
      ZIP file, which also includes a manifest that maps each file name to its
      row. Rival bulk generators put this behind a paid plan, often $19 a month
      or more for 500 codes; here it is free, with no sign-up, and every code
      is drawn on your device, so the list never leaves your browser.
    </p>
    <h2>Tips for QR codes that scan every time</h2>
    <ul>
      <li>Keep the content short. Shorter text makes a simpler pattern that scans faster and at smaller sizes.</li>
      <li>Leave a quiet zone. The white border around the code is part of the standard, so do not crop it away.</li>
      <li>Mind the contrast. Dark modules on a light background scan best. The classic style uses black on white, and this tool warns you if you pick colors with weak contrast.</li>
      <li>Test before you print, on more than one phone if you can.</li>
    </ul>
    <h2>How a QR code works under the hood</h2>
    <p>
      A QR code stores your text as a pattern of dark and light squares called
      modules. Your text is first converted into a compact binary form, split
      into blocks, and then extra error correction data is calculated and woven
      in. That extra data is why a code still scans when part of it is dirty,
      folded or covered by a small logo. The three large squares in the corners
      tell the phone camera where the code is and which way up it sits, even at
      an angle or upside down. Smaller alignment squares help correct for
      curved surfaces and perspective. For plain codes this generator uses
      error correction level M, which restores about 15 percent of the data.
      When you add a center image it switches automatically to level H, which
      can rebuild roughly 30 percent, so the code keeps scanning with a picture
      in the middle.
    </p>
    <h2>Practical tips for real world use</h2>
    <ul>
      <li><strong>Shorten long links first:</strong> a short web address needs fewer modules, so the squares stay large and the code scans from farther away. Use a clean redirect on your own site if you can.</li>
      <li><strong>Size for distance:</strong> a useful rule is that the code should be about one tenth of the scanning distance. A poster read from two meters needs a code at least 20 centimeters wide.</li>
      <li><strong>Pick the right download size:</strong> 512 pixels is plenty for screens and small labels, 1024 suits documents and packaging, and 2048 is the safe choice for large print where edges must stay sharp. SVG is vector, so it scales to any size for design work.</li>
      <li><strong>Think about surface and light:</strong> glossy lamination, curved bottles and low light all make scanning harder. Use matte finishes and place codes where people can hold a phone steady in front of them.</li>
      <li><strong>Add a short instruction:</strong> a line such as Scan to see the menu tells people what they get. Codes with a clear promise get scanned far more often.</li>
    </ul>
    <h2>A worked example</h2>
    <p>
      Say you run a small cafe and want a code on each table that opens your
      menu page. You paste the menu link, which is 38 characters long, and
      download the 1024 pixel PNG. Printed at 5 centimeters square on a matte
      table card, it scans instantly from a seated position, because the pattern
      is simple and the modules are large. Compare that with encoding a full
      contact card with name, phone, email and address, which runs to several
      hundred characters. The pattern becomes dense, the printed size needs to
      grow to stay reliable, and scanning takes a moment longer. For the table
      card the short link wins. The detailed contact code belongs on your
      business card, where the phone is held close and size matters less.
    </p>
    <h2>Common mistakes to avoid</h2>
    <ul>
      <li><strong>Encoding the wrong link:</strong> a code cannot be edited after printing. Open the destination yourself, copy the address from the browser bar, and scan the finished code before the print run.</li>
      <li><strong>Reversing the colors:</strong> light squares on a dark background confuse many scanners. Keep dark modules on a light background, as the contrast warning above the preview will remind you.</li>
      <li><strong>Placing codes out of reach:</strong> a code on a billboard or the back of a moving vehicle cannot be scanned, however sharp it is. Put codes where people can stand still within arm reach or a short distance.</li>
      <li><strong>Stretching the image:</strong> resizing a square code into a rectangle in a design program distorts the modules and breaks scanning. Always scale it evenly from a corner.</li>
      <li><strong>Sending people to a page that fails on phones:</strong> test the landing page on mobile data. A perfect code that opens a slow or broken page wastes the scan entirely.</li>
    </ul>
  </>
);

/* ---------- preset center images: original flat SVG illustrations ---------- */

const SVG_BACKING = '<rect x="5" y="5" width="110" height="110" rx="24" fill="#ffffff" stroke="#e3e7ef" stroke-width="2"/>';

const PRESET_ART = [
  {
    id: 'lion',
    name: 'Lion',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">${SVG_BACKING}`
      + '<circle cx="38" cy="36" r="9" fill="#e07b00"/><circle cx="82" cy="36" r="9" fill="#e07b00"/>'
      + '<circle cx="38" cy="36" r="4.5" fill="#ffd23e"/><circle cx="82" cy="36" r="4.5" fill="#ffd23e"/>'
      + '<circle cx="60" cy="62" r="41" fill="#e07b00"/><circle cx="60" cy="62" r="33" fill="#f59e0b"/>'
      + '<circle cx="60" cy="64" r="25" fill="#ffcf4d"/>'
      + '<circle cx="51" cy="60" r="3.4" fill="#33302e"/><circle cx="69" cy="60" r="3.4" fill="#33302e"/>'
      + '<ellipse cx="60" cy="73" rx="11.5" ry="8.5" fill="#fff3d6"/>'
      + '<polygon points="54,68 66,68 60,75" fill="#a34d28"/>'
      + '<path d="M60 75 v3.5 M60 78.5 q-4.5 4.5 -9 1 M60 78.5 q4.5 4.5 9 1" stroke="#7c4a1e" stroke-width="2.2" fill="none" stroke-linecap="round"/>'
      + '<circle cx="42" cy="70" r="1.4" fill="#d97706"/><circle cx="46" cy="74" r="1.4" fill="#d97706"/><circle cx="78" cy="70" r="1.4" fill="#d97706"/><circle cx="74" cy="74" r="1.4" fill="#d97706"/>'
      + '</svg>',
  },
  {
    id: 'heart',
    name: 'Heart',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">${SVG_BACKING}`
      + '<path d="M60 101 C30 79 21 59 21 44.5 C21 30.5 31.5 21.5 44 21.5 C52.5 21.5 58 26.5 60 33.5 C62 26.5 67.5 21.5 76 21.5 C88.5 21.5 99 30.5 99 44.5 C99 59 90 79 60 101 Z" fill="#e5322d"/>'
      + '<ellipse cx="41" cy="42" rx="8" ry="5.5" fill="#ffffff" opacity="0.35" transform="rotate(-24 41 42)"/>'
      + '</svg>',
  },
  {
    id: 'star',
    name: 'Star',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">${SVG_BACKING}`
      + '<polygon points="60,26 68.5,49.5 93.5,50 74,65.8 80.5,90 60,76 39.5,90 46,65.8 26.5,50 51.5,49.5" fill="#f5b301" stroke="#dd8f00" stroke-width="2.5" stroke-linejoin="round"/>'
      + '</svg>',
  },
  {
    id: 'smiley',
    name: 'Smiley',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">${SVG_BACKING}`
      + '<circle cx="60" cy="60" r="37" fill="#ffd93b" stroke="#eab308" stroke-width="2.5"/>'
      + '<circle cx="46.5" cy="52" r="4.6" fill="#33302e"/><circle cx="73.5" cy="52" r="4.6" fill="#33302e"/>'
      + '<path d="M41.5 68 Q60 85.5 78.5 68" stroke="#33302e" stroke-width="4.5" fill="none" stroke-linecap="round"/>'
      + '<circle cx="39" cy="64" r="5.5" fill="#ffb020" opacity="0.55"/><circle cx="81" cy="64" r="5.5" fill="#ffb020" opacity="0.55"/>'
      + '</svg>',
  },
  {
    id: 'camera',
    name: 'Camera',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">${SVG_BACKING}`
      + '<rect x="47" y="33" width="26" height="13" rx="5" fill="#374151"/>'
      + '<rect x="24" y="42" width="72" height="52" rx="13" fill="#374151"/>'
      + '<circle cx="60" cy="68" r="16" fill="#1f2937" stroke="#f9fafb" stroke-width="4.5"/>'
      + '<circle cx="60" cy="68" r="6" fill="#9ca3af"/>'
      + '<circle cx="85" cy="53" r="3.6" fill="#f9fafb"/>'
      + '</svg>',
  },
];

const presetUrl = (art) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(art.svg);

/* ---------- themes and gradients ---------- */

const THEMES = [
  { id: 'classic', name: 'Classic', fg: '#000000', bg: '#ffffff', gradient: null, dots: 'square', cornerSq: 'square', cornerDot: 'square' },
  { id: 'instagram', name: 'Instagram', fg: '#d300c5', bg: '#ffffff', gradient: 'instagram', dots: 'rounded', cornerSq: 'extra-rounded', cornerDot: 'dot' },
  { id: 'ocean', name: 'Ocean Blue', fg: '#0b5fa5', bg: '#eaf6ff', gradient: null, dots: 'rounded', cornerSq: 'extra-rounded', cornerDot: 'dot' },
  { id: 'forest', name: 'Forest Green', fg: '#177245', bg: '#edf9f0', gradient: null, dots: 'rounded', cornerSq: 'extra-rounded', cornerDot: 'dot' },
  { id: 'sunset', name: 'Sunset Orange', fg: '#dd5e08', bg: '#fff3e4', gradient: null, dots: 'dots', cornerSq: 'dot', cornerDot: 'dot' },
  { id: 'royal', name: 'Royal Purple', fg: '#5b21b6', bg: '#f1ebff', gradient: null, dots: 'rounded', cornerSq: 'extra-rounded', cornerDot: 'dot' },
  { id: 'crimson', name: 'Crimson', fg: '#b91c1c', bg: '#fff1f1', gradient: null, dots: 'square', cornerSq: 'square', cornerDot: 'square' },
];

const GRADIENTS = {
  instagram: { name: 'Instagram', stops: ['#7638fa', '#d300c5', '#ff0069', '#ff7a00'] },
  ocean: { name: 'Deep Ocean', stops: ['#38bdf8', '#2563eb', '#1e3a8a'] },
  sunset: { name: 'Warm Sunset', stops: ['#f59e0b', '#f97316', '#ef4444'] },
  berry: { name: 'Berry Violet', stops: ['#7c3aed', '#c026d3', '#db2777'] },
};

const PREVIEW_SIZE = 280;

function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255; const g = (n >> 8) & 255; const b = n & 255;
  const f = (c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

export default function QrGenerator() {
  const [text, setText] = useState('');
  const [mode, setMode] = useState('text'); // text | wifi | vcard | email | sms | phone | whatsapp | geo | event
  const [wifi, setWifi] = useState({ ssid: '', password: '', security: 'WPA', hidden: false });
  const [showWifiPassword, setShowWifiPassword] = useState(false);
  const [vcard, setVcard] = useState({ firstName: '', lastName: '', phone: '', email: '', org: '', title: '', website: '' });
  const [email, setEmail] = useState({ to: '', subject: '', body: '' });
  const [sms, setSms] = useState({ number: '', message: '' });
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState({ number: '', message: '' });
  const [geo, setGeo] = useState({ lat: '', lng: '', label: '' });
  const [event, setEvent] = useState({ title: '', start: '', end: '', allDay: false, location: '', notes: '' });
  const [fg, setFg] = useState('#000000');
  const [bg, setBg] = useState('#ffffff');
  const [gradientId, setGradientId] = useState('');
  const [dotsType, setDotsType] = useState('square');
  const [cornerSqType, setCornerSqType] = useState('square');
  const [cornerDotType, setCornerDotType] = useState('square');
  const [center, setCenter] = useState({ kind: 'none' });
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [bulkFormat, setBulkFormat] = useState('png-512'); // png-512 | png-1024 | svg
  const [bulkItems, setBulkItems] = useState([]); // { content, name, dataUrl, ext, blob }
  const [bulkWorking, setBulkWorking] = useState('');
  const [bulkNote, setBulkNote] = useState('');
  const [bulkZipping, setBulkZipping] = useState(false);
  const bulkFileRef = useRef(null);

  const bulkLines = bulkText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  const containerRef = useRef(null);
  const qrRef = useRef(null);
  const libRef = useRef(null);

  const gradient = gradientId ? GRADIENTS[gradientId] : null;
  const moduleLum = gradient
    ? Math.min(...gradient.stops.map(luminance))
    : luminance(fg);
  const bgLum = luminance(bg);
  const contrast = (Math.max(moduleLum, bgLum) + 0.05) / (Math.min(moduleLum, bgLum) + 0.05);
  const darkBackground = bgLum < moduleLum;
  const lowContrast = !darkBackground && contrast < 2.2;

  const centerImageUrl = center.kind === 'preset'
    ? presetUrl(PRESET_ART.find((a) => a.id === center.id))
    : center.kind === 'upload' ? center.dataUrl : undefined;

  /* ---------- content-type payloads: the standard formats phones expect ---------- */

  const escapeWifi = (s) => s.replace(/([\\;,:"])/g, '\\$1');
  const escapeVcard = (s) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');

  const wifiPayload = () => {
    if (!wifi.ssid.trim()) return '';
    let out = `WIFI:T:${wifi.security};S:${escapeWifi(wifi.ssid.trim())};`;
    if (wifi.security !== 'nopass' && wifi.password) out += `P:${escapeWifi(wifi.password)};`;
    if (wifi.hidden) out += 'H:true;';
    return `${out};`;
  };

  const vcardPayload = () => {
    const hasAny = vcard.firstName.trim() || vcard.lastName.trim() || vcard.phone.trim() || vcard.email.trim() || vcard.org.trim() || vcard.website.trim();
    if (!hasAny) return '';
    const lines = ['BEGIN:VCARD', 'VERSION:3.0'];
    lines.push(`N:${escapeVcard(vcard.lastName.trim())};${escapeVcard(vcard.firstName.trim())};;;`);
    const fn = [vcard.firstName.trim(), vcard.lastName.trim()].filter(Boolean).join(' ');
    if (fn) lines.push(`FN:${escapeVcard(fn)}`);
    if (vcard.org.trim()) lines.push(`ORG:${escapeVcard(vcard.org.trim())}`);
    if (vcard.title.trim()) lines.push(`TITLE:${escapeVcard(vcard.title.trim())}`);
    if (vcard.phone.trim()) lines.push(`TEL;TYPE=CELL:${escapeVcard(vcard.phone.trim())}`);
    if (vcard.email.trim()) lines.push(`EMAIL:${escapeVcard(vcard.email.trim())}`);
    if (vcard.website.trim()) lines.push(`URL:${escapeVcard(vcard.website.trim())}`);
    lines.push('END:VCARD');
    return lines.join('\n');
  };

  const emailPayload = () => {
    if (!email.to.trim()) return '';
    const params = [];
    if (email.subject.trim()) params.push(`subject=${encodeURIComponent(email.subject.trim())}`);
    if (email.body.trim()) params.push(`body=${encodeURIComponent(email.body.trim())}`);
    return `mailto:${email.to.trim()}${params.length ? `?${params.join('&')}` : ''}`;
  };

  const smsPayload = () => {
    if (!sms.number.trim()) return '';
    return `SMSTO:${sms.number.trim()}${sms.message.trim() ? `:${sms.message.trim()}` : ''}`;
  };

  const phonePayload = () => (phone.trim() ? `tel:${phone.trim()}` : '');

  /* WhatsApp click-to-chat link: wa.me needs digits only, country code
     first, no plus sign or leading zeros. An optional message rides in
     ?text= so the chat opens with it already typed. */
  const whatsappDigits = whatsapp.number.replace(/\D/g, '').replace(/^0+/, '');
  const whatsappValid = whatsappDigits.length >= 7 && whatsappDigits.length <= 15;
  const whatsappError = mode === 'whatsapp' && whatsapp.number.trim() && !whatsappValid
    ? 'Enter the full number with country code, for example +977 98XXXXXXXX. WhatsApp needs 7 to 15 digits.'
    : '';
  const whatsappPayload = () => {
    if (!whatsappValid) return '';
    const msg = whatsapp.message.trim();
    return `https://wa.me/${whatsappDigits}${msg ? `?text=${encodeURIComponent(msg)}` : ''}`;
  };

  /* geo: link (RFC 5870): latitude -90 to 90, longitude -180 to 180, rounded
     to 6 decimals (about 11 cm). An optional label rides in the Android
     ?q=LAT,LNG(NAME) form so the pin shows a name. Out-of-range values are
     flagged instead of encoded, the 2qrc pattern. */
  const roundCoord = (n) => String(Math.round(n * 1e6) / 1e6);
  const geoLat = parseFloat(geo.lat);
  const geoLng = parseFloat(geo.lng);
  const geoValid = Number.isFinite(geoLat) && geoLat >= -90 && geoLat <= 90
    && Number.isFinite(geoLng) && geoLng >= -180 && geoLng <= 180;
  const geoError = mode === 'geo' && (geo.lat.trim() || geo.lng.trim()) && !geoValid
    ? 'Enter a latitude between -90 and 90 and a longitude between -180 and 180.'
    : '';
  const geoPayload = () => {
    if (!geoValid) return '';
    const lat = roundCoord(geoLat);
    const lng = roundCoord(geoLng);
    const label = geo.label.trim();
    return label
      ? `geo:${lat},${lng}?q=${lat},${lng}(${encodeURIComponent(label)})`
      : `geo:${lat},${lng}`;
  };

  /* Calendar event (iCalendar VEVENT, RFC 5545): title, UTC start and end,
     optional place and notes, commas and semicolons escaped. An empty end
     means one hour; all day events use date values with the end date
     exclusive, so a one day event ends the next morning in the data. */
  const escapeIcal = (v) => v.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
  const icalUtc = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const eventStart = event.start ? new Date(event.start) : null;
  const eventEnd = event.end ? new Date(event.end) : null;
  const eventError = mode === 'event' && event.title.trim() && event.start
    && (!eventStart || Number.isNaN(eventStart.getTime()) || (eventEnd && (Number.isNaN(eventEnd.getTime()) || (event.allDay ? eventEnd < eventStart : eventEnd <= eventStart))))
    ? 'The event end must be after the start. Fix the dates, or clear the end to use one hour.'
    : '';
  const eventPayload = () => {
    if (!event.title.trim() || !eventStart || Number.isNaN(eventStart.getTime()) || eventError) return '';
    const lines = ['BEGIN:VEVENT', `SUMMARY:${escapeIcal(event.title.trim())}`];
    if (event.allDay) {
      const day = (d) => d.toISOString().slice(0, 10).replace(/-/g, '');
      const last = eventEnd || eventStart;
      const exclusive = new Date(Date.UTC(last.getUTCFullYear(), last.getUTCMonth(), last.getUTCDate() + 1));
      lines.push(`DTSTART;VALUE=DATE:${day(eventStart)}`, `DTEND;VALUE=DATE:${day(exclusive)}`);
    } else {
      const end = eventEnd || new Date(eventStart.getTime() + 60 * 60 * 1000);
      lines.push(`DTSTART:${icalUtc(eventStart)}`, `DTEND:${icalUtc(end)}`);
    }
    if (event.location.trim()) lines.push(`LOCATION:${escapeIcal(event.location.trim())}`);
    if (event.notes.trim()) lines.push(`DESCRIPTION:${escapeIcal(event.notes.trim())}`);
    lines.push('END:VEVENT');
    return lines.join('\n');
  };

  const payload = mode === 'text' ? text
    : mode === 'wifi' ? wifiPayload()
    : mode === 'vcard' ? vcardPayload()
    : mode === 'email' ? emailPayload()
    : mode === 'sms' ? smsPayload()
    : mode === 'geo' ? geoPayload()
    : mode === 'whatsapp' ? whatsappPayload()
    : mode === 'event' ? eventPayload()
    : phonePayload();

  const buildOptions = (size) => {
    const cornerColor = gradient ? gradient.stops[0] : fg;
    return {
      width: size,
      height: size,
      type: 'canvas',
      data: payload,
      margin: Math.max(8, Math.round(size * 0.045)),
      qrOptions: { errorCorrectionLevel: center.kind === 'none' ? 'M' : 'H' },
      dotsOptions: gradient
        ? {
          type: dotsType,
          gradient: {
            type: 'linear',
            rotation: Math.PI / 4,
            colorStops: gradient.stops.map((c, i) => ({ offset: i / (gradient.stops.length - 1), color: c })),
          },
        }
        : { type: dotsType, color: fg },
      backgroundOptions: { color: bg },
      cornersSquareOptions: { type: cornerSqType, color: cornerColor },
      cornersDotOptions: { type: cornerDotType, color: cornerColor },
      image: centerImageUrl,
      imageOptions: {
        crossOrigin: 'anonymous',
        hideBackgroundDots: true,
        imageSize: 0.22,
        margin: Math.max(3, Math.round(size * 0.014)),
      },
    };
  };

  /* live preview: actual generated code via qr-code-styling */
  useEffect(() => {
    let cancelled = false;
    const container = containerRef.current;
    if (!container) return undefined;
    if (!payload.trim()) {
      container.innerHTML = '';
      qrRef.current = null;
      setError('');
      return undefined;
    }
    (async () => {
      try {
        if (!libRef.current) {
          const mod = await import('qr-code-styling');
          libRef.current = mod.default || mod;
        }
        if (cancelled) return;
        if (!qrRef.current) {
          qrRef.current = new libRef.current(buildOptions(PREVIEW_SIZE));
          container.innerHTML = '';
          qrRef.current.append(container);
        } else {
          await qrRef.current.update(buildOptions(PREVIEW_SIZE));
        }
        if (!cancelled) setError('');
      } catch (e) {
        if (!cancelled) setError('That text is too long to fit in a QR code. Try shortening it.');
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payload, fg, bg, gradientId, dotsType, cornerSqType, cornerDotType, center]);

  const onLogoFiles = async (files) => {
    const f = files[0];
    try {
      const { img } = await loadImageFromFile(f);
      const S = 720; const pad = 64; const box = S - pad * 2;
      const canvas = document.createElement('canvas');
      canvas.width = S; canvas.height = S;
      const ctx = canvas.getContext('2d');
      const r = 110;
      ctx.beginPath();
      ctx.roundRect(4, 4, S - 8, S - 8, r);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = '#e3e7ef';
      ctx.lineWidth = 4;
      ctx.stroke();
      const scale = Math.min(box / img.naturalWidth, box / img.naturalHeight);
      const w = img.naturalWidth * scale; const h = img.naturalHeight * scale;
      ctx.drawImage(img, (S - w) / 2, (S - h) / 2, w, h);
      setCenter({ kind: 'upload', dataUrl: canvas.toDataURL('image/png') });
      setError('');
    } catch (e) {
      setError('That image could not be loaded. Try a PNG or JPG logo.');
    }
  };

  /* ---------- bulk mode: one code per line, up to 100, ZIP download ---------- */

  const firstCsvColumn = (line) => {
    const trimmed = line.trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('"')) {
      const m = trimmed.match(/^"((?:[^"]|"")*)"/);
      if (m) return m[1].replace(/""/g, '"');
    }
    return trimmed.split(',')[0].trim().replace(/^"|"$/g, '');
  };

  const onBulkFile = async (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    try {
      const raw = await f.text();
      const isCsv = /\.csv$/i.test(f.name);
      const values = raw.split(/\r?\n/).map((l) => (isCsv ? firstCsvColumn(l) : l.trim())).filter(Boolean);
      if (!values.length) {
        setBulkNote('That file had no usable rows. Use one value per line, or a CSV with the content in the first column.');
        return;
      }
      setBulkText(values.slice(0, 100).join('\n'));
      setBulkItems([]);
      setBulkNote(values.length > 100
        ? `Loaded the first 100 rows from ${f.name}. Paste the rest in a second batch.`
        : `Loaded ${values.length} row${values.length === 1 ? '' : 's'} from ${f.name}.`);
    } catch (err) {
      setBulkNote('That file could not be read. Try a plain .csv or .txt file.');
    }
    e.target.value = '';
  };

  const generateBulk = async () => {
    if (!bulkLines.length || bulkWorking) return;
    const values = bulkLines.slice(0, 100);
    const size = bulkFormat === 'png-1024' ? 1024 : 512;
    setBulkItems([]);
    setBulkNote('');
    let QRCode;
    try {
      const mod = await import('qrcode');
      QRCode = mod.default || mod;
    } catch (e) {
      setBulkNote('The QR library could not be loaded. Check your connection and try again.');
      return;
    }
    const out = [];
    let skipped = 0;
    for (let i = 0; i < values.length; i++) {
      setBulkWorking(`Generating code ${i + 1} of ${values.length}...`);
      try {
        const name = `qr-${String(i + 1).padStart(3, '0')}.${bulkFormat === 'svg' ? 'svg' : 'png'}`;
        if (bulkFormat === 'svg') {
          const svg = await QRCode.toString(values[i], {
            type: 'svg', margin: 2, errorCorrectionLevel: 'M',
            color: { dark: fg, light: bg },
          });
          out.push({
            content: values[i], name, ext: 'svg',
            dataUrl: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
            blob: new Blob([svg], { type: 'image/svg+xml' }),
          });
        } else {
          const dataUrl = await QRCode.toDataURL(values[i], {
            width: size, margin: 2, errorCorrectionLevel: 'M',
            color: { dark: fg, light: bg },
          });
          out.push({
            content: values[i], name, ext: 'png', dataUrl,
            blob: await (await fetch(dataUrl)).blob(),
          });
        }
      } catch (e) {
        skipped += 1;
      }
      if (i % 10 === 9) await new Promise((r) => setTimeout(r, 0));
    }
    setBulkItems(out);
    setBulkWorking('');
    setBulkNote(`Made ${out.length} code${out.length === 1 ? '' : 's'}${bulkLines.length > 100 ? ' from the first 100 lines' : ''}${skipped ? `, ${skipped} line${skipped === 1 ? '' : 's'} skipped because the text was too long for a QR code` : ''}.`);
  };

  const downloadBulkZip = async () => {
    if (!bulkItems.length || bulkZipping) return;
    setBulkZipping(true);
    try {
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();
      const manifest = ['File,Content'];
      bulkItems.forEach((item) => {
        if (item.ext === 'svg') {
          zip.file(item.name, decodeURIComponent(item.dataUrl.split(',')[1]));
        } else {
          zip.file(item.name, item.dataUrl.split(',')[1], { base64: true });
        }
        manifest.push(`"${item.name}","${item.content.replace(/"/g, '""')}"`);
      });
      zip.file('manifest.csv', manifest.join('\n'));
      const blob = await zip.generateAsync({ type: 'blob' });
      downloadBlob(blob, 'qr-codes.zip');
    } catch (e) {
      setBulkNote('The ZIP download could not be created. Try again.');
    }
    setBulkZipping(false);
  };

  const downloadAs = async (ext, size) => {
    if (!payload.trim() || downloading) return;
    setDownloading(true);
    try {
      if (!libRef.current) {
        const mod = await import('qr-code-styling');
        libRef.current = mod.default || mod;
      }
      const holder = document.createElement('div');
      holder.style.position = 'absolute';
      holder.style.left = '-9999px';
      holder.style.top = '0';
      document.body.appendChild(holder);
      const tmp = new libRef.current({ ...buildOptions(size), type: ext === 'svg' ? 'svg' : 'canvas' });
      tmp.append(holder);
      await tmp.update({ ...buildOptions(size), type: ext === 'svg' ? 'svg' : 'canvas' });
      const blob = await tmp.getRawData(ext);
      holder.remove();
      if (blob) downloadBlob(blob, ext === 'svg' ? 'qrcode.svg' : `qrcode-${size}.png`);
    } catch (e) {
      setError('The download could not be created. Try a smaller size or shorter text.');
    }
    setDownloading(false);
  };

  return (
    <ToolLayout
      slug="qr-code-generator"
      path="/qr-code-generator"
      title="QR Code Generator: Location, WiFi, vCard, Link | ToolNest"
      description="Make free QR codes for links, WiFi, WhatsApp, events, locations, contacts, email and SMS, or up to 100 at once. Colors and a logo."
      h1="QR Code Generator"
      intro="Turn a link, WiFi network, contact card, email, text message, WhatsApp chat, calendar event or place on the map into a QR code, style it with colors, gradients, shapes and a center logo, and download it as PNG or SVG. The codes never expire, because your data is encoded directly into the pattern rather than stored on a server, and there is no watermark and no sign-up. Need a whole set? Paste a list below and make up to 100 codes at once, then download them as one ZIP."
      faqs={FAQS}
      content={CONTENT}
    >
      <h2 className="tool-subhead">What should the code do?</h2>
      <div className="preset-row" role="group" aria-label="QR code content type">
        {[
          { id: 'text', name: 'Link or text' },
          { id: 'wifi', name: 'WiFi' },
          { id: 'vcard', name: 'Contact' },
          { id: 'email', name: 'Email' },
          { id: 'sms', name: 'SMS' },
          { id: 'phone', name: 'Phone' },
          { id: 'whatsapp', name: 'WhatsApp' },
          { id: 'geo', name: 'Location' },
          { id: 'event', name: 'Event' },
        ].map((m) => (
          <button
            key={m.id}
            type="button"
            className={`preset-chip${mode === m.id ? ' active' : ''}`}
            onClick={() => setMode(m.id)}
          >
            {m.name}
          </button>
        ))}
      </div>

      {mode === 'text' && (
        <div className="field">
          <label htmlFor="qr-input">Link or text for your QR code</label>
          <input
            id="qr-input"
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="e.g. https://your-website.com or any text"
            autoFocus
          />
        </div>
      )}

      {mode === 'wifi' && (
        <>
          <div className="field">
            <label htmlFor="qr-wifi-ssid">Network name (SSID)</label>
            <input
              id="qr-wifi-ssid"
              type="text"
              value={wifi.ssid}
              onChange={(e) => setWifi({ ...wifi, ssid: e.target.value })}
              placeholder="e.g. CafeGuestWiFi"
              autoFocus
            />
          </div>
          <div className="row">
            <div className="field">
              <label htmlFor="qr-wifi-pass">WiFi password</label>
              <input
                id="qr-wifi-pass"
                type={showWifiPassword ? 'text' : 'password'}
                value={wifi.password}
                onChange={(e) => setWifi({ ...wifi, password: e.target.value })}
                placeholder="Network password"
                autoComplete="off"
              />
            </div>
            <div className="field">
              <label htmlFor="qr-wifi-sec">Security</label>
              <select id="qr-wifi-sec" value={wifi.security} onChange={(e) => setWifi({ ...wifi, security: e.target.value })}>
                <option value="WPA">WPA / WPA2</option>
                <option value="WEP">WEP</option>
                <option value="nopass">None (open network)</option>
              </select>
            </div>
          </div>
          <div className="checks">
            <label><input type="checkbox" checked={showWifiPassword} onChange={(e) => setShowWifiPassword(e.target.checked)} /> Show password</label>
            <label><input type="checkbox" checked={wifi.hidden} onChange={(e) => setWifi({ ...wifi, hidden: e.target.checked })} /> Hidden network (does not broadcast its name)</label>
          </div>
        </>
      )}

      {mode === 'vcard' && (
        <>
          <div className="row">
            <div className="field">
              <label htmlFor="qr-vc-first">First name</label>
              <input id="qr-vc-first" type="text" value={vcard.firstName} onChange={(e) => setVcard({ ...vcard, firstName: e.target.value })} placeholder="e.g. Maya" autoFocus />
            </div>
            <div className="field">
              <label htmlFor="qr-vc-last">Last name</label>
              <input id="qr-vc-last" type="text" value={vcard.lastName} onChange={(e) => setVcard({ ...vcard, lastName: e.target.value })} placeholder="e.g. Sharma" />
            </div>
          </div>
          <div className="row">
            <div className="field">
              <label htmlFor="qr-vc-phone">Phone</label>
              <input id="qr-vc-phone" type="tel" value={vcard.phone} onChange={(e) => setVcard({ ...vcard, phone: e.target.value })} placeholder="+977 98XXXXXXXX" />
            </div>
            <div className="field">
              <label htmlFor="qr-vc-email">Email</label>
              <input id="qr-vc-email" type="email" value={vcard.email} onChange={(e) => setVcard({ ...vcard, email: e.target.value })} placeholder="name@example.com" />
            </div>
          </div>
          <div className="row">
            <div className="field">
              <label htmlFor="qr-vc-org">Company</label>
              <input id="qr-vc-org" type="text" value={vcard.org} onChange={(e) => setVcard({ ...vcard, org: e.target.value })} placeholder="Company or organization" />
            </div>
            <div className="field">
              <label htmlFor="qr-vc-title">Job title</label>
              <input id="qr-vc-title" type="text" value={vcard.title} onChange={(e) => setVcard({ ...vcard, title: e.target.value })} placeholder="e.g. Cafe Owner" />
            </div>
          </div>
          <div className="field">
            <label htmlFor="qr-vc-web">Website</label>
            <input id="qr-vc-web" type="text" value={vcard.website} onChange={(e) => setVcard({ ...vcard, website: e.target.value })} placeholder="https://your-website.com" />
          </div>
        </>
      )}

      {mode === 'email' && (
        <>
          <div className="field">
            <label htmlFor="qr-email-to">Email address</label>
            <input id="qr-email-to" type="email" value={email.to} onChange={(e) => setEmail({ ...email, to: e.target.value })} placeholder="name@example.com" autoFocus />
          </div>
          <div className="field">
            <label htmlFor="qr-email-subject">Subject</label>
            <input id="qr-email-subject" type="text" value={email.subject} onChange={(e) => setEmail({ ...email, subject: e.target.value })} placeholder="e.g. Table booking" />
          </div>
          <div className="field">
            <label htmlFor="qr-email-body">Message</label>
            <textarea id="qr-email-body" value={email.body} onChange={(e) => setEmail({ ...email, body: e.target.value })} placeholder="The message the email should start with" />
          </div>
        </>
      )}

      {mode === 'sms' && (
        <>
          <div className="field">
            <label htmlFor="qr-sms-number">Phone number</label>
            <input id="qr-sms-number" type="tel" value={sms.number} onChange={(e) => setSms({ ...sms, number: e.target.value })} placeholder="+977 98XXXXXXXX" autoFocus />
          </div>
          <div className="field">
            <label htmlFor="qr-sms-message">Message</label>
            <textarea id="qr-sms-message" value={sms.message} onChange={(e) => setSms({ ...sms, message: e.target.value })} placeholder="The text the message should start with" />
          </div>
        </>
      )}

      {mode === 'geo' && (
        <>
          <div className="row">
            <div className="field">
              <label htmlFor="qr-geo-lat">Latitude</label>
              <input
                id="qr-geo-lat"
                type="text"
                inputMode="decimal"
                value={geo.lat}
                onChange={(e) => setGeo({ ...geo, lat: e.target.value })}
                placeholder="e.g. 27.7172"
                autoFocus
              />
            </div>
            <div className="field">
              <label htmlFor="qr-geo-lng">Longitude</label>
              <input
                id="qr-geo-lng"
                type="text"
                inputMode="decimal"
                value={geo.lng}
                onChange={(e) => setGeo({ ...geo, lng: e.target.value })}
                placeholder="e.g. 85.3240"
              />
            </div>
          </div>
          <div className="field">
            <label htmlFor="qr-geo-label">Place name (optional)</label>
            <input
              id="qr-geo-label"
              type="text"
              value={geo.label}
              onChange={(e) => setGeo({ ...geo, label: e.target.value })}
              placeholder="e.g. Thamel, Kathmandu"
            />
          </div>
          {geoError && <div className="message warn">{geoError}</div>}
          <p className="hint">Right-click a spot in Google Maps, or press and hold it on a phone, to copy its coordinates. Scanning the code opens the spot in the phone map app.</p>
        </>
      )}

      {mode === 'phone' && (
        <div className="field">
          <label htmlFor="qr-phone-number">Phone number</label>
          <input
            id="qr-phone-number"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+977 98XXXXXXXX"
            autoFocus
          />
          <p className="hint">Scanning the code starts a call to this number.</p>
        </div>
      )}

      {mode === 'whatsapp' && (
        <>
          <div className="field">
            <label htmlFor="qr-wa-number">WhatsApp number with country code</label>
            <input
              id="qr-wa-number"
              type="tel"
              value={whatsapp.number}
              onChange={(e) => setWhatsapp({ ...whatsapp, number: e.target.value })}
              placeholder="+977 98XXXXXXXX"
              autoFocus
            />
          </div>
          <div className="field">
            <label htmlFor="qr-wa-message">First message (optional)</label>
            <textarea
              id="qr-wa-message"
              value={whatsapp.message}
              onChange={(e) => setWhatsapp({ ...whatsapp, message: e.target.value })}
              placeholder="e.g. Hello, I want to book a table"
            />
          </div>
          {whatsappError && <div className="message warn">{whatsappError}</div>}
          <p className="hint">Scanning the code opens a WhatsApp chat with this number, with the message already typed. Include the country code, such as +977 for Nepal or +1 for the US.</p>
        </>
      )}

      {mode === 'event' && (
        <>
          <div className="field">
            <label htmlFor="qr-event-title">Event title</label>
            <input id="qr-event-title" type="text" value={event.title} onChange={(e) => setEvent({ ...event, title: e.target.value })} placeholder="e.g. Maya and Arjun wedding" autoFocus />
          </div>
          <div className="checks">
            <label><input type="checkbox" checked={event.allDay} onChange={(e) => setEvent({ ...event, allDay: e.target.checked, start: '', end: '' })} /> All day event (dates only, no times)</label>
          </div>
          <div className="row">
            <div className="field">
              <label htmlFor="qr-event-start">Starts</label>
              <input id="qr-event-start" type={event.allDay ? 'date' : 'datetime-local'} value={event.start} onChange={(e) => setEvent({ ...event, start: e.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="qr-event-end">Ends (optional)</label>
              <input id="qr-event-end" type={event.allDay ? 'date' : 'datetime-local'} value={event.end} onChange={(e) => setEvent({ ...event, end: e.target.value })} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="qr-event-location">Place (optional)</label>
            <input id="qr-event-location" type="text" value={event.location} onChange={(e) => setEvent({ ...event, location: e.target.value })} placeholder="e.g. City Hall, Main Street" />
          </div>
          <div className="field">
            <label htmlFor="qr-event-notes">Notes (optional)</label>
            <textarea id="qr-event-notes" value={event.notes} onChange={(e) => setEvent({ ...event, notes: e.target.value })} placeholder="e.g. Doors open 30 minutes early" />
          </div>
          {eventError && <div className="message warn">{eventError}</div>}
          <p className="hint">Scanning the code offers to add this event to the phone calendar. Enter the time where the event happens; with no end time the event lasts one hour. Test it on an iPhone and an Android phone before printing, because camera support varies.</p>
        </>
      )}

      <div className="qr-stage">
        <div className="qr-canvas" ref={containerRef} aria-label="QR code preview" />
        {!payload.trim() && !error && <p className="hint">Your QR code preview will appear here as soon as you type something. Try a style below to see it change live.</p>}
      </div>

      {error && <div className="message err">{error}</div>}
      {darkBackground && (
        <div className="message warn">Your background is darker than the code modules. Most scanners need dark modules on a light background, so this code may not scan. Swap the two colors or pick a lighter background.</div>
      )}
      {!darkBackground && lowContrast && (
        <div className="message warn">These colors have weak contrast, which makes scanning unreliable, especially in low light or small prints. Choose a darker module color or a lighter background.</div>
      )}

      <h2 className="tool-subhead">Style</h2>
      <div className="preset-row" role="group" aria-label="Style presets">
        {THEMES.map((t) => (
          <button
            key={t.id}
            type="button"
            className="preset-chip"
            onClick={() => {
              setFg(t.fg); setBg(t.bg); setGradientId(t.gradient || '');
              setDotsType(t.dots); setCornerSqType(t.cornerSq); setCornerDotType(t.cornerDot);
            }}
          >
            <span
              className="chip-swatch"
              style={{ background: t.gradient ? `linear-gradient(45deg, ${GRADIENTS[t.gradient].stops.join(', ')})` : t.fg }}
            />
            {t.name}
          </button>
        ))}
      </div>

      <div className="color-grid">
        <div className="field">
          <label htmlFor="qr-fg">Code color</label>
          <input id="qr-fg" type="color" value={fg} disabled={!!gradient} onChange={(e) => setFg(e.target.value)} />
          {gradient && <span className="hint">Gradient fill is on, so the single code color is not used.</span>}
        </div>
        <div className="field">
          <label htmlFor="qr-bg">Background color</label>
          <input id="qr-bg" type="color" value={bg} onChange={(e) => setBg(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="qr-gradient">Fill</label>
          <select id="qr-gradient" value={gradientId} onChange={(e) => setGradientId(e.target.value)}>
            <option value="">Solid color</option>
            {Object.entries(GRADIENTS).map(([id, g]) => <option key={id} value={id}>{g.name} gradient</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="qr-dots">Module shape</label>
          <select id="qr-dots" value={dotsType} onChange={(e) => setDotsType(e.target.value)}>
            <option value="square">Squares</option>
            <option value="rounded">Rounded</option>
            <option value="dots">Dots (circles)</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="qr-corner-sq">Corner eyes</label>
          <select id="qr-corner-sq" value={cornerSqType} onChange={(e) => setCornerSqType(e.target.value)}>
            <option value="square">Square</option>
            <option value="extra-rounded">Rounded</option>
            <option value="dot">Circle</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="qr-corner-dot">Corner centers</label>
          <select id="qr-corner-dot" value={cornerDotType} onChange={(e) => setCornerDotType(e.target.value)}>
            <option value="square">Square</option>
            <option value="dot">Circle</option>
          </select>
        </div>
      </div>

      <h2 className="tool-subhead">Center image</h2>
      <p className="hint">
        A center image uses the highest error correction (level H) automatically, so the code still scans.
        Keep it modest: the image covers about a quarter of the code.
      </p>
      <div className="preset-row" role="group" aria-label="Center image choices">
        <button type="button" className={`preset-chip${center.kind === 'none' ? ' active' : ''}`} onClick={() => setCenter({ kind: 'none' })}>None</button>
        {PRESET_ART.map((a) => (
          <button
            key={a.id}
            type="button"
            className={`preset-chip${center.kind === 'preset' && center.id === a.id ? ' active' : ''}`}
            onClick={() => setCenter({ kind: 'preset', id: a.id })}
          >
            <img className="chip-art" src={presetUrl(a)} alt="" aria-hidden="true" />
            {a.name}
          </button>
        ))}
        <button type="button" className={`preset-chip${center.kind === 'upload' ? ' active' : ''}`} onClick={() => document.getElementById('qr-logo-drop')?.scrollIntoView({ block: 'nearest' })}>
          Your logo
        </button>
      </div>
      <div id="qr-logo-drop">
        <FileDrop accept="image/png,image/jpeg,image/webp,image/svg+xml" onFiles={onLogoFiles} label="Drop your logo here, or click to upload one" />
      </div>

      <h2 className="tool-subhead">Download</h2>
      <div className="btn-row">
        {[512, 1024, 2048].map((s) => (
          <button key={s} type="button" className="btn" disabled={!payload.trim() || downloading} onClick={() => downloadAs('png', s)}>
            PNG {s}px
          </button>
        ))}
        <button type="button" className="btn" disabled={!payload.trim() || downloading} onClick={() => downloadAs('svg', 1024)}>
          SVG
        </button>
      </div>
      {!payload.trim() && <p className="hint">Type your link or text above to enable downloads.</p>}

      <h2 className="tool-subhead">Make many codes at once</h2>
      <p className="hint">
        Paste one link or text per line, or upload a .csv or .txt file, and get a QR code for each row, up to 100 at a time.
        Bulk codes use the code and background colors picked above. Download them all as one ZIP, which also includes a manifest
        that maps each file name to its row.
      </p>
      <div className="field">
        <label htmlFor="qr-bulk-input">One link or text per line</label>
        <textarea
          id="qr-bulk-input"
          rows={6}
          value={bulkText}
          onChange={(e) => { setBulkText(e.target.value); setBulkItems([]); setBulkNote(''); }}
          placeholder={'https://your-website.com/menu\nhttps://your-website.com/contact\nhttps://your-website.com/book-a-table'}
        />
      </div>
      <input
        ref={bulkFileRef}
        type="file"
        accept=".csv,.txt,text/csv,text/plain"
        style={{ display: 'none' }}
        onChange={onBulkFile}
        aria-hidden="true"
        tabIndex={-1}
      />
      <div className="row">
        <div className="field">
          <label htmlFor="qr-bulk-format">Bulk format</label>
          <select id="qr-bulk-format" value={bulkFormat} onChange={(e) => setBulkFormat(e.target.value)}>
            <option value="png-512">PNG 512px</option>
            <option value="png-1024">PNG 1024px</option>
            <option value="svg">SVG</option>
          </select>
        </div>
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={() => bulkFileRef.current && bulkFileRef.current.click()}>
          Upload a .csv or .txt file
        </button>
        <button type="button" className="btn" disabled={!bulkLines.length || !!bulkWorking} onClick={generateBulk}>
          {bulkWorking || `Generate ${bulkLines.length} code${bulkLines.length === 1 ? '' : 's'}`}
        </button>
        {bulkItems.length > 1 && (
          <button type="button" className="btn secondary" disabled={bulkZipping} onClick={downloadBulkZip}>
            {bulkZipping ? 'Building ZIP...' : `Download all as ZIP (${bulkItems.length} codes)`}
          </button>
        )}
      </div>
      {bulkNote && <p className="hint">{bulkNote}</p>}
      {bulkItems.length > 0 && (
        <div className="file-results">
          {bulkItems.map((item) => (
            <div className="file-row" key={item.name}>
              <img src={item.dataUrl} alt="" className="file-thumb" />
              <span className="file-name">{item.name}</span>
              <span className="file-size">{item.content.length > 60 ? `${item.content.slice(0, 60)}...` : item.content}</span>
              <button type="button" className="btn secondary" onClick={() => downloadBlob(item.blob, item.name)}>Download</button>
            </div>
          ))}
        </div>
      )}
    </ToolLayout>
  );
}
