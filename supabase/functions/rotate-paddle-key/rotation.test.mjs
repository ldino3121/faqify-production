import test from 'node:test';
import assert from 'node:assert/strict';
import {rotate} from './rotation.mjs';
const now = Date.parse('2027-02-10T00:00:00Z');
const id='a'.repeat(26), key='pdl_live_apikey_'+id+'_old', next='pdl_live_apikey_'+id+'_new';
const meta=(days,rotatable=true)=>({id:'apikey_'+id,status:'active',rotatable,expires_at:new Date(now+days*86400000).toISOString()});
const response=(data,status=200)=>new Response(JSON.stringify({data}),{status});
test('not due has no write',async()=>{let n=0;const out=await rotate({key,managementToken:'fake',now,request:async()=>{n++;return response(meta(60))}});assert.equal(n,2);assert.equal(out.status,'not_due')});
test('persist before activation, verified new expiry',async()=>{let n=0;const out=await rotate({key,managementToken:'fake',now,request:async(url,o)=>{n++;if(n===1)return response(meta(20));if(n===2){assert.equal(o.method,'GET');return response({})}if(n===3){assert.match(url,/rotations$/);assert.equal(JSON.parse(o.body).grace_period_seconds,86400);return response({new_key:next})}if(n===4){assert.match(url,/api.supabase.com/);assert.equal(JSON.parse(o.body)[0].value,next);return response({})}assert.equal(o.headers.Authorization,'Bearer '+next);return response(meta(90))}});assert.equal(n,5);assert.equal(out.status,'rotated')});
test('storage failure does not activate',async()=>{let n=0;await assert.rejects(rotate({key,managementToken:'fake',now,request:async()=>{n++;return n===1?response(meta(20)):n===2?response({}):n===3?response({new_key:next}):response({},403)}}),/secret_persistence/);assert.equal(n,4)});
test('nonrotatable blocked',async()=>{await assert.rejects(rotate({key,managementToken:'fake',now,request:async()=>response(meta(20,false))}),/not_rotatable/)});

test('manual check does not rotate even if due',async()=>{let count=0;const out=await rotate({key,managementToken:'fake',now,checkOnly:true,request:async(url,o)=>{count++;assert.equal(o.method,'GET');return response(meta(10))}});assert.equal(count,2);assert.equal(out.status,'checked');assert.equal(out.rotation_due,true)});
