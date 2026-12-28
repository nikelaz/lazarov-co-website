// Where each choice on Get Voice Ready leads: offers[system][version]. `text` is the page's `get` texts.
export const offersFor = (text) => ({
  mac: {
    // TODO: put the Mac App Store address in place of '#'
    full: { link: '#', cta: text.macStore, note: `${text.macPrice} ${text.macNeeds}`, event: 'voice-ready-mac-full-download' },
    demo: { link: '/downloads/VoiceReadyDemo-v1.0.2.pkg', cta: text.macDemo, note: `${text.macInstaller} ${text.macNeeds}`, event: 'voice-ready-mac-demo-download' },
  },
  windows: {
    full: { link: 'https://apps.microsoft.com/detail/9P1LF881W64N', cta: text.windowsStore, note: `${text.windowsPrice} ${text.windowsNeeds}`, event: 'voice-ready-full-download' },
    demo: { link: 'https://apps.microsoft.com/detail/9MV9J3QK4K09', cta: text.windowsStore, note: text.windowsNeeds, event: 'voice-ready-demo-download' },
  },
});
