// functions/api/campaigns/[[id]].js
// GET    /api/campaigns/:id - get campaign (public)
// PUT    /api/campaigns/:id - update (admin)
// DELETE /api/campaigns/:id - delete (admin)

import { corsHeaders, requireAuth } from '../../_utils.js';

export async function onRequestGet(context) {
  const { env, params } = context;
  const id = params.id?.[0];

  if (!id) {
    return new Response(JSON.stringify({ error: 'ID required' }), { status: 400, headers: corsHeaders() });
  }

  try {
    const raw = await env.CAMPAIGNS_KV.get(`campaign:${id}`);
    if (!raw) {
      return new Response(JSON.stringify({ error: 'Not found' }), { status: 404, headers: corsHeaders() });
    }
    return new Response(raw, { headers: corsHeaders() });
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Server error' }), { status: 500, headers: corsHeaders() });
  }
}

export async function onRequestPut(context) {
  const { env, request, params } = context;
  const id = params.id?.[0];

  const authError = requireAuth(request, env);
  if (authError) return authError;

  if (!id) {
    return new Response(JSON.stringify({ error: 'ID required' }), { status: 400, headers: corsHeaders() });
  }

  try {
    const existing = await env.CAMPAIGNS_KV.get(`campaign:${id}`);
    if (!existing) {
      return new Response(JSON.stringify({ error: 'Not found' }), { status: 404, headers: corsHeaders() });
    }

    const body = await request.json();
    const oldData = JSON.parse(existing);

    const updated = {
      ...oldData,
      client: body.client ?? oldData.client,
      campaignName: body.campaignName ?? oldData.campaignName,
      period: body.period ?? oldData.period,
      metrics: body.metrics ?? oldData.metrics,
      cityData: body.cityData ?? oldData.cityData,
      buttonData: body.buttonData ?? oldData.buttonData,
      topSites: body.topSites ?? oldData.topSites,
      insights: body.insights ?? oldData.insights,
      updatedAt: new Date().toISOString()
    };

    await env.CAMPAIGNS_KV.put(`campaign:${id}`, JSON.stringify(updated));

    // Update index
    const listRaw = await env.CAMPAIGNS_KV.get('_campaigns_index');
    if (listRaw) {
      const list = JSON.parse(listRaw);
      const idx = list.findIndex(c => c.id === id);
      if (idx !== -1) {
        list[idx] = { ...list[idx], client: updated.client, campaignName: updated.campaignName, period: updated.period };
        await env.CAMPAIGNS_KV.put('_campaigns_index', JSON.stringify(list));
      }
    }

    return new Response(JSON.stringify(updated), { headers: corsHeaders() });
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Failed to update' }), { status: 500, headers: corsHeaders() });
  }
}

export async function onRequestDelete(context) {
  const { env, request, params } = context;
  const id = params.id?.[0];

  const authError = requireAuth(request, env);
  if (authError) return authError;

  try {
    await env.CAMPAIGNS_KV.delete(`campaign:${id}`);

    // Remove from index
    const listRaw = await env.CAMPAIGNS_KV.get('_campaigns_index');
    if (listRaw) {
      const list = JSON.parse(listRaw).filter(c => c.id !== id);
      await env.CAMPAIGNS_KV.put('_campaigns_index', JSON.stringify(list));
    }

    return new Response(JSON.stringify({ success: true }), { headers: corsHeaders() });
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Failed to delete' }), { status: 500, headers: corsHeaders() });
  }
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}
