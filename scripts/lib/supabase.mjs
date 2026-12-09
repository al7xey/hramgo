import { createClient } from '@supabase/supabase-js';
import { setTimeout as sleep } from 'node:timers/promises';
export function adminClient(){
  const url=process.env.SUPABASE_URL??process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key=process.env.SUPABASE_SECRET_KEY??process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!key)throw new Error('SUPABASE_URL and SUPABASE_SECRET_KEY must be configured in a private environment.');
  return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>fetch(input,{...init,signal:AbortSignal.timeout(30000)})}});
}
export async function upsertBatches(client,table,rows,onConflict='id'){
  for(let index=0;index<rows.length;index+=150){
    const batch=rows.slice(index,index+150);
    const {error}=await client.from(table).upsert(batch,{onConflict});
    if(error)throw new Error(`Import failed for ${table}, batch ${index}: ${error.code??'unknown'}`);
  }
  console.log(`${table}: ${rows.length}`);
}
const transientStatuses = new Set([0, 429, 502, 503, 504]);

export async function readAll(client, table, select = '*', query = c => c, { wait = sleep } = {}) {
  const rows = [];
  const pageSize = 500;
  for (let offset = 0;; offset += pageSize) {
    for (let attempt = 1; attempt <= 3; attempt++) {
      const { data, error, status } = await query(client.from(table).select(select))
        .order('id')
        .range(offset, offset + pageSize - 1)
        .retry(false);
      if (!error && Array.isArray(data)) {
        rows.push(...data);
        if (data.length < pageSize) return rows;
        break;
      }
      const code = error?.code;
      // Do not log request URLs, headers, response bodies, or untrusted error messages.
      const safeCode = typeof code === 'string' && /^[A-Z0-9_]{1,32}$/.test(code) ? code : 'none';
      const safeStatus = Number.isInteger(status) && status >= 100 && status <= 599 ? status : 'no HTTP response';
      const networkCode = status === 0 && typeof error?.details === 'string'
        ? error.details.match(/\b(?:ENOTFOUND|EAI_AGAIN|ECONNREFUSED|ECONNRESET|ETIMEDOUT)\b/)?.[0]
        : undefined;
      const context = `Supabase read failed: ${table}, offset ${offset}, HTTP ${safeStatus}, code ${networkCode ?? safeCode}`;
      if (networkCode === 'ENOTFOUND' || !transientStatuses.has(status) || attempt === 3) {
        throw new Error(`${context} (attempt ${attempt}/3). Check the project and API status in Supabase Dashboard.`);
      }
      console.warn(`${context} (attempt ${attempt}/3); retrying.`);
      await wait(1000 * 2 ** (attempt - 1));
    }
  }
}
