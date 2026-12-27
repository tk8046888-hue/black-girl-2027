let storageKey=preview?'bg-online-preview':demo?'bg-planner-demo':'bg-planner-v1'
const random=n=>crypto.getRandomValues(new Uint8Array(n)), encode=b=>Array.from(new Uint8Array(b)), bytes=b=>new Uint8Array(b)
let snapshot, vault=null, dataKey=null, pending=Promise.resolve(), locked=false
const aes=raw=>crypto.subtle.importKey('raw',raw,'AES-GCM',true,['encrypt','decrypt'])
async function pinKey(pin,salt){
 const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',salt:bytes(salt),iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},true,['encrypt','decrypt'])
}
async function seal(key,raw){
 const iv=random(12)
 return {iv:encode(iv),cipher:encode(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,raw))}
}
function unseal(key,data){return crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(data.iv)},key,bytes(data.cipher))}
function write(value){
 if(localStorage.getItem(storageKey)!==snapshot)throw Error('Planner changed in another tab. Reload before editing.')
 if(online)cloud.mark(value);const next=JSON.stringify(value)
 localStorage.setItem(storageKey,next);snapshot=next;if(online)cloud.schedule()
}
async function persist(json,key,meta){
 if(!key)return write(JSON.parse(json))
 const encrypted=await seal(key,new TextEncoder().encode(json))
 write({protected:true,meta,encrypted})
}
function save(){
 if(locked)return
 const json=JSON.stringify(db),key=dataKey,meta=vault
 pending=pending.then(()=>persist(json,key,meta)).catch(e=>alert('Could not save. '+e.message+' Download a backup before closing.'))
 render()
}
function brand(){return typeof db.logo==='string'&&/^data:image\/png;base64,[a-zA-Z0-9+/=]+$/.test(db.logo)?'<img class="mark" alt="Planner logo" src="'+db.logo+'">':'✦ '}
const themes=['Rose','Sage','Lavender','Midnight']
function settings(){
 content.innerHTML=`<div class="grid preferences"><article>${title('Personal details')}<form id="prefs">
 ${field('Your name','name',db.name).replace('65','24')}
 ${field('Planner name','brand',db.brand||'Black Girl').replace('65','22')}
 ${select('Currency','currency',['USD','GBP','EUR','CAD','AUD','PKR','INR','ZAR','NGN'],db.currency)}
 <small>Currency changes the label only.</small><br><button class="primary">Save details</button></form></article>
 <article>${title('Appearance')}<div class="themes">${themes.map((t,i)=>'<button aria-pressed="'+((db.theme||'Rose')===t)+'" onclick="changeTheme(\''+t+'\')"><i style="background:'+['#b36165','#617959','#9973b0','#30283b'][i]+'"></i>'+t+'</button>').join('')}</div>
 <h3>Planner logo</h3><div class="row"><span class="sampleLogo">${brand()}</span><button class="box" onclick="delete db.logo;save()">Use default</button></div>
 <p>Upload a JPG, PNG or WebP</p><input type="file" accept="image/jpeg,image/png,image/webp" onchange="uploadLogo(this)"></article>
 <article>${title('Privacy & lock')}<p>${vault?'PIN enabled. The planner locks after five minutes of inactivity.':'Set a PIN to encrypt your planner in this browser.'}</p>
 <div class="controls"><button class="primary" onclick="pinForm()">${vault?'Change PIN':'Set PIN'}</button>${vault?'<button class="box" onclick="lockNow()">Lock now</button><button class="danger" onclick="pinForm(true)">Remove PIN</button>':''}</div>
 <h3>Face unlock</h3><p>Use Face ID, fingerprint or your device PIN. Your device chooses the method. Requires a planner PIN and a compatible passkey with PRF support.</p>
 <button class="box" onclick="deviceSetup()" ${vault&&canUseDevice()?'':'disabled'}>${vault?.device?'Disable device unlock':'Enable device unlock'}</button>
 ${canUseDevice()?'':'<small>Open on an HTTPS website or localhost in a supported browser to use device unlock.</small>'}</article>
 <article>${title('Planner data')}<p>Manage your records and backups here. Downloaded backups are unencrypted. Keep them private.</p><button class="box" onclick="backup()">Download backup</button><p>Restore a backup</p><input type="file" accept=".json" onchange="restore(this)">
 ${db.sampleMonth?'<button class="danger" onclick="clearDemo()">Remove sample data</button>':'<button class="box" onclick="showSamples()">Load sample data</button>'}
 </article><article class="erasePanel"><div><h3>Reset planner</h3><p>Clear all entries, budgets, personal settings and locks.</p></div><button class="erase" onclick="resetForm()">Delete all data</button></article></div>`
 editionSettings()
 prefs.onsubmit=e=>{e.preventDefault();Object.assign(db,Object.fromEntries(new FormData(prefs)));save();go(0)}
}
function changeTheme(t){db.theme=t;save()}
async function uploadLogo(input){if(demo)return premium();
 const file=input.files[0];if(!file)return
 try{
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10000000)throw Error()
 const img=await createImageBitmap(file),c=document.createElement('canvas');c.width=c.height=144
 let scale=144/Math.max(img.width,img.height),w=img.width*scale,h=img.height*scale
 c.getContext('2d').drawImage(img,(144-w)/2,(144-h)/2,w,h);img.close()
 if(!locked){db.logo=c.toDataURL();save()}
 }catch{alert('Choose a JPG, PNG or WebP smaller than 10 MB.')}
}
function resetForm(){
 modalForm('Delete all data?', '<p>This permanently deletes your transactions, budgets, bills, savings, debts, goals, notes, profile, logo, theme and locks from this browser. Changes also sync to your online account if connected. Downloaded backups remain on your device.</p><div class="row"><button type="button" class="box" onclick="modal.close()">Cancel</button><button class="erase" type="submit">Yes, delete everything</button></div>',async ()=>{
 const button=editor.querySelector('.erase')
 button.disabled=true
 await pending
 try{write({name:'Friend',currency:'USD',rows:[],limits:{}});location.reload()}catch(e){button.disabled=false;alert(e.message)}
 })
}
const pinInput=(key,label)=>'<label>'+label+'<input name="'+key+'" type="password" inputmode="numeric" pattern="[0-9]{6,12}" minlength="6" maxlength="12" autocomplete="off" required></label>'
async function verify(pin){
 const record=JSON.parse(snapshot),key=await pinKey(pin,record.meta.salt)
 await unseal(key,record.encrypted)
 return key
}
function pinForm(remove=false){if(demo)return premium();
 if(!crypto.subtle)return alert('Use HTTPS, localhost or the downloaded HTML file for encryption.')
 modalForm(remove?'Remove PIN':'Planner PIN',(vault?pinInput('old','Current PIN'):'')+(remove?'<p>Remove encryption and device unlock?</p>':'<p>Use 6–12 digits. A longer PIN is stronger. There is no PIN recovery. Changing it also clears device unlock.</p>'+pinInput('pin','New PIN')+pinInput('repeat','Repeat PIN'))+submit,async v=>{
 if(v.pin!==v.repeat)return alert('PINs do not match.')
 await pending
 if(vault)try{await verify(v.old)}catch{return alert('Incorrect current PIN.')}
 const meta=remove?null:{salt:encode(random(16))},key=remove?null:await pinKey(v.pin,meta.salt)
 try{await persist(JSON.stringify(db),key,meta);vault=meta;dataKey=key;editor.reset();modal.close();render();restartTimer()}catch(e){alert(e.message)}
 })
}
function canUseDevice(){return location.protocol!=='file:'&&isSecureContext&&!!window.PublicKeyCredential}
async function deviceKey(device){
 const auth=await navigator.credentials.get({publicKey:{challenge:random(32),allowCredentials:[{type:'public-key',id:bytes(device.id)}],userVerification:'required',extensions:{prf:{eval:{first:bytes(device.salt)}}}}})
 const raw=auth.getClientExtensionResults().prf?.results?.first
 if(!raw)throw Error()
 return aes(raw)
}
async function deviceSetup(){
 if(vault.device){vault={salt:vault.salt};save();return}
 try{
 const cred=await navigator.credentials.create({publicKey:{challenge:random(32),rp:{name:'Digital Planner'},user:{id:random(24),name:'Planner '+new Date().toLocaleDateString(),displayName:'My planner'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',residentKey:'required',userVerification:'required'},extensions:{prf:{}}}})
 if(!cred.getClientExtensionResults().prf?.enabled)throw Error()
 const device={id:encode(cred.rawId),salt:encode(random(32))}
 const key=await deviceKey(device)
 device.wrap=await seal(key,await crypto.subtle.exportKey('raw',dataKey))
 vault={...vault,device};save()
 }catch{alert('Device unlock was cancelled or PRF is unavailable. Your planner PIN still works.')}
}
let timer
function restartTimer(){clearTimeout(timer);if(vault&&!locked)timer=setTimeout(lockNow,300000)}
for(const event of ['pointerdown','keydown','scroll','input'])document.addEventListener(event,restartTimer,true)
async function lockNow(){
 if(!vault||locked)return
 locked=true;modal.close();editor.innerHTML=side.innerHTML=topbar.innerHTML=content.innerHTML=''
 await pending;location.reload()
}
window.addEventListener('pageshow',e=>{if(e.persisted&&vault)lockNow()})
window.addEventListener('storage',e=>{if(e.key===storageKey||e.key===null)location.reload()})
function lockScreen(record){
 locked=true;vault=record.meta
 content.innerHTML='<article class="unlock"><h2>✦ Planner locked</h2><form id="unlockForm">'+pinInput('pin','Enter your PIN')+'<button class="primary">Unlock</button></form>'+(vault.device&&canUseDevice()?'<button class="box" id="face">Use face or device unlock</button>':'')+'<p id="message" role="alert"></p><button class="danger" onclick="resetForm()">Forgot PIN? Reset planner</button></article>'
 async function unlock(key){
 db=JSON.parse(new TextDecoder().decode(await unseal(key,record.encrypted)))
 dataKey=key;locked=false;render();restartTimer();if(online)cloud.schedule()
 }
 unlockForm.onsubmit=async e=>{
 e.preventDefault();const value=e.target.elements.pin.value;e.target.reset()
 try{await unlock(await pinKey(value,vault.salt))}catch{message.textContent='Unable to unlock. Check your PIN.'}
 }
 if(document.getElementById('face'))face.onclick=async()=>{
 try{await unlock(await aes(await unseal(await deviceKey(vault.device),vault.device.wrap)))}catch{message.textContent='Device unlock failed. Enter your PIN.'}
 }
}
function startPlanner(){try{
 snapshot=localStorage.getItem(storageKey)
 const record=JSON.parse(snapshot)
 if(record?.protected)lockScreen(record)
 else if(record){delete record._sync;db=record;render()}else save()
}catch(e){content.textContent='Cannot open local storage. Please enable storage in this browser. '+e.message}


}
if(online)cloud.boot();else startPlanner()




