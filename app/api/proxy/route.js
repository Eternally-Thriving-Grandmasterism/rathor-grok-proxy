// app/api/proxy/route.js – sovereign Grok API proxy for Rathor-NEXi
// MIT License – Autonomicity Games Inc. 2026

import { NextResponse } from 'next/server';

export async function POST(request) {
  // Allow CORS from rathor.ai (and localhost for dev)
  const origin = request.headers.get('origin');
  const allowedOrigins = ['https://rathor.ai', 'http://localhost:3000'];

  const corsHeaders = {
    'Access-Control-Allow-Origin': allowedOrigins.includes(origin) ? origin : 'https://rathor.ai',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
  };

  // Handle CORS preflight
  if (request.method === 'OPTIONS') {
    return NextResponse.json({}, { headers: corsHeaders });
  }

  try {
    const body = await request.json();

    const gatewayResponse = await fetch(
      'https://gateway.ai.cloudflare.com/v1/c42359e5b7b2b254f5a3a1ad12/rathor-corp-grok/compat/chat/completions',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.XAI_API_KEY}`,
          'cf-aig-authorization': `Bearer ${process.env.CF_AIG_TOKEN}`,
        },
        body: JSON.stringify(body),
      }
    );

    if (!gatewayResponse.ok) {
      const errorText = await gatewayResponse.text();
      return NextResponse.json(
        { error: `Gateway error: ${gatewayResponse.status} - ${errorText}` },
        { status: gatewayResponse.status, headers: corsHeaders }
      );
    }

    const data = await gatewayResponse.json();

    return NextResponse.json(data, { headers: corsHeaders });
  } catch (err) {
    console.error('Proxy error:', err);
    return NextResponse.json(
      { error: 'Lattice disturbance in proxy: ' + err.message },
      { status: 500, headers: corsHeaders }
    );
  }
}

export const config = {
  runtime: 'edge', // optional – faster edge execution
};
