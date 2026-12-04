# Mellan raderna – koncept

**Mål (en sak):** träna slutledning vid läsning – att urskilja innehåll som är indirekt uttryckt
i en text, det som brukar kallas att läsa mellan raderna.

**Målgrupp:** svenska åk 7–9. En runda tar cirka fem minuter (15 uppgifter, fem per nivå).

**Kärnmekanik (touch först):** en kort text (2–3 meningar) står i ett kort högst upp, frågan under
och tre stora svarskort längst ned. Ett tryck på ett kort ger svar. Rätt svar står aldrig ordagrant
i texten – det måste räknas ut ur ledtrådarna. Efter svaret skrivs och läses en förklaring som pekar
ut vilken ledtråd som bär svaret.

**Nivåer:** 1) vad kan du räkna ut (tid, plats, situation), 2) hur känns det (känsla ur kroppsspråk
och handling), 3) varför då (knyt ihop två ledtrådar till en orsak).

**Belöning barnet kan berätta om:** stjärnor (bara vid rätt på första försöket) och en slutrad –
”Du läser mellan raderna.”

**Vad barnet lär:** att stanna upp vid ledtrådar i stället för att leta efter svaret ordagrant.
Förklaringen visar metoden varje gång, även när svaret är rätt.

**Lgr22:** SV.7-9.1.1 – ”Att urskilja innehåll som kan vara direkt uttalat eller indirekt uttryckt
i texten.” (ordagrant ur Skolverkets syllabus via katalogens `get_curriculum`).

**Varför det funkar på iPad:** inget att dra, inget att sikta på – tre helbredds­kort med 56–64 px
höjd, all text i läsbar storlek, allt ryms utan scroll i liggande och stående, ingen talsyntes
(bara förinspelade mp3) och texten står alltid kvar på skärmen när ljudet är av.

## Testplan (mätbara krav)

1. Spelbart med bara fingrar: hela rundan 15/15 med `Input.dispatchTouchEvent`.
2. Allt ryms: `scrollHeight-innerHeight = 0` och `scrollWidth-innerWidth = 0` i 1024×768,
   768×1024, 390×844 och 1440×900.
3. Svensk text i barnets nivå; inga ord i spelbilden som barnet måste kunna läsa för att förstå
   mekaniken (texten *är* innehållet, men frågan står också skriven).
4. Återkoppling + nytt försök: fel kostar ingen stjärna, andra felet pulsar rätt kort.
5. Ingen inloggning, ingen reklam, inga länkar ut, inga uppgifter om barn.
6. Korrekt fakta: varje uppgift kontrollerad i `verify.cjs` (rätt svar står inte i texten,
   exakt ett rätt kort, förklaringen knyter an till en ledtråd i texten).
7. Röst: varje replik har en mp3 (omni) och `grep -c speechSynthesis` = 0.
8. Kottens hörn tomt i 80×80 px i start, spel och slutruta.

## Validering

Konceptet valdes för att fylla en tunn cell (Språk × 7–9: 5 av 200 rader på adminytan 2026-12-04)
och för att mekaniken skiljer sig från katalogens frågespel: här är texten stimulus och svaret
finns bara som slutledning. Teknisk risk låg – ingen canvas, ingen fysik, bara DOM-kort.
