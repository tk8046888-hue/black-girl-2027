const mode=window.edition?.mode||'buyer',preview=mode==='preview'||(mode==='online'&&!window.edition.url&&location.protocol==='file:'),online=mode==='online'&&!preview,demo=mode==='demo'
let promptEvent
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e})
window.addEventListener('appinstalled',()=>{promptEvent=null})
function installApp(){
 if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)return alert('Already running as an installed app.')
 if(promptEvent){promptEvent.prompt();promptEvent=null;return}
 alert(location.protocol==='file:'?'Open the hosted HTTPS app to install.':'On iPhone or iPad, use Safari → Share → Add to Home Screen. On Mac, use Safari → File → Add to Dock. In Chrome or Edge, open the browser menu and choose Install app or Add to Home screen if available.')
}
function premium(){alert('Available in Buyer and Online editions.')}
function editionSettings(){
 const editionName=preview?'Online preview':demo?'Free Demo · 10 custom entries':online?'Online edition':'Buyer edition'
 content.querySelector('.preferences').insertAdjacentHTML('beforeend','<article><h3>Planner app</h3><br><button class="box" onclick="installApp()">Install app</button><details style="margin-top:18px"><summary style="cursor:pointer">Edition &amp; account</summary><p>'+editionName+'</p><div id="account"></div></details></article>')
 if(preview)document.getElementById('account').textContent='Local preview only. Cloud sync and sign-in require a configured online deployment.'
 if(online)cloud.controls()
 if(!online&&!preview)document.getElementById('account').textContent=demo?'Local storage. Backups, logo uploads and PIN locks require the full edition.':'Records stay in this browser.'
 {
 for(const el of content.querySelectorAll('input[type=file]')){
  const trigger=document.createElement('button')
 trigger.className='box'
 trigger.type='button'
 trigger.textContent=el.accept==='.json'?'Choose backup':'Choose logo'
 trigger.onclick=demo?premium:()=>el.click()
 el.hidden=true
 el.disabled=demo
 el.before(trigger)
 }
 }
}


function showSamples(){
 if(db.sampleMonth)return
 db.rows.push(...sample().rows)
 db.sampleMonth=month
 save()
 go(0)
}


