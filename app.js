const $=id=>document.getElementById(id),classes=['1A','2A','3A','4A','5A','6A','6B','7A','8A'],subjects=['Lietuvių kalba','Matematika','Istorija','Anglų kalba','Biologija','Dailė'],times=['08:00','08:55','09:50','10:55','12:00','12:55'],statusNames=['Sklandu','Reikia įsikišti','Darbas sutriko','Nepažymėta'],tones=['g','y','r',''],tags=['Tarpusavio pagalba','Bendradarbiavimas','Įtrauktis'],cats=['Kalbėjimas per kitų pasisakymus','Priemonių paėmimas be leidimo','Stumdymasis'],owners=['Socialinis pedagogas','Klasės vadovas'],dates=Array.from({length:30},(_,i)=>new Date(Date.UTC(2026,10,27-i)).toISOString().slice(5,10).replace('-','.')).filter((_,i)=>i%7<5),key='pulsas-v1'
const upper=['5A','6B','6A','7A','8A'],profiles=['Matematikos mokytojas','Lietuvių kalbos mokytojas',...classes.slice(0,4).map(x=>x+' · pradinių klasių mokytojas'),'Muzikos mokytojas']
let profile=0,report='6A'
function subject(k,h){
if(!upper.includes(k)&&h===4-classes.indexOf(k))return 'Muzika'
if(!upper.includes(k))return ['Lietuvių kalba','Matematika','Gamtos mokslai','Dailė','Fizinis ugdymas'][h]
let s=subjects[(h-upper.indexOf(k)+7)%6]
return s==='Biologija'&&+k[0]<7?'Gamtos mokslai':s
}
function schedule(){return data.lessons.filter(l=>!l.d&&(profile<2?upper.includes(l.c)&&subject(l.c,l.i)===subjects[1-profile]:profile===6?subject(l.c,l.i)==='Muzika':l.c===classes[profile-2]&&subject(l.c,l.i)!=='Muzika')).sort((x,y)=>x.i-y.i)}
function pick(j){let l=schedule()[j];c=l.c;i=l.i;render()}
function changeTeacher(n){profile=n;pick(Math.max(0,schedule().findIndex(l=>l.v===3)))}
function seed(){
let lessons=[],events=[]
classes.forEach((c,j)=>dates.forEach((_,d)=>subjects.forEach((s,i)=>{
if(j<4&&i===5)return;let n=(d*13+i*7+j*11+d*i)%23
lessons.push({c,d,i,v:d?(n<14?0:n<19?1:n<21?2:3):[[0,1,3,3,3,3],[0,0,2,3,3,3],[1,3,3,3,3,3]][j===5?0:j===6?1:j===7?2:0][i],tags:n%5===0&&(d||!i)&&n<14?[0]:[]})
})))
function add(c,m,k,ds){ds.forEach((d,i)=>events.push({c,m,k,d,i}))}
add('6A',1,0,[4,2]);add('6A',4,1,[7,5,1]);add('6B',3,1,[6,3,1]);add('7A',2,0,[5,3,1])
return {lessons,events,rule:[3,10,2],cases:{}}
}
let data=seed(),c='6A',i=2,page=0,period=1,closed=false,timer
const btn=(name,action,cl='')=>`<button type=button class="${cl}" onclick="${action}">${name}</button>`,opts=(a,n)=>a.map((x,j)=>`<option value="${j}" ${j==n?'selected':''}>${x}</option>`).join(''),current=()=>data.lessons.find(l=>l.c===c&&!l.d&&l.i===i),today=()=>data.lessons.filter(l=>l.c===c&&!l.d),cid=e=>[e.c,e.m,e.k].join('_')
function signals(){
let [min,w,days]=data.rule,g={}
for(let e of data.events)if(e.d<w)(g[cid(e)]??=[]).push(e)
return Object.entries(g).flatMap(([id,a])=>{
let count=new Set(a.map(e=>e.d)).size,s=data.cases[id]??{state:0,owner:0}
return a.length>=min&&count>=days?[{id,a,count,...s}]:[]})
}
function save(msg){render();$('toast').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',2600)}
function resetDemo(){if(confirm('Atkurti pradinius demonstracinius įrašus? Jūsų pakeitimai bus pašalinti.')){data=seed();page=0;profile=0;report='6A';c='6A';i=2;closed=false;save('Pavyzdys atkurtas')}}
let sub=0
function home(){return profile>=2&&profile<=5?classes[profile-2]:profile===1?'6B':profile===6?'1A':'6A'}
function mentor(){
let k=home(),a=signals().filter(x=>x.a[0].c===k),n=a.filter(x=>x.state!==2).length
let top=`<div class="head"><h1>${k} klasė · Auklėtojo apžvalga</h1><small>2026 m. lapkričio 27 d. · Tik priskirta klasė · Tik peržiūra</small></div><nav>${['Dinamika','Įrašai','Signalai · '+n].map((x,z)=>btn(x,'sub='+z+';render()',sub===z?'on':'')).join('')}</nav>`
if(!sub)return top+analytics()
if(sub===2)return top+'<p>Rodomi visi klasės signalai. Skaičius kortelėje žymi aktyvias užduotis. Sprendimus fiksuoja atsakingas specialistas.</p>'+(a.map(x=>`<section><div class=row><b>M0${x.a[0].m} · ${cats[x.a[0].k]}</b><span class="pill right">${['Naujas','Peržiūrimas','Uždarytas'][x.state]}</span></div><p>${owners[x.owner]} · Įvykių skaičius – ${x.a.length} per ${data.rule[1]} ugdymo d. · Skirtingų dienų – ${x.count}</p><details><summary>Susiję įrašai</summary>${x.a.map(e=>'<p>'+dates[e.d]+' · '+times[e.i]+' · '+subject(k,e.i)+'</p>').join('')}</details></section>`).join('')||'<section>Šioje klasėje signalų nėra.</section>')
let list=data.lessons.filter(l=>l.c===k&&l.d<[1,5,20][period])
return top+`<nav>${['Diena','Savaitė','Mėnuo'].map((x,j)=>btn(x,'period='+j+';render()',period===j?'on':'')).join('')}</nav><section><h2>Visų mokytojų įrašai</h2>`+list.map(l=>{
let events=data.events.filter(e=>e.c===k&&e.i===l.i&&e.d===l.d)
if(l.v===3&&!events.length&&!l.tags.length)return ''
let s=subject(k,l.i),author=upper.includes(k)?'Dalyko mokytojas':s==='Muzika'?'Muzikos mokytojas':'Pradinių klasių mokytojas'
return `<div class=line><div class=row><b>${s}</b><span class="right pill ${tones[l.v]}">${statusNames[l.v]}</span></div><small>${dates[l.d]} · ${times[l.i]} · ${author}</small>${l.tags.map(t=>'<p>✓ '+tags[t]+'</p>').join('')}${events.map(e=>'<p>M0'+e.m+' · '+cats[e.k]+'</p>').join('')}</div>`
}).join('')+'</section>'
}
function render(){
$('toast').textContent=''
let n=signals().filter(x=>x.state!==2).length
$('roles').innerHTML=btn('Mokytojas','page=0;render()',page?'':'on')+btn('Klasės auklėtojas','page=4;sub=0;period=1;render()',page===4?'on':'')+btn(page>0&&page<4?'Vadovybė · '+n:'Vadovybė','if(!page)report=c;closed=false;page=1;render()',page>0&&page<4?'on':'')
if(page===4){$('app').innerHTML=mentor();return}
$('app').innerHTML=(page?`<nav>${['Signalai','Analitika','Taisyklės'].map((x,j)=>btn(x,'page='+(j+1)+';render()',page===j+1?'on':'')).join('')}</nav>`:'')+`<div class="row head"><div><h1>${['Mano pamokos','Peržiūros užduotys','Klasės klimatas','Pasikartojimo taisyklė'][page]}</h1><small>Penktadienis, 2026 m. lapkričio 27 d. · Progimnazija · 1–8 klasės</small></div>${!page?`<select style="max-width:100%" class=right aria-label="Mokytojo profilis" onchange="changeTeacher(+this.value)">${opts(profiles,profile)}</select>`:page===2?`<select class=right aria-label="Klasė" onchange="report=classes[this.value];render()">${opts(classes.map(x=>x+' klasė'),classes.indexOf(report))}</select>`:''}${!page?btn('＋ Registruoti įvykį','incident()','primary'):''}</div>`+[teacher,queue,analytics,rules][page]()
let el=document.querySelector('.active');if(el)el.parentElement.scrollLeft=el.offsetLeft-el.parentElement.offsetLeft
}
function teacher(){
let l=current(),n=schedule().filter(x=>x.v<3).length
return `<div class=grid><section><div class=row><b>Dienos tvarkaraštis</b><small class=right>Pažymėta ${n} iš ${schedule().length}</small></div><div class=track><div style="width:${100*n/schedule().length}%"></div></div><div class=list>${schedule().map((x,j)=>btn(`<span class=num>${x.i+1}</span><span>${x.c} · ${subject(x.c,x.i)}<small>${times[x.i]}</small></span><span class="right pill ${tones[x.v]}">${statusNames[x.v]}</span>`,'pick('+j+')','lesson '+(x.i===i&&x.c===c?'active':''))).join('')}</div></section>
<section><small>${c} klasė · ${i+1} pamoka · ${times[i]}</small><h1>${subject(c,i)}</h1><p>Kaip klasei sekėsi dirbti?</p>
${tones.slice(0,3).map((t,j)=>`<button class="choice ${t}" aria-pressed="${l.v===j}" onclick="current().v=${j};save('Pamokos įvertinimas išsaugotas')"><svg viewBox="0 0 32 32" fill=none stroke=currentColor stroke-width=2><circle cx=16 cy=16 r=14 /><path d="${['M9 16l5 5 9-10','M9 16h14','M16 8v10m0 3v3'][j]}"/></svg><span>${statusNames[j]}<small>${['Klasė bendradarbiavo, darbas vyko pagal planą.','Po priminimo klasė grįžo prie užduoties.','Teko stabdyti ar keisti suplanuotą veiklą.'][j]}</small></span>${l.v===j?'<b class=right>✓</b>':''}</button>`).join('')}
<div class=line><h2>Teigiami pastebėjimai</h2><div class=row>${tags.map((x,j)=>btn((l.tags.includes(j)?'✓ ':'＋ ')+x,'toggle('+j+')','tag '+(l.tags.includes(j)?'on':''))).join('')}</div></div>
<div class=line><small>Šios pamokos įvykiai · ${data.events.filter(e=>e.c===c&&!e.d&&e.i===i).length}</small>${data.events.filter(e=>e.c===c&&!e.d&&e.i===i).map(e=>'<p>M0'+e.m+' · '+cats[e.k]+'</p>').join('')}</div>
${c==='6A'&&data.events.filter(e=>cid(e)==='6A_1_0').length===2?'<div class=info>DEMO · M01 pasikartojimo bandymas. Pasirinkite „Registruoti įvykį“ ir išsaugokite trečią su siūlomais duomenimis.</div>':''}</section></div>`
}
function toggle(j){let l=current();l.tags=l.tags.includes(j)?l.tags.filter(x=>x!==j):[...l.tags,j];save('Pastebėjimai atnaujinti')}
function dialog(title,body,fn,submit='Išsaugoti'){
let m=$('modal');m.innerHTML=`<form><h2>${title}</h2>${body}<div class="line row">${btn('Atšaukti',"$('modal').close()")}<button class="primary right">${submit}</button></div></form>`;m.querySelector('form').onsubmit=e=>{e.preventDefault();if(fn()!==false)m.close()};m.showModal()
}
function incident(){
dialog('Registruoti įvykį',`<p>${c} · ${subject(c,i)} · ${times[i]}</p><label>Mokinys (išgalvotas kodas)<select id=student>${opts(['M01','M02','M03','M04','M05'],0)}</select></label><label>Stebėtas veiksmas<select id=cat>${opts(cats,0)}</select></label><small>Vienas tos pačios kategorijos įrašas mokiniui per pamoką. Pamokos įvertinimas nesikeis.</small><div id=warn role=alert></div>`,()=>{
let e={c,i,d:0,m:+$('student').value+1,k:+$('cat').value},id=cid(e)
if(data.events.some(x=>!x.d&&x.i===i&&cid(x)===id)){$('warn').textContent='Šis įvykis jau užregistruotas.';return false}
data.events.push(e);if(data.cases[id]?.state===2)data.cases[id].state=0
save('Įvykis išsaugotas')})
}
function queue(){
let a=signals().filter(x=>(x.state===2)===closed).reverse().sort((a,b)=>a.a.at(-1).d-b.a.at(-1).d)
return `<h2>${btn('Aktyvūs','closed=false;render()',closed?'':'on')} ${btn('Uždaryti','closed=true;render()',closed?'on':'')}</h2>`+(a.map(x=>{let e=x.a[0];return `<section><div class=row><b>${e.c} · M0${e.m}</b><span class="pill ${['y','','g'][x.state]}">${['Naujas','Peržiūrimas','Uždarytas'][x.state]}</span><small class=right>${owners[x.owner]}</small></div><h2>${cats[e.k]}</h2><div class=row><span>Įvykių skaičius – ${x.a.length} per ${data.rule[1]} ugdymo d. · Skirtingų dienų – ${x.count}</span>${btn('Peržiūrėti',"review('"+x.id+"')",'right primary')}</div></section>`}).join('')||'<section>Šiame sąraše signalų nėra.</section>')+'<small>Sprendimą po peržiūros priima atsakingas specialistas. Automatinės sankcijos netaikomos.</small>'
}
function review(id){
let x=signals().find(x=>x.id===id)
dialog('Specialisto peržiūra · '+id.split('_')[0]+' M0'+x.a[0].m,`<b>${cats[x.a[0].k]}</b><p>${x.a.map(e=>dates[e.d]+' · '+times[e.i]+' · '+subject(e.c,e.i)).join('<br>')}</p><label>Atsakingas specialistas<select id=owner>${opts(owners,x.owner)}</select></label><label>Peržiūros rezultatas<select id=state>${opts(['Naujas','Pradėta peržiūra','Aplinkybės patikrintos – uždaryti'],x.state)}</select></label>`,()=>{data.cases[id]={state:+$('state').value,owner:+$('owner').value};save('Užduotis atnaujinta')})
}
function rules(){return `<section><h2>Vienas mokinys ir ta pati įvykio kategorija</h2><form onsubmit="event.preventDefault();applyRule()">${['Mažiausias atskirų įvykių skaičius','Laikotarpis ugdymo dienomis','Mažiausias skirtingų dienų skaičius'].map((x,j)=>`<label>${x}<input type=number required min=1 max=${j===0?60:20} id=r${j} value=${data.rule[j]}></label>`).join('')}<p>Skaičiuojamos paskutinės ugdymo dienos, įskaitant pasirinktą pavyzdinę dieną. Sutapus abiem riboms, socialiniam pedagogui skiriama viena užduotis. Nauji įvykiai ją papildo. Po uždarymo naujas sutampantis įvykis grąžina užduotį peržiūrai.</p><small>Išsaugojus perskaičiuojami signalai. Rodomi tik atitinkantys naujas ribas.</small><p id=err role=alert></p><button class=primary>Išsaugoti taisyklę</button></form></section>`}
function applyRule(){let a=[0,1,2].map(j=>+$('r'+j).value);if(a[2]>Math.min(a[0],a[1])||a[0]>6*a[1])return $('err').textContent='Patikrinkite ribas. Per dieną yra iki 6 pamokų, o skirtingų dienų skaičius negali viršyti laikotarpio ar įvykių skaičiaus.';data.rule=a;save('Signalai perskaičiuoti')}
function analytics(){let c=page===4?home():report;
let days=[1,5,20][period],a=data.lessons.filter(l=>l.c===c&&l.d<days),colors=['#219974','#e8aa38','#d85c68','#e7eaf1'],counts=b=>tones.map((_,j)=>b.filter(l=>l.v===j).length),v=counts(a),n=a.length-v[3],groups=period===0?subjects.slice(0,a.length).map((_,j)=>[j+1+' p.',a.filter(l=>l.i===j)]):Array.from({length:period===1?5:4},(_,j)=>[dates[j*(period===1?1:5)],a.filter(l=>Math.floor(l.d/(period===1?1:5))===j)]).reverse()
return `<small>Visų mokytojų pamokos · ${c} klasė</small><nav>${['Diena','Savaitė','Mėnuo'].map((x,j)=>btn(x,'period='+j+';render()',period===j?'on':'')).join('')}<small>Lapkričio ${dates[days-1].slice(3)}${days>1?'–27':''} d.</small></nav><div class=metrics>${[['Pažymėta',n+' / '+a.length],['Aprėptis',Math.round(n/a.length*100)+' %'],['Įvykiai',data.events.filter(e=>e.c===c&&e.d<days).length]].map(([x,y])=>'<section><small>'+x+'</small><b>'+y+'</b></section>').join('')}</div>
<div class=grid><section><h2>Pamokų pasiskirstymas</h2>${statusNames.map((x,j)=>`<div class=row><span><i class=dot style="background:${colors[j]}"></i>${x}</span><b class=right>${v[j]}</b></div><div class=track><div style="width:${v[j]*100/a.length}%;background:${colors[j]}"></div></div>`).join('')}</section><section><h2>Dinamika pagal ${['pamokas','dienas','savaites'][period]}</h2><small>Viršuje – pažymėtų pamokų skaičius. Pilka dalis – nepažymėtos pamokos.</small><div class=bars>${groups.map(([label,b])=>{let t=counts(b);return `<div class=bar style="height:100%" title="${t.map((v,j)=>statusNames[j]+' '+v).join(', ')}"><b>${b.length-t[3]}</b>${t.map((v,j)=>`<div style="height:${100*v/b.length}%;background:${colors[j]}"></div>`).join('')}<small>${label}</small></div>`}).join('')}</div>${period===2?'<small>Data žymi savaitės pabaigą.</small>':''}</section></div><section><h2>Teigiami pastebėjimai</h2>${tags.map((x,j)=>'<p>'+x+' · '+a.filter(l=>l.tags.includes(j)).length+'</p>').join('')}</section>`
}
render()

