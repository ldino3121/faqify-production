const DAY = 86400000;
const HOST = 'https://api.paddle.com';
const PROJECT = 'dlzshcshqjdghmtzlbma';
const SECRET = 'PADDLE_LIVE_API_KEY';
const keyId = key => /^pdl_live_apikey_([a-z0-9]{26})_/.exec(key)?.[1];
export async function rotate({key, managementToken, request=fetch, now=Date.now(), checkOnly=false}) {
  const id = keyId(key);
  if (!id || !managementToken) throw Error('rotation_configuration_invalid');
  const path = '/api-keys/apikey_' + id;
  async function paddle(route, auth, body) {
    const r = await request(HOST + route, {method: body ? 'POST' : 'GET', redirect:'error',
      headers:{Authorization:'Bearer '+auth,'Content-Type':'application/json'}, ...(body ? {body:JSON.stringify(body)} : {})});
    if (!r.ok) throw Error('paddle_http_'+r.status);
    return (await r.json()).data;
  }
  const meta = await paddle(path,key);
  if (meta.id !== 'apikey_'+id || meta.status !== 'active' || meta.rotatable !== true) throw Error('key_not_rotatable_or_active');
  const expires = Date.parse(meta.expires_at);
  if (!Number.isFinite(expires)) throw Error('key_expiry_missing');
  const managementUrl = 'https://api.supabase.com/v1/projects/'+PROJECT+'/secrets';
  const access = await request(managementUrl,{method:'GET',redirect:'error',headers:{Authorization:'Bearer '+managementToken}});
  if (!access.ok) throw Error('management_preflight_http_'+access.status);
  await access.body?.cancel();
  if (checkOnly) return {status:'checked',expires_at:meta.expires_at,rotation_due:expires-now<=30*DAY};
  if (expires-now > 30*DAY) return {status:'not_due',expires_at:meta.expires_at};
  if (expires <= now) throw Error('key_expired');
  const rotation = await paddle(path+'/rotations',key,{grace_period_seconds:86400,new_key_expires_at:new Date(now+90*DAY).toISOString()});
  const next = rotation.new_key;
  if (typeof next !== 'string' || keyId(next) !== id || next === key) throw Error('rotation_response_invalid');
  // Persist before activation. If persistence fails, previous key stays active.
  const saved = await request('https://api.supabase.com/v1/projects/'+PROJECT+'/secrets',{
    method:'POST',redirect:'error',headers:{Authorization:'Bearer '+managementToken,'Content-Type':'application/json'},
    body:JSON.stringify([{name:SECRET,value:next}])});
  if (!saved.ok) throw Error('secret_persistence_http_'+saved.status);
  const confirmed = await paddle(path,next);
  if (confirmed.id !== 'apikey_'+id || confirmed.status !== 'active' || !Number.isFinite(Date.parse(confirmed.expires_at)) || Date.parse(confirmed.expires_at) < now+89*DAY) throw Error('rotation_verification_failed');
  return {status:'rotated',expires_at:confirmed.expires_at};
}
