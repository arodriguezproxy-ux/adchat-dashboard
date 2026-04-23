// functions/api/auth.js
// POST /api/auth - validate admin password

export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const body = await request.json();
    const { password } = body;

    const adminPassword = env.ADMIN_PASSWORD || 'adchat2024';

    if (password !== adminPassword) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: corsHeaders()
      });
    }

    // Simple token: base64 of password + timestamp (not cryptographic, but sufficient for this use case)
    const token = btoa(`${password}:${Date.now()}`);

    return new Response(JSON.stringify({ token }), {
      status: 200,
      headers: corsHeaders()
    });

  } catch (e) {
    return new Response(JSON.stringify({ error: 'Bad request' }), {
      status: 400,
      headers: corsHeaders()
    });
  }
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}

function corsHeaders() {
  return {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  };
}
