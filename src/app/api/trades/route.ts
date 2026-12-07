import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTradesWithKpis, serializeTrade } from "@/lib/trades";
import { validateTradePayload } from "@/lib/validation";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get("symbol") ?? undefined;
    const setup = searchParams.get("setup") ?? undefined;
    const period = searchParams.get("period") ?? undefined;
    const date = searchParams.get("date") ?? undefined;

    const payload = await getTradesWithKpis({ symbol, setup, period, date });
    return NextResponse.json(payload);
  } catch (error) {
    console.error("GET /api/trades error:", error);
    return NextResponse.json(
      { error: "Nepodařilo se načíst obchody z databáze." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = validateTradePayload(body);

    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const { data } = validation;
    const created = await prisma.trade.create({
      data: {
        symbol: data.symbol,
        direction: data.direction,
        session: data.session,
        setup: data.setup,
        entryDate: new Date(data.entryDate),
        exitDate: new Date(data.exitDate),
        entryPrice: data.entryPrice,
        exitPrice: data.exitPrice,
        stopLoss: data.stopLoss,
        takeProfit: data.takeProfit,
        quantity: data.quantity,
        pnlNet: data.pnlNet,
        rMultiple: data.rMultiple,
        rating: data.rating,
        notes: data.notes,
        screenshotBefore: data.screenshotBefore ?? null,
        screenshotAfter: data.screenshotAfter ?? null,
      },
    });

    return NextResponse.json(
      { trade: serializeTrade(created) },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/trades error:", error);
    return NextResponse.json(
      { error: "Nepodařilo se uložit obchod." },
      { status: 500 }
    );
  }
}
