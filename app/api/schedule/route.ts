import { NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';

type Gender = 'Male' | 'Female';

interface DirectoryVolunteer {
  id: string;
  fullName: string;
  phone: string;
  gender: Gender;
  spouseName: string;
  approved: boolean;
}

interface SwapNote {
  id: string;
  sundayDate: string;
  substituteName: string;
  reason?: string;
}

interface VolunteerAssignment {
  id: string;
  fullName: string;
  phone: string;
  gender: Gender;
  spouseName: string;
  notes: string;
  signedUpAt: string;
  swaps: SwapNote[];
}

const PHONE_REGEX = /^(?:\+[1-9]\d{6,14}|0\d{9})$/;

function normalizePhone(phone: string): string {
  const trimmed = phone.trim();
  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  return hasPlus ? `+${digits}` : digits;
}

function normalizeName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

function getSql() {
  const databaseUrl =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.DATABASE_URL_UNPOOLED;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is missing. Connect Neon Postgres in Vercel Storage.');
  }
  return neon(databaseUrl);
}

type SqlClient = ReturnType<typeof getSql>;

async function ensureTables(sql: SqlClient) {
  await sql`
    CREATE TABLE IF NOT EXISTS directory_volunteers (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL,
      gender TEXT NOT NULL,
      spouse_name TEXT NOT NULL DEFAULT '',
      approved BOOLEAN NOT NULL DEFAULT TRUE
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS assignments (
      id TEXT PRIMARY KEY,
      month_key TEXT NOT NULL,
      slot_id TEXT NOT NULL,
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      gender TEXT NOT NULL,
      spouse_name TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      signed_up_at TEXT NOT NULL,
      UNIQUE(month_key, slot_id)
    )
  `;

  await sql`
    ALTER TABLE assignments
    ADD COLUMN IF NOT EXISTS notes TEXT NOT NULL DEFAULT ''
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS swap_notes (
      id TEXT PRIMARY KEY,
      assignment_id TEXT NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
      sunday_date TEXT NOT NULL,
      substitute_name TEXT NOT NULL,
      reason TEXT
    )
  `;
}

