// Supabase REST API, no external scripts required.
window.TrainingCloud = (() => {
 const url='https://noovaneyzdmcfkdnzdgj.supabase.co', key='sb_publishable_w141hxNChM9y66DAdsUdig_bt_-HOn4';
 const sessionKey='training-cloud-session-v1';
 let session=null; try { session=JSON.parse(localStorage.getItem(sessionKey)); } catch {}
 function setSession(s){session=s; if(s)localStorage.setItem(sessionKey,JSON.stringify(s));else localStorage.removeItem(sessionKey);}
 async function request(path,body,token,method='POST',extra={}){
  const r=await fetch(url+path,{method,headers:{apikey:key,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{}),...extra},...(body===undefined?{}:{body:JSON.stringify(body)})});
  const t=await r.text(); let data;try{data=JSON.parse(t)}catch{data=t} if(!r.ok)throw Error(data?.msg||data?.message||data?.error_description||data?.error||('HTTP '+r.status));return data;
 }
 function saveAuth(s){setSession({...s,expires_at:s.expires_at||Math.floor(Date.now()/1000)+s.expires_in});return session;}
 let refreshing;
 async function token(){if(!session)throw Error('Bitte anmelden');if(session.expires_at>Date.now()/1000+60)return session.access_token;
 if(!refreshing){const old=session;refreshing=request('/auth/v1/token?grant_type=refresh_token',{refresh_token:old.refresh_token}).then(s=>{if(session!==old)throw Error('Anmeldung geändert');return saveAuth(s).access_token}).finally(()=>refreshing=null)}return refreshing;}
 return {get session(){return session},async login(email,password){return saveAuth(await request('/auth/v1/token?grant_type=password',{email,password}))},async signup(email,password){const s=await request('/auth/v1/signup',{email,password});if(s.access_token)return saveAuth(s);return null},logout(){setSession(null)},async push(uid,items){if(!items.length)return;const t=await token();if(session.user.id!==uid)throw Error('Benutzer geändert');await request('/rest/v1/training_items?on_conflict=user_id,item_key',items.map(([item_key,payload])=>({user_id:uid,item_key,payload,updated_at:new Date().toISOString()})),t,'POST',{Prefer:'resolution=merge-duplicates,return=minimal'})},async pull(uid){const t=await token();if(session.user.id!==uid)throw Error('Benutzer geändert');let out=[],offset=0;while(true){const rows=await request('/rest/v1/training_items?select=item_key,payload&order=item_key&limit=500&offset='+offset,undefined,t,'GET');out.push(...rows);if(rows.length<500)return out;offset+=500;}}};
})();
