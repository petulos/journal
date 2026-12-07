# Pravidla projektu: Lokální Trading Journal

## Cíl projektu
Lokální webová aplikace pro evidenci a analýzu obchodů (futures/akcie/FX) běžící čistě na lokálním stroji bez nutnosti cloudových služeb.

## Technologický stack (neměnit bez souhlasu)
- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS, Lucide React (ikony), Recharts (grafy).
- **Backend a databáze:** Next.js API Routes + lokální **SQLite** databáze (`./data/journal.db`) spravovaná přes **Prisma ORM** (nebo Drizzle ORM).
- **Úložiště obrázků:** Lokální složka `./public/uploads/screenshots/` (cesty k souborům ukládat do DB).

## Architektonická pravidla
1. **Žádná autentizace:** Aplikace je pro jednoho lokálního uživatele. Nevytvářej přihlašovací obrazovky ani správu uživatelů.
2. **Finanční výpočty:** Všechny výpočty PnL, R-multiple, Win Rate a Profit Factoru musí probíhat přesně na backendu nebo v dedikované utilitě (`src/lib/metrics.ts`), nikoli přímo uvnitř UI komponent.
3. **Jazyk rozhraní:** Veškeré texty v uživatelském rozhraní (tlačítka, popisky, formuláře) piš v **češtině**. Kód, názvy proměnných, databázové sloupce a komentáře piš v **angličtině**.
4. **Bezpečnost a Git:** Složky `/data`, `/public/uploads` a soubor `.env` musí být vždy v `.gitignore`, aby se osobní obchodní data nedostala do repozitáře.

## Pracovní postup agenta (Workflow)
- **Plánování:** Před každou větší změnou nejprve vytvoř písemný implementační plán a počkej na schválení.
- **Ověření v prohlížeči:** Po dokončení každé fáze spusť vývojový server, otevři aplikaci ve vestavěném prohlížeči, vyzkoušej novou funkčnost (vytvoření/úpravu záznamu) a pořiď screenshoty jako artefakt.
- **Čistota kódu:** Před označením úkolu za hotový vždy spusť kontrolu typů (`npm run build` nebo `tsc --noEmit`) a oprav případné chyby.