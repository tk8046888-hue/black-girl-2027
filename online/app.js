const paths=[
'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
'M3 7h18l-5-5M21 17H3l5 5',
'M21 10A9 9 0 1 1 10 3v11z M14 2v8l8-3Q20 3 14 2',
'M5 2h14v20l-4-2-3 2-3-2-4 2z M9 7h6M9 11h6M9 15h4',
'M3 10q3-6 11-4l5-2-1 4 2 3h2v5h-3l-2 4h-3v-2H9v2H6l-1-4Q1 14 3 10H1 M14 11h1M8 9h3',
'M2 5h20v14H2zM2 10h20M6 15h3',
'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l9-9m-4 0v4h4',
'M12 21C-9 7 6-2 12 7c6-9 21 0 0 14Z',
'M5 3h15v18H5zM3 7h4M3 12h4M3 17h4M10 8h6',
'M9 3h6l1 3 4 1 2 5-3 3v4l-5 3-3-2-4 1-4-4 1-4-2-3 3-5 4 1zM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4',
'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4zM10 20q2 3 4 0',
'M5 12h14M12 5v14','M18 6 6 18M6 6v12h12','M6 18 18 6H6M18 6v12',
'M21 8H4q-3-1 0-4h14v4M3 6v14h18V8M21 12h-6v4h6',
'M3 6h18M3 12h18M3 18h18','M6 9l6 6 6-6','M3 12h18m-6-6 6 6-6 6','M5 5l14 14M5 19 19 5',
'M12 21V10Q10 4 4 4q0 7 8 8M12 16Q13 6 22 7q-1 9-10 9']
const icon=i=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[i]+'"/></svg>'
const pages=['Dashboard','Transactions','Budget','Bills','Savings','Debt','Life goals','Self-care','Notes','Settings'],cats=['Housing','Food','Transport','Shopping','Self-care','Other'],colors=['#753f40','#c88379','#dfa85d','#a39676','#e5bcb7','#ac9586']
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const pad=n=>String(n).padStart(2,'0'),date=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),now=new Date(),today=date(now)
let month=today.slice(0,7),page=0,range=6
function shift(i){let d=new Date(month+'-01T12:00');d.setMonth(d.getMonth()+i);return date(d).slice(0,7)}
const fmt=(d,opt)=>new Date(d+'T12:00').toLocaleDateString('en-US',opt)
function sample(){
 let rows=[]
 function add(kind,name,amount,day,cat='Other',offset=0,target=0){rows.push({kind,name,amount,date:shift(offset)+'-'+pad(day),cat,target,demo:true})}
 ;[4100,5200,4500,5800,4900].forEach((a,i)=>{add('Income','Salary',a,1,'Other',i-5);add('Expense','Living costs',[2400,3100,2100,3600,2800][i],2,'Other',i-5)})
 add('Income','Salary',5200,1);add('Income','Freelance',1050,2)
 ;[1350,625,420,350,180.5,125].forEach((a,i)=>add('Expense',['Rent','Groceries','Train pass','Target','Hair salon','Internet'][i],a,Math.min(i+1,now.getDate()),cats[i]))
 add('Bill','Electricity',125,Math.min(28,now.getDate()+1),'Housing');add('Bill','Phone plan',65,28);add('Bill','Car insurance',200,28,'Transport')
 add('Savings','Emergency fund',3200,1,'Other',-1,5000);add('Savings','Vacation',600,1,'Other',0,2000);add('Debt','Student loan',4200,1,'Other',-1,7000)
 return {name:'Maya',currency:'USD',rows,limits:{},sampleMonth:month}
}
let db={name:'Friend',currency:'USD',rows:[],limits:{}}
const money=a=>a.toLocaleString('en-US',{style:'currency',currency:db.currency,minimumFractionDigits:2,maximumFractionDigits:2})
const sum=rows=>rows.reduce((a,r)=>a+Math.round(r.amount*100),0)/100
const get=(kind,m=month)=>db.rows.filter(r=>r.kind===kind&&(!m||r.date.startsWith(m)))
const total=(k,m)=>sum(get(k,m))
function toggle(){document.body.classList.toggle('open')}
function go(i){page=i;document.body.classList.remove('open');modal.close();render();scrollTo(0,0)}
function modalForm(title,html,handler){
 editor.innerHTML='<div class="title"><h3>'+title+'</h3><button type="button" aria-label="Close" onclick="modal.close()">'+icon(19)+'</button></div>'+html
 editor.onsubmit=e=>{e.preventDefault();return handler(Object.fromEntries(new FormData(editor)))}
 modal.showModal()
}
const field=(label,key,val='',type='text')=>'<label>'+label+'<input required name="'+key+'" type="'+type+'" value="'+esc(val)+'" '+(type==='number'?'min="0.01" max="9999999999" step=".01"':type==='text'?'maxlength="65" pattern=".*\\S.*"':'')+'></label>'
const select=(label,key,opts,v)=>'<label>'+label+'<select name="'+key+'">'+opts.map(x=>'<option '+(x===v?'selected':'')+'>'+x+'</option>').join('')+'</select></label>'
const submit='<button class="primary">Save</button>'
function chooseMonth(){modalForm('Choose month',field('Month','m',month,'month')+submit+'<div class="row"><button type="button" onclick="changeMonth(shift(-1))">← Previous</button><button type="button" onclick="changeMonth(today.slice(0,7))">Today</button><button type="button" onclick="changeMonth(shift(1))">Next →</button></div>',v=>changeMonth(v.m))}
function changeMonth(m){if(/^\d{4}-(0[1-9]|1[012])$/.test(m)){month=m;go(page)}}
function edit(kind='Expense',i=-1){
 if(demo&&!db.rows[i]?.demo&&i<0&&db.rows.filter(r=>!r.demo).length>=10)return premium()
 let r=db.rows[i]||{},tx=['Expense','Income'].includes(kind),note=pages.slice(6,9).includes(kind),goal=['Debt','Savings'].includes(kind)
 modalForm((i<0?'Add ':'Edit ')+(tx?'transaction':kind.toLowerCase()),(tx?select('Type','kind',['Expense','Income'],kind):'')+field(note?'Title':'Name','name',r.name)+
 (note?'<label>Reflection or next step<textarea name="text">'+esc(r.text)+'</textarea></label>':field(goal?(kind==='Debt'?'Outstanding balance':'Amount saved'):'Amount ('+db.currency+')','amount',r.amount,'number').replace('min="0.01"',goal?'min="0"':'min="0.01"')+(goal?field(kind==='Debt'?'Original debt':'Target','target',r.target,'number'):select('Category','cat',cats,r.cat)))+
 field(kind==='Bill'?'Due date':goal?'Start date':'Date','date',r.date||(today.startsWith(month)?today:month+'-01'),'date')+
 (kind==='Bill'?'<p>Marking paid turns this bill into an expense on its due date.</p>':'')+submit+
 (i>=0?'<div class="row"><button type="button" class="danger" onclick="removeRow('+i+')">Delete</button>'+(kind==='Bill'?'<button type="button" onclick="pay('+i+')">Mark paid</button>':kind==='Life goals'?'<button type="button" onclick="complete('+i+')">'+(r.done?'Reopen':'Complete')+'</button>':'')+'</div>':''),v=>{
 if(demo&&(i<0||r.demo)&&db.rows.filter(x=>!x.demo).length>=10)return premium();let item={...r,kind,...v,amount:Number(v.amount||0),target:Number(v.target||0),demo:false}
 if(i<0)db.rows.push(item);else db.rows[i]=item
 if(!goal)month=item.date.slice(0,7)
 modal.close();save()
 })
}
function removeRow(i){if(confirm('Delete this entry?')){db.rows.splice(i,1);modal.close();save()}}
function pay(i){db.rows[i].kind='Expense';modal.close();save()}
function complete(i){db.rows[i].done=!db.rows[i].done;modal.close();save()}
function budget(){modalForm('Monthly budget',field('Spending limit','limit',limit(),'number')+submit,v=>{db.limits[month]=+v.limit;modal.close();save()})}
function limit(){return db.limits[month]??(db.sampleMonth===month?4500:0)}
function list(rows,n=Infinity){return rows.slice(0,n).map(r=>{
 let inc=r.kind==='Income',note=pages.slice(6,9).includes(r.kind),bill=r.kind==='Bill',goal=r.target
 return '<button class="entry row" onclick="edit(\''+r.kind+'\','+db.rows.indexOf(r)+')"><span class="badge">'+icon(inc?13:r.kind==='Expense'?14:bill?3:note?8:r.kind==='Debt'?5:4)+'</span><span>'+esc(r.name)+'<small>'+(bill?(r.date<today?'Overdue · ':'Due '):inc?'Income · ':r.kind==='Expense'?r.cat+' · ':'')+fmt(r.date,{month:'short',day:'numeric',year:'numeric'})+(note?' · '+esc(r.text):'')+'</small>'+(goal?progress(r.kind==='Debt'?goal-r.amount:r.amount,goal):'')+'</span><b>'+(note?r.done?'✓':'›':(inc?'+':r.kind==='Expense'?'−':'')+money(r.amount))+'</b></button>'
 }).join('')||'<p>No entries yet.</p>'}
