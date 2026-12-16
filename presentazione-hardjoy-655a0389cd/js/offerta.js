// OFFERTA ECONOMICA · unico punto da modificare per prezzi, acconto, sconto e link (deve combaciare col CRM).
// Tutti gli importi sono imponibili, in euro, IVA esclusa: a schermo compare sempre «+ IVA».
// I totali (agente + formula) si calcolano da soli in js/app.js.
export const OFFERTA = {
  titolo: 'Hard Joy Fitness, contatti, abbonati e app 2027',
  agente: {
    nome: 'Agente AI WhatsApp con dashboard', prezzo: 800,
    acconto: 300, scadenzaAcconto: 'venerdì 18/12/2026', saldo: 500, quandoSaldo: 'alla messa in funzione',
  },
  // scelta unica tra le due formule di sito e app
  formule: [
    {
      id: 'completo', nome: 'PACCHETTO COMPLETO', prezzo: 9280, prezzoPieno: 10400, // 10.400 = prezzo senza sconto (11.200 - 800 dell'agente)
      nota: 'con lo sconto del 10% su tutta l\'offerta',
      voci: ['Sito vetrina della palestra', 'Area privata abbonati con tessera QR', 'Abbonamenti e pacchetti online',
        'Prenotazione corsi con lista d\'attesa', 'App iOS e Android con notifiche', 'Pannello della palestra con statistiche',
        'Setup e formazione su tutti gli strumenti AI', 'Primo anno di server, aggiornamenti e assistenza'],
    },
    {
      id: 'essenziale', nome: 'FORMULA ESSENZIALE', prezzo: 8100, prezzoPieno: null,
      nota: 'prezzo pieno',
      voci: ['Come il pacchetto completo,', 'senza prenotazione corsi', 'e senza pannello della palestra'],
    },
  ],
  sconto: { percentuale: 10, banner: 'Sconto 10% su tutta l\'offerta, valido 6 mesi: bloccala con 300 € di acconto entro venerdì 18 dicembre 2026' },
  canone: { dal: 'Dal secondo anno', prezzo: 1400, cosa: 'server, AI, aggiornamenti, assistenza' },
  // link della pagina dove si compone e si accetta l'offerta (CRM)
  link: 'https://hubiqueerp.pages.dev/offerta/869d9663-054c-42ef-a5b8-070fb0b31aad',
};