export async function GET() {
  try {
    const sql = getSql();
    await ensureTables(sql);

    const dirRows = await sql`
      SELECT id, full_name, phone, gender, spouse_name, approved
      FROM directory_volunteers
      ORDER BY full_name ASC
    `;

    const assignRows = await sql`
      SELECT id, month_key, slot_id, full_name, phone, gender, spouse_name, notes, signed_up_at
      FROM assignments
    `;

    const swapRows = await sql`
      SELECT id, assignment_id, sunday_date, substitute_name, reason
      FROM swap_notes
    `;

    const swapsByAssignment: Record<string, SwapNote[]> = {};
    for (const row of swapRows) {
      const assignId = String(row.assignment_id);
      if (!swapsByAssignment[assignId]) {
        swapsByAssignment[assignId] = [];
      }
      swapsByAssignment[assignId].push({
        id: String(row.id),
        sundayDate: String(row.sunday_date),
        substituteName: String(row.substitute_name),
        reason: row.reason ? String(row.reason) : undefined,
      });
    }

    const schedule: Record<string, Record<string, VolunteerAssignment>> = {};
    for (const row of assignRows) {
      const monthKey = String(row.month_key);
      const slotId = String(row.slot_id);
      const assignId = String(row.id);

      if (!schedule[monthKey]) {
        schedule[monthKey] = {};
      }
      schedule[monthKey][slotId] = {
        id: assignId,
        fullName: String(row.full_name),
        phone: String(row.phone),
        gender: (row.gender === 'Male' ? 'Male' : 'Female') as Gender,
        spouseName: String(row.spouse_name ?? ''),
        notes: String(row.notes ?? ''),
        signedUpAt: String(row.signed_up_at),
        swaps: swapsByAssignment[assignId] ?? [],
      };
    }

    const directory: DirectoryVolunteer[] = dirRows.map((row) => ({
      id: String(row.id),
      fullName: String(row.full_name),
      phone: String(row.phone),
      gender: (row.gender === 'Male' ? 'Male' : 'Female') as Gender,
      spouseName: String(row.spouse_name ?? ''),
      approved: Boolean(row.approved),
    }));

    return NextResponse.json({ schedule, directory });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load schedule data.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const sql = getSql();
    await ensureTables(sql);
    const body = (await request.json()) as Record<string, unknown>;
    const action = typeof body.action === 'string' ? body.action : '';

    if (action === 'signup') {
      const monthKey = typeof body.monthKey === 'string' ? body.monthKey.trim() : '';
      const slotId = typeof body.slotId === 'string' ? body.slotId.trim() : '';
      const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
      const rawPhone = typeof body.phone === 'string' ? body.phone.trim() : '';
      const phone = normalizePhone(rawPhone);
      const gender: Gender = body.gender === 'Male' ? 'Male' : 'Female';
      const spouseName = typeof body.spouseName === 'string' ? body.spouseName.trim() : '';
      const notes = typeof body.notes === 'string' ? body.notes.trim() : '';

      if (!monthKey || !slotId || !fullName || !phone) {
        return NextResponse.json({ error: 'Missing required volunteer fields.' }, { status: 400 });
      }

      if (!PHONE_REGEX.test(phone)) {
        return NextResponse.json(
          {
            error:
              'Please enter a valid local (07xxxxxxxx) or international (+2547xxxxxxxx) phone number.',
          },
          { status: 400 }
        );
      }

      const existingMonthRows = await sql`
        SELECT slot_id, full_name FROM assignments WHERE month_key = ${monthKey}
      `;
      const alreadyServing = existingMonthRows.find(
        (r) =>
          String(r.slot_id) !== slotId &&
          normalizeName(String(r.full_name)) === normalizeName(fullName)
      );
      if (alreadyServing) {
        return NextResponse.json(
          { error: `${fullName} is already signed up for another role in ${monthKey}.` },
          { status: 409 }
        );
      }

      const id = `vol-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const signedUpAt = new Date().toISOString().slice(0, 10);

      try {
        await sql`
          INSERT INTO assignments (id, month_key, slot_id, full_name, phone, gender, spouse_name, notes, signed_up_at)
          VALUES (${id}, ${monthKey}, ${slotId}, ${fullName}, ${phone}, ${gender}, ${spouseName}, ${notes}, ${signedUpAt})
        `;
      } catch (dbErr) {
        const pgErr = dbErr as { code?: string };
        if (pgErr.code === '23505') {
          return NextResponse.json(
            {
              error:
                'Someone else just signed up for this role a moment ago. Please pick another open spot.',
            },
            { status: 409 }
          );
        }
        throw dbErr;
      }

      const dirId = `dir-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      await sql`
        INSERT INTO directory_volunteers (id, full_name, phone, gender, spouse_name, approved)
        VALUES (${dirId}, ${fullName}, ${phone}, ${gender}, ${spouseName}, TRUE)
        ON CONFLICT (full_name) DO NOTHING
      `;

      return NextResponse.json({ ok: true });
    }

    if (action === 'update_notes') {
      const monthKey = typeof body.monthKey === 'string' ? body.monthKey.trim() : '';
      const slotId = typeof body.slotId === 'string' ? body.slotId.trim() : '';
      const rawPhone = typeof body.phone === 'string' ? body.phone.trim() : '';
      const phone = normalizePhone(rawPhone);
      const notes = typeof body.notes === 'string' ? body.notes.trim() : '';

      if (!monthKey || !slotId) {
        return NextResponse.json({ error: 'Month and role slot are required.' }, { status: 400 });
      }

      if (!PHONE_REGEX.test(phone)) {
        return NextResponse.json(
          {
            error:
              'Please enter a valid local (07xxxxxxxx) or international (+2547xxxxxxxx) phone number.',
          },
          { status: 400 }
        );
      }

      const existingRows = await sql`
        SELECT phone FROM assignments
        WHERE month_key = ${monthKey} AND slot_id = ${slotId}
        LIMIT 1
      `;

      if (existingRows.length === 0) {
        return NextResponse.json({ error: 'Assignment not found.' }, { status: 404 });
      }

      if (normalizePhone(String(existingRows[0].phone)) !== phone) {
        return NextResponse.json(
          { error: 'Phone number does not match this volunteer signup.' },
          { status: 403 }
        );
      }

      await sql`
        UPDATE assignments
        SET notes = ${notes}
        WHERE month_key = ${monthKey} AND slot_id = ${slotId}
      `;

      return NextResponse.json({ ok: true });
    }

    if (action === 'delete_note') {
      const monthKey = typeof body.monthKey === 'string' ? body.monthKey.trim() : '';
      const slotId = typeof body.slotId === 'string' ? body.slotId.trim() : '';
      const coordinatorOverride = body.coordinatorOverride === true;

      if (!monthKey || !slotId) {
        return NextResponse.json({ error: 'Month and role slot are required.' }, { status: 400 });
      }

      const existingRows = await sql`
        SELECT phone FROM assignments
        WHERE month_key = ${monthKey} AND slot_id = ${slotId}
        LIMIT 1
      `;

      if (existingRows.length === 0) {
        return NextResponse.json({ error: 'Assignment not found.' }, { status: 404 });
      }

      if (!coordinatorOverride) {
        const rawPhone = typeof body.phone === 'string' ? body.phone.trim() : '';
        const phone = normalizePhone(rawPhone);

        if (!PHONE_REGEX.test(phone)) {
          return NextResponse.json(
            {
              error:
                'Please enter a valid local (07xxxxxxxx) or international (+2547xxxxxxxx) phone number.',
            },
            { status: 400 }
          );
        }

        if (normalizePhone(String(existingRows[0].phone)) !== phone) {
          return NextResponse.json(
            { error: 'Phone number does not match this volunteer signup.' },
            { status: 403 }
          );
        }
      }

      await sql`
        UPDATE assignments
        SET notes = ''
        WHERE month_key = ${monthKey} AND slot_id = ${slotId}
      `;

      return NextResponse.json({ ok: true });
    }

    if (action === 'remove_assignment') {
      const monthKey = typeof body.monthKey === 'string' ? body.monthKey.trim() : '';
      const slotId = typeof body.slotId === 'string' ? body.slotId.trim() : '';
      const coordinatorOverride = body.coordinatorOverride === true;

      if (!monthKey || !slotId) {
        return NextResponse.json({ error: 'Month and role slot are required.' }, { status: 400 });
      }

      const existingRows = await sql`
        SELECT phone FROM assignments
        WHERE month_key = ${monthKey} AND slot_id = ${slotId}
        LIMIT 1
      `;

      if (existingRows.length === 0) {
        return NextResponse.json({ error: 'This role is already open.' }, { status: 404 });
      }

      if (!coordinatorOverride) {
        const rawPhone = typeof body.phone === 'string' ? body.phone.trim() : '';
        const phone = normalizePhone(rawPhone);

        if (!PHONE_REGEX.test(phone)) {
          return NextResponse.json(
            {
              error:
                'Please enter a valid local (07xxxxxxxx) or international (+2547xxxxxxxx) phone number.',
            },
            { status: 400 }
          );
        }

        if (normalizePhone(String(existingRows[0].phone)) !== phone) {
          return NextResponse.json(
            { error: 'Phone number does not match this volunteer signup.' },
            { status: 403 }
          );
        }
      }

      await sql`
        DELETE FROM assignments WHERE month_key = ${monthKey} AND slot_id = ${slotId}
      `;
      return NextResponse.json({ ok: true });
    }

    if (action === 'add_swap') {
      const monthKey = typeof body.monthKey === 'string' ? body.monthKey.trim() : '';
      const slotId = typeof body.slotId === 'string' ? body.slotId.trim() : '';
      const sundayDate = typeof body.sundayDate === 'string' ? body.sundayDate.trim() : '';
      const substituteName =
        typeof body.substituteName === 'string' ? body.substituteName.trim() : '';
      const reason =
        typeof body.reason === 'string' && body.reason.trim() ? body.reason.trim() : null;

      if (!monthKey || !slotId || !sundayDate || !substituteName) {
        return NextResponse.json(
          { error: 'Sunday date and substitute name are required.' },
          { status: 400 }
        );
      }

      const assignRows = await sql`
        SELECT id FROM assignments WHERE month_key = ${monthKey} AND slot_id = ${slotId} LIMIT 1
      `;
      if (assignRows.length === 0) {
        return NextResponse.json({ error: 'Assignment not found.' }, { status: 404 });
      }

      const swapId = `swap-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const assignmentId = String(assignRows[0].id);

      await sql`
        INSERT INTO swap_notes (id, assignment_id, sunday_date, substitute_name, reason)
        VALUES (${swapId}, ${assignmentId}, ${sundayDate}, ${substituteName}, ${reason})
      `;

      return NextResponse.json({ ok: true });
    }

    if (action === 'delete_swap') {
      const swapId = typeof body.swapId === 'string' ? body.swapId.trim() : '';
      await sql`DELETE FROM swap_notes WHERE id = ${swapId}`;
      return NextResponse.json({ ok: true });
    }

    if (action === 'add_directory') {
      const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
      const rawPhone = typeof body.phone === 'string' ? body.phone.trim() : '';
      const phone = normalizePhone(rawPhone);
      const gender: Gender = body.gender === 'Male' ? 'Male' : 'Female';
      const spouseName = typeof body.spouseName === 'string' ? body.spouseName.trim() : '';

      if (!fullName || !phone) {
        return NextResponse.json({ error: 'Full name and phone are required.' }, { status: 400 });
      }

      if (!PHONE_REGEX.test(phone)) {
        return NextResponse.json(
          {
            error:
              'Please enter a valid local (07xxxxxxxx) or international (+2547xxxxxxxx) phone number.',
          },
          { status: 400 }
        );
      }

      const existing = await sql`SELECT full_name FROM directory_volunteers`;
      const isDuplicate = existing.some(
        (r) => normalizeName(String(r.full_name)) === normalizeName(fullName)
      );
      if (isDuplicate) {
        return NextResponse.json(
          { error: 'This volunteer is already in the approved directory.' },
          { status: 409 }
        );
      }

      const dirId = `dir-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      await sql`
        INSERT INTO directory_volunteers (id, full_name, phone, gender, spouse_name, approved)
        VALUES (${dirId}, ${fullName}, ${phone}, ${gender}, ${spouseName}, TRUE)
      `;

      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'Unsupported action.' }, { status: 400 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Database request failed.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}