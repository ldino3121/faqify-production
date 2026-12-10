import { rotate } from './rotation.mjs';
Deno.serve(async req => {
  if (req.method !== 'POST') return new Response(null,{status:405});
  const expected = Deno.env.get('PADDLE_ROTATION_TRIGGER') ?? '';
  const supplied = req.headers.get('x-rotation-trigger') ?? '';
  // Only a dedicated high-entropy secret can invoke this job.
  if (expected.length < 32 || supplied.length !== expected.length) return new Response(null,{status:401});
  let diff = 0;
  for (let i=0;i<expected.length;i++) diff |= expected.charCodeAt(i)^supplied.charCodeAt(i);
  if (diff !== 0) return new Response(null,{status:401});
  try {
    const outcome = await rotate({key:Deno.env.get('PADDLE_LIVE_API_KEY') ?? '', managementToken:Deno.env.get('PADDLE_ROTATION_MANAGEMENT_TOKEN') ?? ''});
    return Response.json(outcome);
  } catch {
    // Never log request bodies, credentials, or upstream response content.
    return Response.json({status:'rotation_failed'}, {status:503});
  }
});
