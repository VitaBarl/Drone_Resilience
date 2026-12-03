ATHENA DRONE TWIN LAB 3.0


MODALITA' PoC 1.0 — PRESENTAZIONE
L'apertura mostra una vista per il pubblico, distinta dal laboratorio tecnico.
1. Usa il profilo identità predefinito per mostrare tutte le sette fasi.
2. Premi Vista proiezione e Avvia percorso guidato.
3. Attraversa i sette momenti con Momento successivo o i checkpoint.
   Tutti i tick intermedi sono eseguiti. Le scelte non confermate manualmente
   seguono il copione e sono sempre marcate scripted.
4. A T80 puoi confermare CM-006 come operatore. I passaggi successivi
   conservano questa scelta e possono aggiungere una rivalutazione da copione.
5. Tornare indietro ricostruisce la run dal copione e azzera le scelte manuali;
   il messaggio nell'interfaccia lo segnala. Demo automatica da zero riavvia.
6. A fine percorso apri Scheda di verifica. I cinque criteri distinguono
   superato, non superato, in attesa e non valutabile.
7. Scarica evidenze JSON (riepilogo + rapporto completo) o la scheda HTML
   autonoma, stampabile dal browser. I risultati si riferiscono alla run corrente.
8. Dossier della PoC apre dist/poc-brief.html, pronto per stampa/salvataggio PDF.
   Il copione di cinque minuti e le risposte alle domande sono in docs/REGIA_POC.txt.
9. Laboratorio mantiene tutti i controlli tecnici della versione 3.0.

La PoC verifica: rilascio temporale delle evidenze; decisioni dopo il ciclo
ATHENA; budget e unicità; applicazioni/verifiche tracciate; differenza interna
al modello sulla perdita cumulata dei servizi a orizzonte completo.
Senza condizione critica o senza perdita nella baseline, il beneficio sui
servizi è non valutabile e non viene attribuito alla risposta.
L'identificativo configurazione POC-XXXXXXXX è un fingerprint FNV-1a non
crittografico. Tempi e capacità sono convenzionali. Nessuna API live è attiva.

Avvio locale: aprire dist/index.html nel browser. Funziona anche offline,
senza installazione, account o connessioni a sistemi reali.

LABORATORIO TECNICO (pulsante Laboratorio)
1. Scegli scenario, ambiente, flotta, budget e condizioni dei sensori.
2. Premi Nuova esercitazione. Prossimo passaggio avanza al prossimo evento;
   Fase successiva esegue tutti i tick intermedi fino alla fase seguente.
3. I due quadri confrontano regia senza risposta e difesa con ATHENA.
   La difesa riceve soltanto evidenze disponibili, con ritardo del sensore.
4. Segui acquisizione, stima, mapping P-D-L-E, ranking e validazione esperta.
   Approva una misura e osserva applicazione ritardata e verifica degli effetti.
5. Demo completa con ATHENA applica scelte scripted, esplicitamente registrate.
6. Esporta rapporto JSON per parametri, fasi, evidenze, decisioni e verifiche.
7. Presentazione apre 15 schermate, con viste collegate allo stato corrente.

KILL CHAIN
Ricognizione T10, preparazione T28, consegna T46, sfruttamento T64,
installazione T82, comando e controllo T100, azioni sugli obiettivi T124.
Installazione e C2 non applicabili a GNSS/link. Le fasi modificano inventari,
profili e flag in memoria; nessun payload o collegamento a sistemi reali.
La durata e' 300 tick; il display usa 5 secondi convenzionali per tick.
Il ritardo sensore predefinito e' 8 tick. Ogni evidenza conserva timestamp
osservato e disponibilita'. Il ciclo ATHENA usa una mappatura deterministica
configurata: non costituisce inferenza autonoma o integrazione API live.

INFRASTRUTTURE CRITICHE
Ogni drone è assegnato a un asset. Il modello comprende sottostazione,
servizio idrico e area portuale, singolarmente o in un territorio collegato.
Una condizione esterna a T+130 richiede una verifica. I droni raccolgono dati
e non controllano attuatori OT. Senza condizione critica, la sola anomalia
della flotta non riduce il servizio. La verifica indipendente può interrompere
questa dipendenza. Il territorio include una dipendenza energia-acqua.

