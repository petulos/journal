import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeTrade } from "@/lib/trades";
import { validateTradePayload } from "@/lib/validation";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const trade = await prisma.trade.findUnique({ where: { id } });

    if (!trade) {
      return NextResponse.json(
        { error: "Obchod nebyl nalezen." },
        { status: 404 }
      );
    }

    return NextResponse.json({ trade: serializeTrade(trade) });
  } catch (error) {
    console.error("GET /api/trades/[id] error:", error);
    return NextResponse.json(
      { error: "Nepodařilo se načíst detail obchodu." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const existing = await prisma.trade.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json(
        { error: "Obchod nebyl nalezen." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const validation = validateTradePayload(body);

    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const { data } = validation;
    const updated = await prisma.trade.update({
      where: { id },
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

    return NextResponse.json({ trade: serializeTrade(updated) });
  } catch (error) {
    console.error("PATCH /api/trades/[id] error:", error);
    return NextResponse.json(
      { error: "Nepodařilo se upravit obchod." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const existing = await prisma.trade.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json(
        { error: "Obchod nebyl nalezen." },
        { status: 404 }
      );
    }

    await prisma.trade.delete({ where: { id } });
    return NextResponse.json({ deleted: true, id });
  } catch (error) {
    console.error("DELETE /api/trades/[id] error:", error);
    return NextResponse.json(
      { error: "Nepodařilo se smazat obchod." },
      { status: 500 }
    );
  }
}
