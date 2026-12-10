import { rotate } from './rotation.mjs';
Deno.serve(async req => {
  if (req.method !== 'POST') return new Response(null,{status:405});
  const expected = (Deno.env.get('PADDLE_ROTATION_TRIGGER') ?? '').trim();
  const supplied = (req.headers.get('x-rotation-trigger') ?? '').trim();
  // Only a dedicated high-entropy secret can invoke this job.
  if (!(/^[a-fA-F0-9]{64}$/).test(expected) || supplied.length !== expected.length) return new Response(null,{status:401});
  let diff = 0;
  for (let i=0;i<expected.length;i++) diff |= expected.charCodeAt(i)^supplied.charCodeAt(i);
  if (diff !== 0) return new Response(null,{status:401});
  try {
    const outcome = await rotate({key:Deno.env.get('PADDLE_LIVE_API_KEY') ?? '', managementToken:Deno.env.get('PADDLE_ROTATION_MANAGEMENT_TOKEN') ?? '',checkOnly:req.headers.get('x-rotation-mode') !== 'scheduled'});
    return Response.json(outcome);
  } catch (error) {
    // Never log request bodies, credentials, or upstream response content.
    const code = error instanceof Error && /^(rotation_configuration_invalid|key_not_rotatable_or_active|key_expiry_missing|key_expired|paddle_http_[0-9]+|management_preflight_http_[0-9]+|secret_persistence_http_[0-9]+|rotation_response_invalid|rotation_verification_failed)$/.test(error.message) ? error.message : 'unexpected_error';
    return Response.json({status:'rotation_failed',code}, {status:503});
  }
});
