import { NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';

const COORDINATOR_PIN = '2001';

function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL is not configured in environment variables.');
  }
  return neon(url);
}

async function ensurePrayerTable() {
  const sql = getSql();
  await sql`
    CREATE TABLE IF NOT EXISTS prayer_requests (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      ministry_role TEXT NOT NULL,
      request TEXT NOT NULL,
      prayer_count INTEGER NOT NULL DEFAULT 0,
      is_answered BOOLEAN NOT NULL DEFAULT FALSE,
      answered_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;
  // Safely migrate existing tables created prior to answered tracking
  await sql`
    ALTER TABLE prayer_requests
    ADD COLUMN IF NOT EXISTS is_answered BOOLEAN NOT NULL DEFAULT FALSE;
  `;
  await sql`
    ALTER TABLE prayer_requests
    ADD COLUMN IF NOT EXISTS answered_at TIMESTAMPTZ;
  `;
}

export async function GET() {
  try {
    await ensurePrayerTable();
    const sql = getSql();
    const rows = await sql`
      SELECT id, name, ministry_role, request, prayer_count, is_answered, answered_at, created_at
      FROM prayer_requests
      ORDER BY created_at DESC;
    `;

    const prayers = rows.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      ministryRole: String(r.ministry_role),
      request: String(r.request),
      prayerCount: Number(r.prayer_count ?? 0),
      isAnswered: Boolean(r.is_answered),
      answeredAt: r.answered_at ? String(r.answered_at) : null,
      createdAt: String(r.created_at),
    }));

    return NextResponse.json({ prayers });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load prayer wall.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await ensurePrayerTable();
    const sql = getSql();
    const body = (await request.json()) as {
      action?: 'create' | 'pray' | 'answer';
      id?: string;
      pin?: string;
      name?: string;
      ministryRole?: string;
      request?: string;
    };

    if (body.action === 'pray') {
      const prayerId = String(body.id ?? '').trim();
      if (!prayerId) {
        return NextResponse.json({ error: 'Prayer ID is required.' }, { status: 400 });
      }

      const updated = await sql`
        UPDATE prayer_requests
        SET prayer_count = prayer_count + 1
        WHERE id = ${prayerId}
        RETURNING id, prayer_count;
      `;

      if (updated.length === 0) {
        return NextResponse.json({ error: 'Prayer request not found.' }, { status: 404 });
      }

      return NextResponse.json({
        ok: true,
        prayerCount: Number(updated[0].prayer_count),
      });
    }

    if (body.action === 'answer') {
      const prayerId = String(body.id ?? '').trim();
      const pin = String(body.pin ?? '').trim();

      if (pin !== COORDINATOR_PIN) {
        return NextResponse.json(
          { error: 'Invalid Coordinator PIN.' },
          { status: 403 }
        );
      }

      if (!prayerId) {
        return NextResponse.json({ error: 'Prayer ID is required.' }, { status: 400 });
      }

      const updated = await sql`
        UPDATE prayer_requests
        SET is_answered = TRUE,
            answered_at = NOW()
        WHERE id = ${prayerId}
        RETURNING id, is_answered, answered_at;
      `;

      if (updated.length === 0) {
        return NextResponse.json({ error: 'Prayer request not found.' }, { status: 404 });
      }

      return NextResponse.json({
        ok: true,
        answeredAt: String(updated[0].answered_at),
      });
    }

    // Default action: 'create'
    const name = String(body.name ?? '').trim();
    const ministryRole = String(body.ministryRole ?? '').trim();
    const prayerText = String(body.request ?? '').trim();

    if (!name || !ministryRole || !prayerText) {
      return NextResponse.json(
        { error: 'Name, Ministry Role, and Prayer Request are required.' },
        { status: 400 }
      );
    }

    const id = `prayer_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    await sql`
      INSERT INTO prayer_requests (id, name, ministry_role, request, prayer_count, is_answered)
      VALUES (${id}, ${name}, ${ministryRole}, ${prayerText}, 0, FALSE);
    `;

    return NextResponse.json({ ok: true, id });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update prayer wall.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}