const progress=(v,t)=>'<progress max="'+t+'" value="'+Math.max(0,v)+'"></progress><small>'+money(v)+' of '+money(t)+'</small>'
const title=(name,id)=>'<div class="title"><h3>'+name+'</h3>'+(id?'<button onclick="go('+id+')">View all '+icon(18)+'</button>':'')+'</div>'
const key=(c,s)=>'<span><i class="key" style="background:'+c+'"></i>'+s+'</span>'
function bars(){
 let data=Array.from({length:range},(_,i)=>{let m=shift(i-range+1);return [m,total('Income',m),total('Expense',m)]})
 let step=Math.ceil(Math.max(1,...data.flatMap(a=>a.slice(1)))/4000)*1000
 return '<article><div class="title"><h3>Income vs Expenses</h3><select aria-label="Chart period" class="compact" onchange="range=+this.value;render()">'+[3,6,12].map(n=>'<option value="'+n+'" '+(range===n?'selected':'')+'>Last '+n+' months</option>').join('')+'</select></div><div class="legend">'+key(colors[0],'Income')+key('#e2a193','Expenses')+'</div><div class="chart">'+[0,1,2,3,4].map(n=>'<div class="tick" style="bottom:'+25*n+'%"><span>'+(db.currency==='USD'?'$':'')+(n?n*step/1000+'k':0)+'</span></div>').join('')+'<div class="bars">'+data.map(([m,a,b])=>'<button class="pair" onclick="changeMonth(\''+m+'\')" title="'+m+' · Income '+money(a)+' · Expenses '+money(b)+'"><i style="background:'+colors[0]+';height:'+25*a/step+'%"></i><i style="background:#e2a193;height:'+25*b/step+'%"></i><small>'+fmt(m+'-01',{month:range===12?'narrow':'short'})+'</small></button>').join('')+'</div></div></article>'
}
function pie(){
 let e=total('Expense'),s=0,segments=[],keys=''
 cats.forEach((c,i)=>{let v=sum(get('Expense').filter(r=>r.cat===c));if(!v)return
 let p=v/e*100;segments.push(colors[i]+' '+s+'% '+(s+p)+'%');s+=p
 keys+='<div class="row" title="'+money(v)+'">'+key(colors[i],c)+'<b>'+Math.round(p)+'%</b></div>'})
 return '<article>'+title('Spending by Category')+'<div class="pie"><div class="ring" style="background:'+(e?'conic-gradient('+segments.join(',')+')':'#ece9e1')+'"><div><small>Total spent</small>'+money(e)+'</div></div><div class="keys">'+(keys||'No spending yet')+'</div></div></article>'
}
function render(){
 document.body.dataset.theme=db.theme||'Rose';document.title=(db.brand||'Black Girl')+' Digital Planner'
 let income=total('Income'),expense=total('Expense'),balance=income-expense,bills=get('Bill').sort((a,b)=>a.date.localeCompare(b.date)),safe=Math.max(0,balance-sum(bills)-total('Savings')),tx=[...get('Income'),...get('Expense')].reverse().sort((a,b)=>b.date.localeCompare(a.date)),savings=get('Savings',null),debt=get('Debt',null)
 side.innerHTML='<button class="logo" onclick="go(0)">'+brand()+'<span>'+esc(db.brand||'Black Girl')+'<small>Digital planner</small></span></button><nav>'+pages.slice(0,9).map((p,i)=>'<button class="'+(page===i?'active':'')+'" onclick="go('+i+')">'+(i?p:'Overview')+'</button>').join('')+'</nav><button class="user" title="Settings" aria-label="Settings" onclick="go(9)"><span class="avatar"></span>'+icon(9)+'</button>'
 side.querySelector('nav .active')?.scrollIntoView({block:'nearest',inline:'nearest'})
 topbar.innerHTML='<button id="menu" aria-label="Menu" onclick="toggle()">'+icon(16)+'</button><h1>'+(page?pages[page]:'Monthly overview')+'</h1><div class="actions"><button class="box" onclick="chooseMonth()">'+icon(10)+fmt(month+'-01',{month:'long',year:'numeric'})+icon(17)+'</button><button aria-label="Bill reminders" class="bell box '+(bills.length?'dot':'')+'" onclick="go(3)">'+icon(11)+'</button><button class="primary" onclick="edit()">'+icon(12)+'Add transaction</button></div>'
 let budgetBox='<article>'+title('Monthly Budget')+(limit()?progress(expense,limit()):'<p>Set a spending limit for this month.</p>')+'<br><button class="box" onclick="budget()">Set budget</button></article>'
 if(!page){
 content.innerHTML='<div class="spread"><div class="hero"><b>✦ &nbsp; MY MONEY JOURNAL</b><h2>Hello, <em>'+esc(db.name)+'</em> ♡</h2><p>What’s on your mind this month?</p><button class="reflect" onclick="edit(\'Notes\')">'+icon(8)+' New journal entry</button></div><article class="safe"><div class="row">Safe to spend <button aria-label="How safe to spend works" onclick="explain()">ⓘ</button></div><div class="number">'+money(safe)+'</div><button class="budgetLink" onclick="budget()"><span class="row">Monthly budget '+(limit()?'<strong>'+Math.round(expense/limit()*100)+'% used</strong>':'Set limit +')+'</span><span class="track"><i style="width:'+Math.min(100,expense/(limit()||Infinity)*100)+'%"></i></span>'+(limit()?money(expense)+' of '+money(limit()):'Choose a monthly spending limit')+'</button></article></div><div class="stats">'+['Total income','Total expenses','Remaining balance'].map((s,i)=>'<article><span class="badge">'+icon([13,14,15][i])+'</span><div>'+s+'<div class="number">'+money([income,expense,balance][i])+'</div></div></article>').join('')+'</div><div class="grid">'+bars()+pie()+'<article>'+title('Recent Transactions',1)+list(tx,5)+'</article><article>'+title('Upcoming Bills',3)+list(bills,5)+'</article>'+budgetBox+'<article>'+title('Total Savings',4)+(savings.length?progress(sum(savings),savings.reduce((a,r)=>a+r.target,0)):money(0))+'</article><article>'+title('Total Debt',5)+money(sum(debt))+'</article></div>'
 }else if(page===2)content.innerHTML='<div class="grid">'+budgetBox+pie()+'</div>'
 else if(page===9)settings()
 else{
 let k=page===1?'Expense':page===3?'Bill':pages[page],rows=page===1?tx:page===3?bills:page===4?savings:page===5?debt:get(k)
 content.innerHTML='<article><div class="title"><h3>'+(page===4||page===5?'All balances · '+money(sum(rows)):'This month')+'</h3><button class="box" onclick="edit(\''+k+'\')">'+icon(12)+'Add '+(page===1?'transaction':page===3?'bill':page===4?'savings goal':page===5?'debt':'entry')+'</button></div>'+list(rows)+'</article>'
 }
}
function explain(){modalForm('Safe to spend','<p>Monthly income minus expenses, unpaid bills and the balances of savings goals started this month. The minimum is zero. Record debt payments as expenses. Earlier savings goals and your budget limit do not change this estimate.</p>')}
function clearDemo(){if(confirm('Remove sample entries? Your new and edited entries will stay.')){db.rows=db.rows.filter(r=>!r.demo);delete db.sampleMonth;save()}}
function backup(){if(demo)return premium();let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='Planner-'+today+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
async function restore(input){if(demo)return premium();
 try{let x=JSON.parse(await input.files[0].text())
 if(typeof x.name!=='string'||!(/^[A-Z]{3}$/).test(x.currency)||!x.limits||!Object.values(x.limits).every(Number.isFinite)||!x.rows.every(r=>['Income','Expense','Bill',...pages.slice(4,9)].includes(r.kind)&&Number.isFinite(r.amount)&&Number.isFinite(r.target)&&(!r.cat||cats.includes(r.cat))&&/^\d{4}-\d\d-\d\d$/.test(r.date)))throw Error()
 if(confirm('Replace your current planner with this backup?')){delete x.protected;delete x._sync;db=x;save();go(0)}
 }catch{alert('Choose a valid planner backup.')}}

if(location.protocol!=='file:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')







