/**
 * Icon Match - Drag & Drop Word Game
 * HTML5 Drag & Drop, Touch Pointer Events, Canvas FX & Web Audio API
 */

(function () {
  'use strict';

  // ---------------------------------------------------------------------------
  // DATASET
  // ---------------------------------------------------------------------------

  const LEVEL_DATASETS = [
    {
      category: 'Communication & Device',
      icon: '📱',
      items: [
        {
          id: 'item_camera',
          name: 'Camera',
          icon: `<svg viewBox="0 0 24 24" fill="none" stroke="#4F46E5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>`
        },
        {
          id: 'item_phone',
          name: 'Phone',
          icon: `<svg viewBox="0 0 24 24" fill="none" stroke="#0EA5E9" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line></svg>`
        },
        {
          id: 'item_message',
          name: 'Message',
          icon: `<svg viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>`
        },
        {
          id: 'item_facebook',
          name: 'Facebook',
          icon: `<svg viewBox="0 0 24 24" fill="#1877F2"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>`
        },
        {
          id: 'item_youtube',
          name: 'YouTube',
          icon: `<svg viewBox="0 0 24 24" fill="#FF0000"><path d="M23.498 6.163a3.003 3.003 0 0 0-2.11-2.107C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.388.511a3.002 3.002 0 0 0-2.11 2.107C0 8.053 0 12 0 12s0 3.947.502 5.837a3.003 3.003 0 0 0 2.11 2.107C4.495 20.455 12 20.455 12 20.455s7.505 0 9.388-.511a3.002 3.002 0 0 0 2.11-2.107C24 15.947 24 12 24 12s0-3.947-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>`
        },
        {
          id: 'item_viber',
          name: 'Viber',
          icon: `<svg viewBox="0 0 24 24"><path d="M11.398.002C9.473.028 5.331.344 3.014 2.467 1.294 4.177.693 6.698.623 9.82c-.06 3.11-.13 8.95 5.5 10.541v2.42s-.038.97.602 1.17c.79.25 1.24-.499 1.99-1.299l1.4-1.58c3.85.32 6.8-.419 7.14-.529.78-.25 5.181-.811 5.901-6.652.74-6.031-.36-9.831-2.34-11.551l-.01-.002c-.6-.55-3-2.3-8.37-2.32 0 0-.396-.025-1.038-.016z" fill="#7360F2"/><g transform="translate(0, 1.8)"><path d="M7.511 2.389a.955.955 0 0 0-.615.12h-.012c-.41.24-.788.54-1.148.94-.27.32-.421.639-.461.949a1.24 1.24 0 0 0 .05.541l.02.01a13.722 13.722 0 0 0 1.2 2.6 15.383 15.383 0 0 0 2.32 3.171l.03.04.04.03.03.03.03.03a15.603 15.603 0 0 0 3.18 2.33c1.32.72 2.122 1.06 2.602 1.2v.01c.14.04.268.06.398.06a1.84 1.84 0 0 0 1.102-.472c.39-.35.7-.738.93-1.148v-.01c.23-.43.15-.841-.18-1.121a13.632 13.632 0 0 0-2.15-1.54c-.51-.28-1.03-.11-1.24.17l-.45.569c-.23.28-.65.24-.65.24l-.012.01c-3.12-.8-3.95-3.959-3.95-3.959s-.04-.43.25-.65l.56-.45c.27-.22.46-.74.17-1.25a13.522 13.522 0 0 0-1.54-2.15.843.843 0 0 0-.504-.3z" fill="white"/><path d="M11.984 3.279a.3.3 0 0 0 .002.6 3.78 3.78 0 0 1 2.65 1.15 3.5 3.5 0 0 1 .9 2.57.3.3 0 0 0 .3.299l.01.012a.3.3 0 0 0 .3-.301c.03-1.19-.34-2.19-1.07-2.99-.73-.8-1.75-1.25-3.05-1.34a.3.3 0 0 0-.042 0z" fill="white"/><path d="M12.474 4.898a.305.305 0 0 0-.018.611c.99.05 1.47.55 1.53 1.58a.3.3 0 0 0 .3.29h.01a.3.3 0 0 0 .29-.32c-.07-1.34-.8-2.091-2.1-2.161a.305.305 0 0 0-.012 0z" fill="white"/></g></svg>`
        },
        {
          id: 'item_whatsapp',
          name: 'WhatsApp',
          icon: `<svg viewBox="0 0 24 24"><path d="M12.004 2C6.48 2 2 6.48 2 12.004c0 1.762.46 3.478 1.332 4.988L2 22l5.176-1.36c1.464.798 3.11 1.218 4.824 1.218 5.524 0 10.004-4.48 10.004-10.004C22.008 6.48 17.528 2 12.004 2z" fill="#25D366"/><g transform="translate(-0.5, -0.5)"><path d="M17.752 15.59c-.252.712-1.248 1.3-1.712 1.388-.424.08-1.044.148-2.884-.612-2.352-.972-3.868-3.364-3.984-3.52-.116-.156-.952-1.264-.952-2.428 0-1.164.608-1.736.824-1.968.216-.232.476-.292.636-.292.16 0 .32.004.46.008.148.008.348-.056.544.42.2.488.684 1.668.744 1.788.06.12.1.26.02.42-.08.16-.18.28-.28.4L11.5 11c-.132.148-.276.308-.12.576.156.268.692 1.144 1.484 1.848.904.808 1.66 1.056 1.896 1.172.236.116.376.1.516-.06.14-.16.608-.708.772-.948.164-.24.328-.2.552-.12.224.08 1.424.672 1.668.792.244.12.408.18.468.28.06.1.06.588-.192 1.3z" fill="white"/></g></svg>`
        },
        {
          id: 'item_gallery',
          name: 'Gallery',
          icon: `<svg viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>`
        },
        {
          id: 'item_receive_call',
          name: 'Receive Call',
          icon: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#22C55E"/><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" stroke="white" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none" transform="scale(0.5) translate(11.5, 11.5)"/></svg>`
        },
        {
          id: 'item_decline_call',
          name: 'Decline Call',
          icon: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#EF4444"/><g transform="translate(12,12) rotate(135) translate(-12,-12)"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" stroke="white" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none" transform="scale(0.5) translate(11.5, 11.5)"/></g></svg>`
        },
        {
          id: 'item_mute',
          name: 'Mute',
          icon: `<svg viewBox="0 0 24 24" fill="none" stroke="#EF4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 9.4V5a3 3 0 0 0-5.7-1.3"/><path d="M9 9v3a3 3 0 0 0 5.1 2.1"/><path d="M5 10v2a7 7 0 0 0 12 5"/><path d="M19 10v2c0 .4 0 .8-.1 1.2"/><path d="M12 19v3"/><path d="M8 22h8"/><path d="M3 3l18 18"/></svg>`
        },
        {
          id: 'item_unmute',
          name: 'Unmute',
          icon: `<svg viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v1a7 7 0 0 1-14 0v-1"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>`
        },
        {
          id: 'item_speaker',
          name: 'Speaker',
          icon: `<svg viewBox="0 0 24 24" fill="none" stroke="#6366F1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>`
        },
        {
          id: 'item_headphones',
          name: 'Headphones',
          icon: `<svg viewBox="0 0 24 24" fill="none" stroke="#EC4899" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"></path><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path></svg>`
        }
      ]
    },
    {
      category: 'Nepalese Services',
      icon: '🇳🇵',
      items: [
        {
          id: 'item_ntc',
          name: 'NTC',
          icon: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="0.5" y="0.5" width="23" height="23" rx="5.5" fill="#19398F"/><circle cx="12" cy="4.3" r="0.6" fill="#DDB94E"/><path d="M10.8 5.3C11.2 6.5 12.8 6.7 13.5 5.4C13 7 11.3 7.2 10.8 5.3Z" fill="#DDB94E"/><path d="M9.5 6.4C10.9 7.5 13.1 7.6 14.6 6.4C13.7 8.1 10.7 8.3 9.5 6.4Z" fill="#DDB94E"/><path d="M8.3 6.9C9.9 8.5 13 9 15.6 7.2" stroke="#DDB94E" stroke-width="1.1" stroke-linecap="round"/><path d="M8.4 8.1C5.8 10.3 6.6 13.7 9.4 15.2" stroke="#DDB94E" stroke-width="0.8" stroke-linecap="round"/><path d="M15.7 8.1C18.7 10.5 17.9 14.3 14.8 16.9C13.1 18.4 11.7 20 11.3 21.8" stroke="#DDB94E" stroke-width="0.8" stroke-linecap="round"/><path d="M11.5 11.2L10.9 15.8L10 17" stroke="#DDB94E" stroke-width="1.1" stroke-linecap="round"/><path d="M12.5 11.2L13.1 15.8L14 17" stroke="#DDB94E" stroke-width="1.1" stroke-linecap="round"/><path d="M12 9.2L10.9 15.6M12 9.2L13.1 15.6M11.5 11.6H12.5M11.3 13H12.7M11.1 14.4H12.9M11.5 11.6L12.7 13M12.5 11.6L11.3 13M11.3 13L12.9 14.4M12.7 13L11.1 14.4" stroke="#F4D45D" stroke-width="0.22" stroke-linecap="round"/><text x="12" y="22.6" text-anchor="middle" font-size="1.75" font-family="Georgia,serif" fill="white" letter-spacing="0.12">NEPAL TELECOM</text></svg>`
        },
        {
          id: 'item_ncell',
          name: 'Ncell',
          icon: `<svg viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="#7B2D8B"/><text x="12" y="15.5" text-anchor="middle" font-size="7" font-family="Arial" font-weight="bold" fill="white">Ncell</text></svg>`
        },
        {
          id: 'item_esewa',
          name: 'Esewa',
          icon: `<svg viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="#60BB46"/><path d="M12 5a7 7 0 0 0-7 7c0 3.87 3.13 7 7 7a7 7 0 0 0 6.13-3.62l-2.6-1.5a4 4 0 1 1 .47-3.88H12v3h6.5A7 7 0 0 0 12 5z" fill="white"/></svg>`
        },
        {
          id: 'item_khalti',
          name: 'Khalti',
          icon: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path
    d="M3.2 9.7L18.8 4.3C19.5 4.1 20 4.6 19.8 5.3L15.2 19C15 19.6 14.4 19.7 14 19.2L10.7 14.8L8.1 12.2L3.8 10.5C3.1 10.3 3.1 9.9 3.2 9.7Z"
    fill="#E53935"/>
  <path
    d="M8.1 12.2L17.7 6.3L10.7 14.8L8.1 12.2Z"
    fill="#FFFFFF"/>
  <circle
    cx="6.2"
    cy="18.1"
    r="1.4"
    fill="#E53935"/>
</svg>`},
        {
          id: 'item_pathao',
          name: 'Pathao',
          icon: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="0.5" y="0.5" width="23" height="23" rx="5.5" fill="white" stroke="#E5E7EB"/><path d="M6.2 7.4C7.9 5.7 10.2 4.8 12.7 4.8C17 4.8 20.1 7.9 20.1 12.1C20.1 16.6 16.8 19.7 12.5 19.7C10.9 19.7 9.4 19.3 8.1 18.6L9.1 14.6C10.1 15.2 11.2 15.5 12.4 15.5C14.6 15.5 16.1 14.1 16.1 12C16.1 9.9 14.6 8.4 12.5 8.4C10.7 8.4 9.2 9.4 8.6 11.1L6.2 7.4Z" fill="#F33131"/><path d="M4.8 10.5C4.3 13.2 5.1 15.9 6.5 17.4L7.6 13.1C6.5 12.5 5.6 11.6 4.8 10.5Z" fill="#F33131"/><path d="M9.2 11.2L11.2 11.7L9.1 19L7.1 18.4L9.2 11.2Z" fill="#F33131"/><circle cx="12.5" cy="12" r="2.4" fill="#F33131"/></svg>`
        },
        {
          id: 'item_indrive',
          name: 'InDrive',
          icon: `<svg viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="#8CC63F"/><g transform="translate(1.25,0)"><rect x="3.5" y="6.5" width="3.2" height="2.8" rx="0.4" fill="#3D4A00"/><rect x="4" y="10" width="2.2" height="7.5" rx="0.4" fill="#3D4A00"/><path d="M8.5 6.5h4c3.5 0 5.5 2.5 5.5 5.5s-2 5.5-5.5 5.5h-4V6.5z" fill="#3D4A00"/><path d="M10.5 9h2c2 0 3.5 1.3 3.5 3s-1.5 3-3.5 3h-2V9z" fill="#8CC63F"/></g></svg>`
        },
        {
          id: 'item_yango',
          name: 'Yango',
          icon: `<svg viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="#FF1F18"/><text x="12" y="15" text-anchor="middle" font-size="6.5" font-family="Arial" font-weight="bold" font-style="italic" fill="white" textLength="20" lengthAdjust="spacing">YANGO</text></svg>`
        }
      ]
    },
    {
      category: 'System Features',
      icon: '⚙️',
      items: [
        {
          id: 'item_settings',
          name: 'Settings',
          icon: `<svg viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="7.5" fill="#3E5478"/><circle cx="12" cy="12" r="6" fill="white"/><circle cx="12" cy="12" r="2.8" fill="#3E5478"/><circle cx="18" cy="12" r="1.1" fill="#3E5478"/><circle cx="6" cy="12" r="1.1" fill="#3E5478"/><circle cx="12" cy="18" r="1.1" fill="#3E5478"/><circle cx="12" cy="6" r="1.1" fill="#3E5478"/><circle cx="16.24" cy="16.24" r="1.1" fill="#3E5478"/><circle cx="7.76" cy="16.24" r="1.1" fill="#3E5478"/><circle cx="7.76" cy="7.76" r="1.1" fill="#3E5478"/><circle cx="16.24" cy="7.76" r="1.1" fill="#3E5478"/></svg>`
        },
        {
          id: 'item_gmail',
          name: 'Gmail',
          icon: `<svg viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="7.5" fill="white"/><g transform="translate(-5.4545, -1.636) scale(0.181818)"><path fill="#4285f4" d="M58 108h14V74L52 59v43c0 3.32 2.69 6 6 6"/><path fill="#34a853" d="M120 108h14c3.32 0 6-2.69 6-6V59l-20 15"/><path fill="#fbbc04" d="M120 48v26l20-15v-8c0-7.42-8.47-11.65-14.4-7.2L120 48"/><path fill="#ea4335" d="M72 74V48l24 18 24-18v26L96 92z"/><path fill="#c5221f" d="M52 51v8l20 15V48l-5.6-4.2C60.47 39.45 52 43.68 52 51"/></g></svg>`
        },
        {
          id: 'item_wifi',
          name: 'WiFi',
          icon: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="12" fill="#1C82FF"/><g transform="translate(0, -0.5)"><circle cx="12" cy="18.2" r="1.1" fill="white"/><path d="M9.5 15.7a3.5 3.5 0 0 1 5 0" stroke="white" stroke-width="1.6" stroke-linecap="round" fill="none"/><path d="M7 13.2a7 7 0 0 1 10 0" stroke="white" stroke-width="1.6" stroke-linecap="round" fill="none"/><path d="M4.5 10.7a10.5 10.5 0 0 1 15 0" stroke="white" stroke-width="1.6" stroke-linecap="round" fill="none"/></g></svg>`
        },
        {
          id: 'item_bluetooth',
          name: 'Bluetooth',
          icon: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="12" fill="#1C82FF"/><path d="M7.5 7.5l9 9L12 21V3l4.5 4.5-9 9" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`
        },
        {
          id: 'item_torch',
          name: 'Torch',
          icon: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="12" fill="#2684FF"/><g transform="rotate(-90 12 12)"><path d="M5.5 9.2H13.8L16.4 7.2H19.4C20 7.2 20.5 7.7 20.5 8.3V15.7C20.5 16.3 20 16.8 19.4 16.8H16.4L13.8 14.8H5.5C4.4 14.8 3.5 13.9 3.5 12.8V11.2C3.5 10.1 4.4 9.2 5.5 9.2Z" fill="white"/><rect x="6.1" y="10.6" width="5.4" height="2.8" rx="1.4" fill="#DCEBFF"/><circle cx="7.5" cy="12" r="0.65" fill="#2684FF"/><path d="M16.4 7.2V16.8" stroke="#B8D7FF" stroke-width="0.8"/></g><path d="M12 2.2V0.8M8.8 2.8L7.8 1.8M15.2 2.8L16.2 1.8" stroke="#FFE082" stroke-width="1.2" stroke-linecap="round"/></svg>`
        },
        {
          id: 'item_mobile_data',
          name: 'Mobile Data',
          icon: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="12" fill="#1C82FF"/><g transform="translate(0, 0.5)"><path d="M8.5 6.5v11M8.5 6.5L5.5 9.5M8.5 6.5L11.5 9.5" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M15.5 17.5v-11M15.5 17.5l-3-3M15.5 17.5l3-3" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`
        }
      ]
    }
  ];

  // ---------------------------------------------------------------------------
  // TEXT (see GameI18n in game-bridge.js)
  // ---------------------------------------------------------------------------

  // Item names are keyed by item id. Only everyday words have a Nepali name;
  // brand names (WhatsApp, Esewa, NTC...) keep the name printed on the real app.
  const STRINGS = {
    en: {
      title: 'K ho tyo',
      subtitle: 'Match each icon to its name.',
      howTo1: 'Tap or drag an icon.',
      howTo2: 'Drop it on its name.',
      howTo3: 'Match in a row for bonus points.',
      start: 'Start',
      seeAllIcons: 'See all icons',
      bestScore: 'Best Score:',
      score: 'Score',
      colIcon: 'Icon',
      colName: 'Name',
      inARow: 'in a row!',
      gameOver: 'Game Over!',
      timeUp: 'Time Up!',
      outOfHearts: 'Out of hearts. Try again!',
      timeUpSubtitle: 'Great effort! Practice to match faster.',
      totalScore: 'Total score',
      playAgain: 'Play Again',
      quit: 'Quit',
      iconGallery: 'Icon Gallery',
      catNepal: 'Nepalese Services',
      catSystem: 'System Features',
      catComms: 'Communication & Device',
      icons: 'icons',
      iconFor: 'Icon for',
      dropZoneFor: 'Drop zone for',
      healthStatus: 'Hearts left',
      hint: 'Hint',
      toggleSound: 'Turn sound on or off',
      back: 'Back',
    },
    ne: {
      title: 'के हो त्यो',
      subtitle: 'हरेक आइकनलाई त्यसको नामसँग मिलाउनुहोस्।',
      howTo1: 'आइकन ट्याप गर्नुहोस् वा तान्नुहोस्।',
      howTo2: 'त्यसलाई सही नाममा राख्नुहोस्।',
      howTo3: 'लगातार मिलाए थप अंक पाउनुहोस्।',
      start: 'सुरु गर्नुहोस्',
      seeAllIcons: 'सबै आइकन हेर्नुहोस्',
      bestScore: 'उच्च स्कोर:',
      score: 'स्कोर',
      colIcon: 'आइकन',
      colName: 'नाम',
      inARow: 'पटक लगातार!',
      gameOver: 'खेल सकियो!',
      timeUp: 'समय सकियो!',
      outOfHearts: 'मुटु सकियो। फेरि प्रयास गर्नुहोस्!',
      timeUpSubtitle: 'राम्रो प्रयास! छिटो मिलाउन अभ्यास गर्नुहोस्।',
      totalScore: 'जम्मा स्कोर',
      playAgain: 'फेरि खेल्नुहोस्',
      quit: 'बाहिर निस्कनुहोस्',
      iconGallery: 'आइकन ग्यालेरी',
      catNepal: 'नेपाली सेवाहरू',
      catSystem: 'फोनका सुविधाहरू',
      catComms: 'सञ्चार र उपकरण',
      icons: 'आइकन',
      iconFor: 'आइकन:',
      dropZoneFor: 'यहाँ राख्नुहोस्:',
      healthStatus: 'बाँकी मुटु',
      hint: 'संकेत',
      toggleSound: 'आवाज खोल्नुहोस् वा बन्द गर्नुहोस्',
      back: 'पछाडि',
      item_camera: 'क्यामेरा',
      item_phone: 'फोन',
      item_message: 'सन्देश',
      item_gallery: 'ग्यालेरी',
      item_receive_call: 'कल उठाउनुहोस्',
      item_decline_call: 'कल काट्नुहोस्',
      item_mute: 'म्युट',
      item_unmute: 'अनम्युट',
      item_speaker: 'स्पिकर',
      item_headphones: 'हेडफोन',
      item_settings: 'सेटिङ',
      item_torch: 'टर्च',
      item_mobile_data: 'मोबाइल डाटा',
    },
  };

  /** The item's name in the current language (brand names have no translation). */
  function itemName(item) {
    return GameI18n.lookup(item.id) ?? item.name;
  }

  // ---------------------------------------------------------------------------
  // AUDIO
  // ---------------------------------------------------------------------------

  class SoundFX {
    constructor() {
      this.ctx = null;
      this.muted = localStorage.getItem('icon_match_muted') === 'true';
    }

    _initCtx() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      localStorage.setItem('icon_match_muted', this.muted);
      this.updateMuteUI();
    }

    updateMuteUI() {
      const btn = document.getElementById('muteBtn');
      if (btn) {
        btn.classList.toggle('is-muted', this.muted);
        const iconSpan = btn.querySelector('.icon');
        if (iconSpan) {
          iconSpan.textContent = this.muted ? '🔇' : '🔊';
        }
      }
    }

    playTone(freq, type, duration, startVol = 0.2, endVol = 0.01) {
      if (this.muted) return;
      this._initCtx();
      if (!this.ctx) return;
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        gain.gain.setValueAtTime(startVol, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(endVol, this.ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + duration);
      } catch (e) {
        console.warn('Audio play failed', e);
      }
    }

    playPick() { this.playTone(440, 'sine', 0.08, 0.15); }
    playWrong() { this.playTone(180, 'sawtooth', 0.25, 0.2); }

    playCorrect() {
      if (this.muted) return;
      this._initCtx();
      if (!this.ctx) return;
      [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) =>
        setTimeout(() => this.playTone(freq, 'triangle', 0.15, 0.2), i * 60)
      );
    }

    playFanfare() {
      if (this.muted) return;
      this._initCtx();
      if (!this.ctx) return;
      [523.25, 659.25, 783.99, 1046.50, 1318.51].forEach((freq, i) =>
        setTimeout(() => this.playTone(freq, 'sine', 0.3, 0.25), i * 100)
      );
    }
  }

  const sfx = new SoundFX();

  // ---------------------------------------------------------------------------
  // CONFETTI
  // ---------------------------------------------------------------------------

  class ConfettiManager {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.particles = [];
      this.animId = null;
      this._resize();
      window.addEventListener('resize', () => this._resize());
    }

    _resize() {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    }

    burst(x, y, count = 40) {
      const colors = ['#6366f1', '#ec4899', '#06b6d4', '#f59e0b', '#10b981'];
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: x || this.canvas.width / 2,
          y: y || this.canvas.height / 2,
          vx: (Math.random() - 0.5) * 12,
          vy: (Math.random() - 0.7) * 14,
          size: Math.random() * 8 + 4,
          color: colors[Math.floor(Math.random() * colors.length)],
          rotation: Math.random() * 360,
          rotSpeed: (Math.random() - 0.5) * 10,
          opacity: 1,
          gravity: 0.35
        });
      }
      if (!this.animId) this._loop();
    }

    _loop() {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.particles = this.particles.filter(p => p.opacity > 0);
      this.particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.rotation += p.rotSpeed;
        p.opacity -= 0.015;
        this.ctx.save();
        this.ctx.translate(p.x, p.y);
        this.ctx.rotate((p.rotation * Math.PI) / 180);
        this.ctx.globalAlpha = Math.max(0, p.opacity);
        this.ctx.fillStyle = p.color;
        this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        this.ctx.restore();
      });
      this.animId = this.particles.length > 0
        ? requestAnimationFrame(() => this._loop())
        : null;
    }
  }

  // ---------------------------------------------------------------------------
  // STATE & DOM REFS
  // ---------------------------------------------------------------------------

  const state = {
    score: 0,
    streak: 0,
    hintsLeft: 3,
    selectedCardId: null,
    activeItems: [],
    connections: [],
    lives: 3,
    pool: [],
    matchedCount: 0,
    streakTimer: null,
    highScore: parseInt(localStorage.getItem('icon_match_highscore') || '0', 10)
  };

  const DOM = {
    startScreen: document.getElementById('startScreen'),
    levelCompleteModal: document.getElementById('levelCompleteModal'),
    victoryModal: document.getElementById('victoryModal'),
    playArea: document.getElementById('playArea'),
    iconsColumn: document.getElementById('iconsColumn'),
    wordsColumn: document.getElementById('wordsColumn'),
    lineCanvas: document.getElementById('lineCanvas'),
    confettiCanvas: document.getElementById('confettiCanvas'),
    startBtn: document.getElementById('startBtn'),
    retryBtn: document.getElementById('retryBtn'),
    quitBtn: document.getElementById('quitBtn'),
    homeBtn: document.getElementById('homeBtn'),
    hintBtn: document.getElementById('hintBtn'),
    muteBtn: document.getElementById('muteBtn'),
    scoreDisplay: document.getElementById('scoreDisplay'),
    hintBadge: document.getElementById('hintBadge'),
    streakBanner: document.getElementById('streakBanner'),
    streakText: document.getElementById('streakText'),
    highScoreVal: document.getElementById('highScoreVal'),
    levelMatchesVal: document.getElementById('levelMatchesVal'),
    levelAccuracyVal: document.getElementById('levelAccuracyVal'),
    levelScoreVal: document.getElementById('levelScoreVal'),
    finalScoreVal: document.getElementById('finalScoreVal'),
    galleryBtn: document.getElementById('galleryBtn'),
    galleryBackBtn: document.getElementById('galleryBackBtn'),
    galleryModal: document.getElementById('galleryModal')
  };

  let confetti = null;
  let lineCtx = null;
  let touchGhost = null;

  // ---------------------------------------------------------------------------
  // UTILS
  // ---------------------------------------------------------------------------

  function shuffleArray(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function updateHighScore() {
    if (state.score > state.highScore) {
      state.highScore = state.score;
      localStorage.setItem('icon_match_highscore', state.highScore);
    }
    DOM.highScoreVal.textContent = GameI18n.num(state.highScore);
  }

  // ---------------------------------------------------------------------------
  // INIT
  // ---------------------------------------------------------------------------

  function init() {
    GameI18n.init(STRINGS);
    document.querySelectorAll('.count-num').forEach(el => {
      el.textContent = GameI18n.num(el.textContent);
    });
    confetti = new ConfettiManager(DOM.confettiCanvas);
    lineCtx = DOM.lineCanvas.getContext('2d');
    updateHighScore();
    sfx.updateMuteUI();
    setupEventListeners();
    window.addEventListener('resize', drawConnectionLines);
  }

  function setupEventListeners() {
    DOM.startBtn.addEventListener('click', startGame);
    if (DOM.retryBtn) DOM.retryBtn.addEventListener('click', startGame);
    if (DOM.quitBtn) DOM.quitBtn.addEventListener('click', resetToStartScreen);
    if (DOM.homeBtn) DOM.homeBtn.addEventListener('click', resetToStartScreen);
    DOM.muteBtn.addEventListener('click', () => sfx.toggleMute());
    DOM.hintBtn.addEventListener('click', useHint);

    if (DOM.galleryBtn) {
      DOM.galleryBtn.addEventListener('click', () => {
        if (DOM.galleryModal) DOM.galleryModal.classList.remove('hidden');
      });
    }
    if (DOM.galleryBackBtn) {
      DOM.galleryBackBtn.addEventListener('click', () => {
        if (DOM.galleryModal) DOM.galleryModal.classList.add('hidden');
      });
    }
  }

  // ---------------------------------------------------------------------------
  // GAME FLOW
  // ---------------------------------------------------------------------------

  function startGame() {
    sfx.playPick();
    state.score = 0;
    state.streak = 0;
    state.hintsLeft = 3;
    state.lives = 3;
    state.matchedCount = 0;
    updateHealthUI();
    DOM.scoreDisplay.textContent = GameI18n.num(0);
    DOM.hintBadge.textContent = GameI18n.num(state.hintsLeft);
    DOM.startScreen.classList.add('hidden');
    DOM.victoryModal.classList.add('hidden');
    DOM.playArea.classList.remove('hidden');
    state.pool = LEVEL_DATASETS.flatMap(level => level.items);
    loadEndlessBoard();
  }

  function loadEndlessBoard() {
    state.selectedCardId = null;
    state.connections = [];
    state.matchedCount = 0;
    clearCanvasLines();
    state.activeItems = shuffleArray([...state.pool]).slice(0, 6);
    renderGrid(state.activeItems);
    setTimeout(resizeCanvas, 50);
  }

  function renderGrid(items) {
    DOM.iconsColumn.innerHTML = '';
    DOM.wordsColumn.innerHTML = '';

    shuffleArray(items).forEach(item => {
      const card = document.createElement('div');
      card.className = 'icon-card';
      card.dataset.itemId = item.id;
      card.setAttribute('draggable', 'true');
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `${GameI18n.t('iconFor')} ${itemName(item)}`);
      card.innerHTML = `<span class="icon-emoji">${item.icon}</span><span class="icon-drag-handle">⠿</span>`;
      card.addEventListener('dragstart', handleDragStart);
      card.addEventListener('dragend', handleDragEnd);
      card.addEventListener('pointerdown', handlePointerDown);
      card.addEventListener('click', handleIconCardClick);
      DOM.iconsColumn.appendChild(card);
    });

    shuffleArray(items).forEach(item => {
      const slot = document.createElement('div');
      slot.className = 'word-slot';
      slot.dataset.targetId = item.id;
      slot.setAttribute('role', 'region');
      slot.setAttribute('aria-label', `${GameI18n.t('dropZoneFor')} ${itemName(item)}`);
      slot.innerHTML = `<span class="word-label">${itemName(item)}</span><span class="slot-status-icon">⭕</span>`;
      slot.addEventListener('dragover', handleDragOver);
      slot.addEventListener('dragleave', handleDragLeave);
      slot.addEventListener('drop', handleDrop);
      slot.addEventListener('click', handleWordSlotClick);
      DOM.wordsColumn.appendChild(slot);
    });
  }

  // ---------------------------------------------------------------------------
  // MATCHING ENGINE
  // ---------------------------------------------------------------------------

  function checkMatch(iconId, targetId, iconEl, targetEl) {
    if (!iconId || !targetId) return;
    if (!iconEl) iconEl = document.querySelector(`.icon-card[data-item-id="${iconId}"]`);
    if (!targetEl) targetEl = document.querySelector(`.word-slot[data-target-id="${targetId}"]`);

    if (iconId === targetId) {
      sfx.playCorrect();
      state.streak++;

      const bonus = state.streak > 1 ? state.streak * 25 : 0;
      const points = 100 + bonus;
      state.score += points;
      DOM.scoreDisplay.textContent = GameI18n.num(state.score);
      updateHighScore();

      if (state.streak >= 2) showStreakBanner(`${GameI18n.num(state.streak)} ${GameI18n.t('inARow')} +${GameI18n.num(points)}`);

      iconEl.classList.remove('selected', 'dragging');
      iconEl.classList.add('matched');
      targetEl.classList.remove('drag-over');
      targetEl.classList.add('matched');

      const statusIcon = targetEl.querySelector('.slot-status-icon');
      if (statusIcon) statusIcon.textContent = '✅';

      state.connections.push({ iconEl, targetEl });
      animateConnectionLines(300);

      const rect = targetEl.getBoundingClientRect();
      confetti.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 25);

      state.selectedCardId = null;
      state.matchedCount++;
      if (state.matchedCount >= state.activeItems.length) setTimeout(replaceWholeBatch, 1200);

    } else {
      sfx.playWrong();
      state.streak = 0;
      hideStreakBanner();

      targetEl.classList.add('error');
      setTimeout(() => targetEl.classList.remove('error'), 400);
      if (iconEl) iconEl.classList.remove('selected');
      state.selectedCardId = null;

      state.lives--;
      updateHealthUI();
      if (state.lives <= 0) setTimeout(() => triggerGameOver('lives_exhausted'), 400);
    }
  }

  // ---------------------------------------------------------------------------
  // STREAK BANNER
  // ---------------------------------------------------------------------------

  function showStreakBanner(text) {
    DOM.streakText.textContent = text;
    DOM.streakBanner.classList.remove('hidden');
    clearTimeout(state.streakTimer);
    state.streakTimer = setTimeout(() => DOM.streakBanner.classList.add('hidden'), 1800);
  }

  function hideStreakBanner() {
    DOM.streakBanner.classList.add('hidden');
  }

  // ---------------------------------------------------------------------------
  // HINT
  // ---------------------------------------------------------------------------

  function useHint() {
    if (state.hintsLeft <= 0) return;

    const unmatchedIcon = Array.from(DOM.iconsColumn.children).find(c => !c.classList.contains('matched'));
    if (!unmatchedIcon) return;

    const matchingSlot = Array.from(DOM.wordsColumn.children).find(
      s => s.dataset.targetId === unmatchedIcon.dataset.itemId
    );
    if (!matchingSlot) return;

    state.hintsLeft--;
    DOM.hintBadge.textContent = GameI18n.num(state.hintsLeft);
    sfx.playPick();

    unmatchedIcon.classList.add('selected');
    matchingSlot.classList.add('drag-over');
    setTimeout(() => {
      unmatchedIcon.classList.remove('selected');
      matchingSlot.classList.remove('drag-over');
    }, 1500);
  }

  // ---------------------------------------------------------------------------
  // DRAG & DROP (Desktop)
  // ---------------------------------------------------------------------------

  function handleDragStart(e) {
    sfx.playPick();
    e.dataTransfer.setData('text/plain', this.dataset.itemId);
    e.dataTransfer.effectAllowed = 'move';
    this.classList.add('dragging');
  }

  function handleDragEnd() { this.classList.remove('dragging'); }

  function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    this.classList.add('drag-over');
  }

  function handleDragLeave() { this.classList.remove('drag-over'); }

  function handleDrop(e) {
    e.preventDefault();
    this.classList.remove('drag-over');
    checkMatch(e.dataTransfer.getData('text/plain'), this.dataset.targetId, null, this);
  }

  // ---------------------------------------------------------------------------
  // TOUCH POINTER DRAG (Mobile)
  // ---------------------------------------------------------------------------

  let activePointerId = null;
  let pointerStartCard = null;

  function handlePointerDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (this.classList.contains('matched')) return;

    sfx.playPick();
    activePointerId = e.pointerId;
    pointerStartCard = this;

    const rect = this.getBoundingClientRect();
    touchGhost = this.cloneNode(true);
    touchGhost.className = 'drag-ghost';
    touchGhost.style.width = `${rect.width}px`;
    touchGhost.style.left = `${e.clientX}px`;
    touchGhost.style.top = `${e.clientY}px`;
    document.body.appendChild(touchGhost);

    this.classList.add('dragging');
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
  }

  function handlePointerMove(e) {
    if (!touchGhost || e.pointerId !== activePointerId) return;
    touchGhost.style.left = `${e.clientX}px`;
    touchGhost.style.top = `${e.clientY}px`;

    const elemBelow = document.elementFromPoint(e.clientX, e.clientY);
    const wordSlot = elemBelow ? elemBelow.closest('.word-slot') : null;
    document.querySelectorAll('.word-slot').forEach(s => s.classList.remove('drag-over'));
    if (wordSlot && !wordSlot.classList.contains('matched')) wordSlot.classList.add('drag-over');
  }

  function handlePointerUp(e) {
    if (e.pointerId !== activePointerId) return;

    if (touchGhost) { touchGhost.remove(); touchGhost = null; }
    if (pointerStartCard) pointerStartCard.classList.remove('dragging');

    const elemBelow = document.elementFromPoint(e.clientX, e.clientY);
    const wordSlot = elemBelow ? elemBelow.closest('.word-slot') : null;
    document.querySelectorAll('.word-slot').forEach(s => s.classList.remove('drag-over'));

    if (pointerStartCard && wordSlot && !wordSlot.classList.contains('matched')) {
      checkMatch(pointerStartCard.dataset.itemId, wordSlot.dataset.targetId, pointerStartCard, wordSlot);
    }

    pointerStartCard = null;
    activePointerId = null;
    window.removeEventListener('pointermove', handlePointerMove);
    window.removeEventListener('pointerup', handlePointerUp);
    window.removeEventListener('pointercancel', handlePointerUp);
  }

  // ---------------------------------------------------------------------------
  // TAP-TO-SELECT
  // ---------------------------------------------------------------------------

  function handleIconCardClick() {
    if (this.classList.contains('matched')) return;
    if (state.selectedCardId === this.dataset.itemId) {
      this.classList.remove('selected');
      state.selectedCardId = null;
    } else {
      document.querySelectorAll('.icon-card').forEach(c => c.classList.remove('selected'));
      this.classList.add('selected');
      state.selectedCardId = this.dataset.itemId;
      sfx.playPick();
    }
  }

  function handleWordSlotClick() {
    if (this.classList.contains('matched') || !state.selectedCardId) return;
    const iconCard = document.querySelector(`.icon-card[data-item-id="${state.selectedCardId}"]`);
    checkMatch(state.selectedCardId, this.dataset.targetId, iconCard, this);
  }

  // ---------------------------------------------------------------------------
  // CONNECTION LINES
  // ---------------------------------------------------------------------------

  function resizeCanvas() {
    const rect = DOM.playArea.getBoundingClientRect();
    DOM.lineCanvas.width = rect.width;
    DOM.lineCanvas.height = rect.height;
    drawConnectionLines();
  }

  function resizeCanvasWithoutRedraw() {
    const parent = DOM.lineCanvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    if (DOM.lineCanvas.width !== rect.width || DOM.lineCanvas.height !== rect.height) {
      DOM.lineCanvas.width = rect.width;
      DOM.lineCanvas.height = rect.height;
    }
  }

  function clearCanvasLines() {
    if (lineCtx) lineCtx.clearRect(0, 0, DOM.lineCanvas.width, DOM.lineCanvas.height);
  }

  function drawConnectionLines() {
    if (!lineCtx || !DOM.lineCanvas) return;
    resizeCanvasWithoutRedraw();
    lineCtx.clearRect(0, 0, DOM.lineCanvas.width, DOM.lineCanvas.height);

    const canvasRect = DOM.lineCanvas.getBoundingClientRect();
    state.connections.forEach(({ iconEl, targetEl }) => {
      const r1 = iconEl.getBoundingClientRect();
      const r2 = targetEl.getBoundingClientRect();
      const x1 = r1.right - canvasRect.left;
      const y1 = r1.top + r1.height / 2 - canvasRect.top;
      const x2 = r2.left - canvasRect.left;
      const y2 = r2.top + r2.height / 2 - canvasRect.top;
      const mx = x1 + (x2 - x1) / 2;

      lineCtx.beginPath();
      lineCtx.moveTo(x1, y1);
      lineCtx.bezierCurveTo(mx, y1, mx, y2, x2, y2);
      lineCtx.strokeStyle = '#10b981';
      lineCtx.lineWidth = 3;
      lineCtx.shadowColor = 'rgba(16, 185, 129, 0.6)';
      lineCtx.shadowBlur = 10;
      lineCtx.stroke();
    });
  }

  function animateConnectionLines(duration = 300) {
    const start = performance.now();
    (function tick(now) {
      drawConnectionLines();
      if (now - start < duration) requestAnimationFrame(tick);
    })(performance.now());
  }

  // ---------------------------------------------------------------------------
  // GAME OVER & HEALTH
  // ---------------------------------------------------------------------------

  function triggerGameOver(reason = 'lives_exhausted') {
    sfx.playWrong();
    DOM.victoryModal.classList.remove('hidden');
    document.getElementById('victoryTitle').textContent = GameI18n.t(reason === 'lives_exhausted' ? 'gameOver' : 'timeUp');
    document.getElementById('victorySubtitle').textContent = GameI18n.t(reason === 'lives_exhausted' ? 'outOfHearts' : 'timeUpSubtitle');
    DOM.finalScoreVal.textContent = GameI18n.num(state.score);
    sendFlutterMessage({ event: 'game_over', score: state.score });
    if (window.GameBridge) GameBridge.sendGameOver(state.score);
  }

  function updateHealthUI() {
    document.querySelectorAll('.heart').forEach((heart, idx) => {
      if (idx < state.lives) {
        heart.className = 'heart active';
        heart.textContent = '❤️';
      } else {
        heart.className = 'heart lost';
        heart.textContent = '🖤';
      }
    });
  }

  // ---------------------------------------------------------------------------
  // BATCH REPLACE (endless mode)
  // ---------------------------------------------------------------------------

  function replaceWholeBatch() {
    const allCards = DOM.iconsColumn.querySelectorAll('.icon-card');
    const allSlots = DOM.wordsColumn.querySelectorAll('.word-slot');
    // Fade the connecting wires out alongside the cards/slots (rather than
    // clearing them abruptly afterwards) so nothing is left hanging mid-fade.
    DOM.lineCanvas.style.opacity = '0';
    allCards.forEach(c => c.style.opacity = '0');
    allSlots.forEach(s => s.style.opacity = '0');

    setTimeout(() => {
      state.connections = [];
      state.matchedCount = 0;
      clearCanvasLines();
      state.activeItems = shuffleArray([...state.pool]).slice(0, 6);
      renderGrid(state.activeItems);

      DOM.iconsColumn.querySelectorAll('.icon-card').forEach(c => {
        c.style.opacity = '0'; c.offsetHeight; c.style.opacity = '1';
      });
      DOM.wordsColumn.querySelectorAll('.word-slot').forEach(s => {
        s.style.opacity = '0'; s.offsetHeight; s.style.opacity = '1';
      });
      DOM.lineCanvas.style.opacity = '1';

      setTimeout(resizeCanvas, 50);
    }, 300);
  }

  function resetToStartScreen() {
    DOM.levelCompleteModal.classList.add('hidden');
    DOM.victoryModal.classList.add('hidden');
    if (DOM.galleryModal) DOM.galleryModal.classList.add('hidden');
    DOM.playArea.classList.add('hidden');
    DOM.startScreen.classList.remove('hidden');
    updateHighScore();
  }

  // ---------------------------------------------------------------------------
  // FLUTTER BRIDGE
  // ---------------------------------------------------------------------------

  function sendFlutterMessage(msg) {
    if (window.IconMatchChannel?.postMessage) {
      window.IconMatchChannel.postMessage(JSON.stringify(msg));
    }
  }

  // Back press from the Flutter shell: close the gallery, or abandon the
  // round/modals back to the start screen. False on the start screen so the
  // host shows its exit confirmation.
  // Matching rounds have no clock or falling objects, so there is nothing to
  // freeze; the host only needs to know whether a round is on screen.
  window.isGamePlaying = function () {
    const hidden = (el) => !el || el.classList.contains('hidden');
    return !hidden(DOM.playArea) && hidden(DOM.levelCompleteModal) &&
      hidden(DOM.victoryModal) && hidden(DOM.galleryModal);
  };
  window.pauseGame = function () {};
  window.resumeGame = function () {};

  window.handleBackPress = function () {
    if (DOM.galleryModal && !DOM.galleryModal.classList.contains('hidden')) {
      DOM.galleryModal.classList.add('hidden');
      return true;
    }
    if (DOM.startScreen.classList.contains('hidden')) {
      resetToStartScreen();
      return true;
    }
    return false;
  };

  window.IconMatchGame = {
    get score() { return state.score; },
    set score(val) { state.score = val; DOM.scoreDisplay.textContent = GameI18n.num(val); },

    get highScore() { return state.highScore; },
    set highScore(val) { state.highScore = val; DOM.highScoreVal.textContent = GameI18n.num(val); },

    get health() { return state.lives; },
    set health(val) { state.lives = val; updateHealthUI(); },

    updateHighScoreUI() { DOM.highScoreVal.textContent = GameI18n.num(state.highScore); },
    updateScoreUI(val) { DOM.scoreDisplay.textContent = GameI18n.num(val); },
    updateHealthUI(val) { if (val !== undefined) state.lives = val; updateHealthUI(); },
    endGame() { triggerGameOver('lives_exhausted'); },

    getGameStatus() {
      return {
        'Game State': state.lives <= 0 ? 'GAMEOVER' : (DOM.playArea.classList.contains('hidden') ? 'START' : 'PLAYING'),
        'Current Score': state.score,
        'High Score': state.highScore,
        'Lives Left': state.lives
      };
    }
  };

  // ---------------------------------------------------------------------------
  // BOOTSTRAP
  // ---------------------------------------------------------------------------

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      init();
      if (window.GameBridge) GameBridge.init(window.IconMatchGame);
    });
  } else {
    init();
    if (window.GameBridge) GameBridge.init(window.IconMatchGame);
  }

})();
