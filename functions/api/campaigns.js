// functions/api/campaigns.js
// GET  /api/campaigns - list all (admin only)
// POST /api/campaigns - create new campaign

import { verifyToken, generateId, corsHeaders, requireAuth } from '../_utils.js';

export async function onRequestGet(context) {
  const { env, request } = context;

  const authError = requireAuth(request, env);
  if (authError) return authError;

  try {
    const listRaw = await env.CAMPAIGNS_KV.get('_campaigns_index');
    const list = listRaw ? JSON.parse(listRaw) : [];
    return new Response(JSON.stringify(list), { headers: corsHeaders() });
  } catch (e) {
    return new Response(JSON.stringify([]), { headers: corsHeaders() });
  }
}

export async function onRequestPost(context) {
  const { env, request } = context;

  const authError = requireAuth(request, env);
  if (authError) return authError;

  try {
    const body = await request.json();
    const id = generateId();

    const campaign = {
      id,
      client: body.client || '',
      campaignName: body.campaignName || '',
      period: body.period || '',
      metrics: body.metrics || {},
      cityData: body.cityData || [],
      buttonData: body.buttonData || [],
      topSites: body.topSites || [],
      insights: body.insights || [],
      createdAt: new Date().toISOString()
    };

    // Save full campaign
    await env.CAMPAIGNS_KV.put(`campaign:${id}`, JSON.stringify(campaign));

    // Update index (summary only)
    const listRaw = await env.CAMPAIGNS_KV.get('_campaigns_index');
    const list = listRaw ? JSON.parse(listRaw) : [];
    list.unshift({ id, client: campaign.client, campaignName: campaign.campaignName, period: campaign.period, createdAt: campaign.createdAt });
    await env.CAMPAIGNS_KV.put('_campaigns_index', JSON.stringify(list));

    return new Response(JSON.stringify(campaign), {
      status: 201,
      headers: corsHeaders()
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Failed to create campaign' }), {
      status: 500,
      headers: corsHeaders()
    });
  }
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}