Qualità = media di link * integrità / (1 + discrepanza_posizione / 25)
sui droni assegnati. La discrepanza conta negli scenari GNSS e telemetria.
La verifica indipendente garantisce per ipotesi qualità almeno 0.92.
Verifica: almeno 0.70 per 8 tick consecutivi dopo T+130.
L'indice observationGap è 100*(1-qualità), non un'area geografica misurata.

Energia: tolleranza 12 tick, perdita 0.55 punti/tick fino a 40%.
Acqua: tolleranza 20 tick, perdita 0.45 punti/tick fino a 45%.
Porto: tolleranza 10 tick, perdita 0.65 punti/tick fino a 35%.
Recupero locale dopo la verifica: 2 punti/tick.
Energia sotto 90%: dipendenza idrica attiva. Superata l'autonomia configurata,
perdita idrica aggiuntiva di 0.8 punti/tick fino a 30%. Il servizio idrico
usa il minimo fra la capacità locale e il vincolo a monte. Al recupero
dell'alimentazione risale di 2 punti/tick, entro la capacità locale.
Questi indici NON sono MW, portata idrica o traffico reali. Coefficienti,
soglie e tempi sono ipotesi didattiche. Nessuna validazione empirica.

I log distinguono eventi comuni ed eventi con/senza risposta. Il rapporto
JSON v3 conserva parametri, definizioni asset, serie dei servizi, decisioni,
attivazioni, verifiche e propagazioni. Le scelte scripted hanno un campo
decision_origin dedicato e non costituiscono approvazioni umane.

Demo guidata registra una scelta scripted, distinta dall'approvazione umana.
Non attribuire efficacia operativa ai risultati: sono ipotesi del modello.

INTEGRAZIONE ATHENA
dist/athena-kb.js è una copia circoscritta di metadata, scoring e contromisure
da ../ATHENA/data/athena_kb_scoring.json (v0.2). Nessuna API live è presunta.
Score = 0.45 * L2(i_pos-i_target) + 0.35 * L1(co_v*(1-co_app))
        + 0.20 * L2(l_v-l_target).
Le 8 misure sono nella copia della KB. I candidati sono filtrati per scenario.
CM-001 e CM-008 sono sempre disponibili come candidati di coordinamento
e recupero. i_pos combina gli effetti della flotta e dell'infrastruttura
prendendo il massimo per ciascuna dimensione. I pesi originali restano invariati.
Budget cumulativo, misure uniche, ritardo di attivazione e traccia decisionale.
Lo score originale può favorire misure di supporto: l'UI distingue il recupero
diretto della missione dal supporto organizzativo/informativo.

MODELLO E LIMITI
Tick astratti, non secondi reali. Durata 300 tick, sfruttamento a tick 64.
Ritardi compressi: minutes=8, hours=20, days=40, conservando il tempo KB.
L'efficacia usa coefficienti didattici espliciti in engine.js. Ogni misura
riduce gli impatti teorici dell'80% del profilo i_target e la compromissione
dei controlli dell'85% di co_app, con composizione moltiplicativa.
Il recupero della missione richiede una misura compatibile con lo scenario.
Stesso seed, stesse condizioni esogene per confronto con e senza risposta.
La disponibilità conta i nodi con link > 0.4 e integrità > 0.4.
Il rischio illustrativo 0–100 non è una probabilità né lo score del ranking.
Nessuna validazione aerodinamica, radio, anticollisione o efficacia sul campo.
Per un twin operativo servono ingestione di telemetria, calibrazione e test.

VERIFICA
node test-engine.cjs
node test-infrastructure.cjs
node test-exercise.cjs
node test-poc.cjs
I test verificano ripetibilità, vincoli, gate delle decisioni, ritardi e
isolamento della baseline dalle risposte, condizioni di propagazione,
verifiche indipendenti e autonomia locale. Non validano il modello fisico.

FONTI E PRESENTAZIONE
Immagini delle slide: presentazione della chat, aggiornata il 2 dicembre 2026.
Le schermate del twin e dei risultati aggiornano le parti divenute eseguibili.
La copertina è un'illustrazione concettuale generata con ImageGen.
CISA, Cybersecurity Best Practices for Operating Commercial UAS.
CISA, Infrastructure Resilience Planning Framework, marzo 2024.
Riferimento kill chain: https://www.lockheedmartin.com/en-us/capabilities/cyber/cyber-kill-chain.html
Le fonti motivano le dipendenze
generali, non dimostrano i coefficienti numerici di questo simulatore.
