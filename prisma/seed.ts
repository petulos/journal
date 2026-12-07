import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const SAMPLE_TRADES = [
  {
    symbol: "NQ",
    direction: "LONG",
    session: "NY AM",
    setup: "Liquidity Sweep",
    entryDate: new Date("2026-11-23T14:42:00Z"),
    exitDate: new Date("2026-11-23T15:18:00Z"),
    entryPrice: 20842.5,
    exitPrice: 20905.0,
    stopLoss: 20817.5,
    takeProfit: 20915.0,
    quantity: 1,
    pnlNet: 1242.0,
    rMultiple: 2.5,
    rating: 5,
    notes:
      "Před obchodem: Výběr likvidity pod asijským minimem před otevřením NYSE, čisté MSS na 1m grafu.\nPo obchodě: Vstup přesně na limitu, částečný výstup před kulatým levelem 20910, disciplína 100 %.",
    screenshotBefore: null,
    screenshotAfter: null,
  },
  {
    symbol: "MNQ",
    direction: "SHORT",
    session: "NY AM",
    setup: "FVG",
    entryDate: new Date("2026-11-24T15:05:00Z"),
    exitDate: new Date("2026-11-24T15:24:00Z"),
    entryPrice: 20964.0,
    exitPrice: 20989.0,
    stopLoss: 20989.0,
    takeProfit: 20904.0,
    quantity: 4,
    pnlNet: -206.4,
    rMultiple: -1.0,
    rating: 4,
    notes:
      "Před obchodem: Medvědí 5m FVG v prémiové zóně po prvním impulzu.\nPo obchodě: Trh byl silně nákupní, stop loss zasažen bez skluzu. Dobré dodržení rizika.",
    screenshotBefore: null,
    screenshotAfter: null,
  },
  {
    symbol: "NQ",
    direction: "LONG",
    session: "London",
    setup: "Breakout",
    entryDate: new Date("2026-11-25T08:35:00Z"),
    exitDate: new Date("2026-11-25T09:12:00Z"),
    entryPrice: 21010.0,
    exitPrice: 21054.0,
    stopLoss: 20988.0,
    takeProfit: 21060.0,
    quantity: 1,
    pnlNet: 872.0,
    rMultiple: 2.0,
    rating: 5,
    notes:
      "Před obchodem: Průraz ranní konsolidace v Londýně se zvýšeným objemem na retestu.\nPo obchodě: Čistý průběh k dennímu maximu, výstup těsně před rezistencí.",
    screenshotBefore: null,
    screenshotAfter: null,
  },
  {
    symbol: "MNQ",
    direction: "LONG",
    session: "NY PM",
    setup: "Liquidity Sweep",
    entryDate: new Date("2026-11-26T18:15:00Z"),
    exitDate: new Date("2026-11-26T18:49:00Z"),
    entryPrice: 21095.0,
    exitPrice: 21145.0,
    stopLoss: 21070.0,
    takeProfit: 21145.0,
    quantity: 5,
    pnlNet: 492.0,
    rMultiple: 2.0,
    rating: 5,
    notes:
      "Před obchodem: Sweep obědového minima (NY Lunch Low) s okamžitou reakcí na 15m OB.\nPo obchodě: TP zasažen na tick přesně, klidná exekuce bez zásahu do pozice.",
    screenshotBefore: null,
    screenshotAfter: null,
  },
  {
    symbol: "NQ",
    direction: "SHORT",
    session: "NY AM",
    setup: "Breakout",
    entryDate: new Date("2026-11-27T14:52:00Z"),
    exitDate: new Date("2026-11-27T15:01:00Z"),
    entryPrice: 21182.0,
    exitPrice: 21204.0,
    stopLoss: 21204.0,
    takeProfit: 21130.0,
    quantity: 1,
    pnlNet: -448.0,
    rMultiple: -1.0,
    rating: 2,
    notes:
      "Před obchodem: Průraz lokálního supportu bez potvrzení uzavřenou svíčkou.\nPo obchodě: FOMO vstup uprostřed range – falešný průraz, porušení pravidla o čekání na retest.",
    screenshotBefore: null,
    screenshotAfter: null,
  },
  {
    symbol: "MNQ",
    direction: "SHORT",
    session: "London",
    setup: "FVG",
    entryDate: new Date("2026-11-30T09:10:00Z"),
    exitDate: new Date("2026-11-30T10:05:00Z"),
    entryPrice: 21240.0,
    exitPrice: 21172.5,
    stopLoss: 21265.0,
    takeProfit: 21165.0,
    quantity: 4,
    pnlNet: 533.6,
    rMultiple: 2.7,
    rating: 5,
    notes:
      "Před obchodem: Reakce na 1H FVG v souladu s vyšším časovým rámcem.\nPo obchodě: Výborný poměr rizika a zisku, posun SL na BE po dosažení 1.5R.",
    screenshotBefore: null,
    screenshotAfter: null,
  },
  {
    symbol: "MNQ",
    direction: "LONG",
    session: "NY PM",
    setup: "FVG",
    entryDate: new Date("2026-12-01T19:05:00Z"),
    exitDate: new Date("2026-12-01T19:22:00Z"),
    entryPrice: 21290.0,
    exitPrice: 21270.0,
    stopLoss: 21270.0,
    takeProfit: 21340.0,
    quantity: 3,
    pnlNet: -124.8,
    rMultiple: -1.0,
    rating: 3,
    notes:
      "Před obchodem: Býčí FVG v pozdní odpolední seanci při nízké volatilitě.\nPo obchodě: Zbytečně pozdní vstup před koncem dne, kdy chybělo momentum.",
    screenshotBefore: null,
    screenshotAfter: null,
  },
  {
    symbol: "NQ",
    direction: "SHORT",
    session: "NY AM",
    setup: "Liquidity Sweep",
    entryDate: new Date("2026-12-02T14:38:00Z"),
    exitDate: new Date("2026-12-02T15:14:00Z"),
    entryPrice: 21355.0,
    exitPrice: 21280.0,
    stopLoss: 21380.0,
    takeProfit: 21275.0,
    quantity: 1,
    pnlNet: 1492.0,
    rMultiple: 3.0,
    rating: 5,
    notes:
      "Před obchodem: Sweep předchozího denního maxima (PDH) při otevření NY seance + SMT divergence s ES.\nPo obchodě: A+ setup, plná trpělivost na potvrzení i podržení k hlavnímu cíli.",
    screenshotBefore: null,
    screenshotAfter: null,
  },
];

async function main() {
  const existingCount = await prisma.trade.count();
  if (existingCount > 0) {
    console.log(
      `Database already contains ${existingCount} trades. Skipping seed.`
    );
    return;
  }

  for (const trade of SAMPLE_TRADES) {
    await prisma.trade.create({ data: trade });
  }

  console.log(`Seeded ${SAMPLE_TRADES.length} sample NQ/MNQ trades.`);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
