import { NextResponse } from 'next/server';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.NEON_DB_URL,
});

export async function GET() {
  const client = await pool.connect();
  try {
    const res = await client.query('SELECT * FROM historical_events');
    return NextResponse.json(res.rows);
  } finally {
    client.release();
  }
}

export async function POST(req: Request) {
  const data = await req.json();
  const client = await pool.connect();
  try {
    const { id, title, summary, details, significance, start_year, end_year, display_date, region, connections } = data;
    await client.query(
      `INSERT INTO historical_events (id, title, summary, details, significance, start_year, end_year, display_date, region, connections)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [id, title, summary, details, significance, start_year, end_year, display_date, region, connections]
    );
    return NextResponse.json({ success: true });
  } finally {
    client.release();
  }
}
