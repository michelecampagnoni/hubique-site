// OFFERTA ECONOMICA · unico punto da modificare per prezzi, sconto, condizioni e link (deve combaciare col CRM).
// Tutti gli importi sono imponibili, in euro, IVA esclusa: a schermo compare sempre «+ IVA».
// I totali (agente + formula) si calcolano da soli in js/app.js.
export const OFFERTA = {
  titolo: 'Hard Joy Fitness, contatti, abbonati e app 2027',
  agente: {
    nome: 'Agente AI WhatsApp con dashboard', prezzo: 800,
    acconto: 300, quandoAcconto: 'alla firma', saldo: 500, quandoSaldo: 'alla messa in funzione',
  },
  // scelta unica tra le due formule
  formule: [
    {
      id: 'sei', nome: 'FORMULA 6 MESI', consigliata: true, prezzo: 9280, prezzoPieno: 10400, ore: 96, mesi: 6,
      voci: ['4 pacchetti di funzionalità su misura', 'Team digitale: 96 ore in 6 mesi', 'Assistenza sui guasti sempre compresa', 'Primo anno di server, aggiornamenti e assistenza'],
    },
    {
      id: 'tre', nome: 'FORMULA 3 MESI', consigliata: false, prezzo: 8200, prezzoPieno: null, ore: 48, mesi: 3,
      voci: ['4 pacchetti di funzionalità su misura', 'Team digitale: 48 ore in 3 mesi', 'Assistenza sui guasti sempre compresa', 'Primo anno di server, aggiornamenti e assistenza'],
    },
  ],
  sconto: {
    percentuale: 10, entro: 'lunedì 22/12/2026',
    banner: 'Sconto 10% su tutta l\'offerta firmando entro lunedì 22 dicembre 2026, con 300 € di acconto',
  },
  dopo: { servizio: 1200, oreExtra: 500, pacchettoOre: 10 }, // dal secondo anno; ore in più a pacchetti
  terzi: 'Restano a carico della palestra i costi di terzi: gestionale, messaggi WhatsApp a pagamento, account sviluppatore Apple e Google.',
  // link della pagina dove si compone e si accetta l'offerta (CRM)
  link: 'https://hubiqueerp.pages.dev/offerta/869d9663-054c-42ef-a5b8-070fb0b31aad',
};
