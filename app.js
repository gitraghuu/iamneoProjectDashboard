const $=id=>document.getElementById(id);
let pw='',data,cur='Overview',timer,shown,part='UG';
async function load(){
  try{
    const r=await fetch('/api/data',{headers:{'x-password':pw}});
    const j=await r.json();
    if(!r.ok)throw new Error(j.error);
    data=j;$('f').hidden=true;$('app').hidden=false;
    $('msg').textContent='Last checked '+new Date().toLocaleTimeString();
    draw();
    if(!timer)timer=setInterval(()=>{if(!document.hidden)load()},60000);
  }catch(e){$('msg').textContent=e.message+(data?' (showing older data)':'')}
}
const el=(tag,cls,text,i)=>{const e=document.createElement(tag);e.className=cls||'';if(text!==undefined)e.textContent=text;if(i!==undefined)e.style.setProperty('--i',i);return e};
function students(){
  return (data['Attendance V3']||[]).filter(r=>/^\d{8,}$/.test(r[1])).map(r=>{
    const p=r.filter(v=>v==='Present').length,n=p+r.filter(v=>v==='Absent').length;
    return {name:r[2],id:r[1],p,n,pct:n?100*p/n:0};
  });
}
function card(label,value,cls,i,move){
  const c=el('div','card '+cls,label,i),b=el('b','',value);c.prepend(b);
  if(move&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    const end=parseFloat(value),unit=value.replace(/[\d.]/g,''),dec=value.includes('.')?1:0,t0=performance.now();
    const step=t=>{const k=Math.min(1,Math.max(0,(t-t0)/900));b.textContent=(end*(1-(1-k)**3)).toFixed(dec)+unit;if(k<1)requestAnimationFrame(step)};
    requestAnimationFrame(step);
  }
  return c;
}
function info(id){
  const rows=data['Project Titles Final V3']||[],head=rows.find(r=>r.includes('Enrollment No.'));
  if(!head)return;
  const all=rows.filter(r=>/^\d{8,}$/.test(r[head.indexOf('Enrollment No.')])).map(r=>Object.fromEntries(head.map((h,i)=>[h,r[i]])));
  const me=all.find(x=>x['Enrollment No.']===id);
  if(!me)return;
  const team=me['Group No']?all.filter(x=>x['UG / PG']===me['UG / PG']&&x['Group No']===me['Group No']):[me];
  const d=$('dlg'),close=el('button','close','Close');
  close.onclick=()=>d.close();
  d.replaceChildren(el('h2','',me['Student Name']),el('p','','Enrollment: '+id),
    el('p','','Programme: '+me['Course']+', Semester '+me['Semester']),
    el('p','','Project: '+(me['IamNeo Topic']||me['Group Name']||'Not assigned')),
    el('p','',!me['Group No']?'Group status not recorded':team.length>1?`Group ${me['Group No']}, ${team.length} members`:'Single (individual project)'));
  if(team.length>1){
    d.append(el('h3','','Other members'));
    team.filter(x=>x!==me).forEach(x=>{
      const b=el('button','member');
      b.append(el('b','',x['Student Name']),el('div','','Enrollment: '+x['Enrollment No.']),el('div','',x['Course']+', Semester '+x['Semester']));
      b.onclick=()=>info(x['Enrollment No.']);d.append(b);
    });
  }
  const extra=(data['Students List V3']||[]).find(r=>r[1]===id);
  const note=extra?extra.slice(4).filter(v=>v).join(', '):'';
  if(note)d.append(el('p','','Remarks: '+note));
  d.prepend(close);
  if(!d.open)d.showModal();d.scrollTop=0;
}
const isId=v=>/^\d{8,}$/.test(v);
function showList(title,list){
  const d=$('dlg'),close=el('button','close','Close');close.onclick=()=>d.close();
  d.replaceChildren(el('h2','',title+': '+list.length+' students'));
  list.sort((a,b)=>a.pct-b.pct).forEach(x=>{
    const b=el('button','member');
    b.append(el('b','',x.name),el('div','','Enrollment: '+x.id),el('div','',`Attendance: ${x.pct.toFixed(1)}% (${x.p} of ${x.n} days)`));
    b.onclick=()=>info(x.id);d.append(b);
  });
  d.prepend(close);if(!d.open)d.showModal();d.scrollTop=0;
}
function showDay(iso,rows){
  const d=$('dlg'),close=el('button','close','Close');close.onclick=()=>d.close();
  const [y,m,day]=iso.split('-');
  d.replaceChildren(close,el('h2','',`Present on ${+day} ${'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[m-1]} ${y}: ${rows.length} students`));
  rows.forEach(r=>{
    const b=el('button','member');b.append(el('b','',r[2]),el('div','','Enrollment: '+r[1]));
    b.onclick=()=>info(r[1]);d.append(b);
  });
  if(!d.open)d.showModal();d.scrollTop=0;
}
function attendance(o,st,move){
  const s=students(),p=s.reduce((a,x)=>a+x.p,0),n=s.reduce((a,x)=>a+x.n,0);
  st.append(card('Students',String(s.length),'',0,move),
    card('Overall attendance',(n?100*p/n:0).toFixed(1)+'%',n&&p/n>=.75?'good':'bad',1,move),
    card('Below 40%',String(s.filter(x=>x.n&&x.pct<40).length),'bad',2,move),
    card('Never present',String(s.filter(x=>x.n&&!x.p).length),'bad',3,move));
  [[2,'Below 40%',x=>x.n&&x.pct<40],[3,'Never present',x=>x.n&&!x.p]].forEach(([i,title,test])=>{
    const c=st.children[i],open=()=>showList(title,s.filter(test));
    c.tabIndex=0;c.style.cursor='pointer';c.setAttribute('role','button');
    c.onclick=open;c.onkeydown=e=>{if(e.key==='Enter')open()};
  });
  const rows=data['Attendance V3']||[],head=rows.find(r=>r.includes('EnrollmentNo'))||[],marks=rows.filter(r=>isId(r[1]));
  const panel=el('div','panel'),cols=el('div','cols');
  head.map((d,c)=>{if(!/^\d{4}-/.test(d))return;const y=marks.filter(r=>r[c]==='Present').length,m=y+marks.filter(r=>r[c]==='Absent').length;if(m)return {col:c,iso:d,d:d.slice(8)+'/'+d.slice(5,7),y,pct:100*y/m}}).filter(Boolean).slice(-14).forEach((x,i)=>{
    const c=el('div','col','',i),bar=el('i');bar.style.height=x.pct*.75+'%';c.append(el('span','',String(x.y)),bar,el('span','',x.d));cols.append(c);
    const open=()=>showDay(x.iso,marks.filter(r=>r[x.col]==='Present'));
    c.tabIndex=0;c.style.cursor='pointer';c.setAttribute('role','button');c.onclick=open;c.onkeydown=e=>{if(e.key==='Enter')open()}});
  panel.append(el('h2','','Students present per day'),cols);o.append(panel);
}
function showProjects(title,list){
  const d=$('dlg'),close=el('button','close','Close');close.onclick=()=>d.close();
  d.replaceChildren(close,el('h2','',title+': '+list.length));
  list.forEach(team=>{
    const x=team[0],box=el('div','proj');
    box.append(el('b','',x['IamNeo Topic']||'No project title'),el('small','',[x['UG / PG'],x['Domain'],team.length>1?team.length+' members':'Individual'].filter(v=>v).join(', ')));
    team.forEach(m=>{const b=el('button','member',m['Student Name']+', '+m['Enrollment No.']);b.onclick=()=>info(m['Enrollment No.']);box.append(b)});
    d.append(box);
  });
  if(!d.open)d.showModal();d.scrollTop=0;
}
function overview(q,o,st,move){
  const rows=data['Project Titles Final V3']||[],head=rows.find(r=>r.includes('Enrollment No.'))||[];
  const all=rows.filter(r=>isId(r[head.indexOf('Enrollment No.')])).map(r=>Object.fromEntries(head.map((h,i)=>[h,r[i]])));
  if(q){
    all.filter(x=>(x['Student Name']+' '+x['Enrollment No.']).toLowerCase().includes(q)).forEach(x=>{
      const b=el('button','member');b.append(el('b','',x['Student Name']),el('div','',x['IamNeo Topic']||'No project title'));
      b.onclick=()=>info(x['Enrollment No.']);o.append(b)});
    return;
  }
  const teams=new Map();
  all.forEach(x=>{const k=x['Group No']?x['UG / PG']+x['Group No']:x['Enrollment No.'];if(!teams.has(k))teams.set(k,[]);teams.get(k).push(x)});
  const list=[...teams.values()],group=list.filter(t=>t.length>1).length,ug=list.filter(t=>t[0]['UG / PG']==='UG').length;
  st.append(card('Projects',String(list.length),'',0,move),card('UG projects',String(ug),'',1,move),card('PG projects',String(list.length-ug),'',2,move),
    card('Team projects',String(group),'',3,move),card('Individual projects',String(list.length-group),'',4,move));
  [[1,'UG projects',t=>t[0]['UG / PG']==='UG'],[2,'PG projects',t=>t[0]['UG / PG']!=='UG'],[3,'Team projects',t=>t.length>1],[4,'Individual projects',t=>t.length===1]].forEach(([i,title,test])=>{
    const c=st.children[i],open=()=>showProjects(title,list.filter(test));
    c.tabIndex=0;c.style.cursor='pointer';c.setAttribute('role','button');c.onclick=open;c.onkeydown=e=>{if(e.key==='Enter')open()};
  });
  const bars=(title,field)=>{
    const n={};list.forEach(t=>String(t[0][field]||'Not recorded').split(',').forEach(v=>{v=v.trim();if(v)n[v]=(n[v]||0)+1}));
    const p=el('div','panel'),top=Math.max(1,...Object.values(n));p.append(el('h2','',title));
    Object.entries(n).sort((a,b)=>b[1]-a[1]).forEach(([k,v],i)=>{const r=el('div','stat','',i),bar=el('div','bar'),f=el('i');f.style.width=100*v/top+'%';f.style.background='var(--y)';bar.append(f);r.append(el('span','',k),bar,el('span','',String(v)));p.append(r)});
    return p;
  };
    const prog=el('div','duo');
  ['UG','PG'].forEach(k=>{
    const p=el('div','panel');p.append(el('h2','',k+' review progress, students with marks'));
    const found=[];let now,col=-1;
    (data['Review '+k+' V3']||[]).forEach(r=>{
      const one=r.filter(v=>v!=='');
      if(one.length===1){const m=one[0].match(/Review\s*\d+[^|]*/);now=m&&one[0].includes('|')?{name:m[0].trim(),when:one[0].split('|')[1].trim().split(/\s+/)[0],done:0,total:0}:null;if(now)found.push(now);col=-1;return}
      if(r.includes('Project Title')){col=r.findIndex(v=>/^Total/i.test(v));return}
      if(now&&col>=0&&r.some(isId)){now.total++;if(Number(r[col])>0)now.done++}
    });
    found.forEach((x,i)=>{const r=el('div','stat','',i),bar=el('div','bar'),f=el('i'),label=el('span','',x.name);label.append(el('small','',x.when));
      f.style.width=(x.total?100*x.done/x.total:0)+'%';f.style.background='var(--g)';bar.append(f);r.append(label,bar,el('span','',x.done+'/'+x.total));p.append(r)});
    prog.append(p);
  });
  o.append(prog);
  const duo=el('div','duo');duo.append(bars('Projects by domain','Domain'),bars('Projects by research type','Type of Research'));o.append(duo);
}
function draw(){
  const move=shown!==cur;shown=cur;
  $('app').className='app '+(move?'anim':'');
  $('nav').replaceChildren(...['Overview',...Object.keys(data).filter(k=>k!=='Students List V3'&&k!=='Review PG V3').sort((x,y)=>(y==='Attendance V3')-(x==='Attendance V3'))].map(n=>{
    const b=el('button',n===cur||(/^Review/.test(n)&&/^Review/.test(cur))?'on':'',/^Review/.test(n)?'Reviews':n.replace(' V3','').replace('Titles Final','Titles').replace('Attendance','Students & Attendance'));b.onclick=()=>{cur=n;$('q').value='';draw()};return b;}));
  const q=$('q').value.toLowerCase(),t=$('t'),o=$('over'),st=$('stats');
  t.textContent='';o.textContent='';st.textContent='';
  const over=cur==='Overview';
  $('q').style.display=over?'none':'';
  $('wrap').hidden=over;
  if(over){overview('',o,st,move);return}
  if(cur==='Attendance V3')attendance(o,st,move);
  let list=data[cur]||[];
  if(/^Review/.test(cur)){
    [['Review UG V3','UG Review Marks'],['Review PG V3','PG Review Marks']].forEach(([k,label])=>{const b=el('button',cur===k?'on tab':'tab',label);b.onclick=()=>{cur=k;draw()};o.append(b)});
  }
  if(cur==='Attendance V3'){
    const isStudent=r=>/^\d{8,}$/.test(r[1]);
    const pct=r=>{const p=r.filter(v=>v==='Present').length,n=p+r.filter(v=>v==='Absent').length;return n?100*p/n:-1};
    const top=list.filter(r=>!isStudent(r)).map(r=>r.includes('EnrollmentNo')?[...r.slice(0,4),'Attendance %',...r.slice(4)]:r);
    const body=list.filter(isStudent).map(r=>[...r.slice(0,4),pct(r)<0?'No data':pct(r).toFixed(1)+'%',...r.slice(4)]);
    list=[...top,...body];
  }
  if(cur==='External Marks Rubrics'){
    const cut=list.length?list[0].findIndex((v,i)=>i>0&&/^PG/.test(v)):-1;
    if(cut>0){
      ['UG','PG'].forEach(k=>{const b=el('button',part===k?'on tab':'tab',k+' Rubrics');b.onclick=()=>{part=k;shown='';draw()};o.append(b)});
      list=list.map(r=>part==='UG'?r.slice(0,cut):r.slice(cut)).filter(r=>r.some(v=>v!==''));
    }
  }
  const lead=new Map(),size=new Map(),words=new Map();
  if(/^Review/.test(cur)){
    let cols,first;
    list.forEach(r=>{
      if(r.includes('Project Title')){cols=['Project No.','Team / Individual','Project Title'].map(h=>r.indexOf(h));first=null;return}
      if(!cols||!r.some(v=>/^\d{8,}$/.test(v))){first=null;return}
      if(first&&r[cols[0]]===''){lead.set(r,{first,cols});size.get(first).n++;words.get(first).push(...r)}
      else{first=r;size.set(r,{n:1,cols});words.set(r,[...r])}
    });
  }
  const wide=(list.find(r=>r.includes('IamNeo Topic')||r.includes('Project Title'))||[]).map(h=>['Group Name','IamNeo Topic','Project Title'].includes(h));
  const names=cur==='Students List V3'?[]:(list.find(r=>r.includes('Student Name')||r.includes('StudentName'))||[]).map(h=>/^Student ?Name$/.test(h));
  const nums=(list.find(r=>r.includes('Project No.')||r.includes('Group No'))||[]).map(h=>h==='Project No.'||h==='Group No');
  const course=(list.find(r=>r.some(v=>/^\s*(Course|(Student)?Program(me)?)\b/i.test(v)))||[]).map(h=>/^\s*(Course|(Student)?Program(me)?)\b/i.test(h));
  t.className=/^Review/.test(cur)?'review':'';
  const drop=cur==='Project Titles Final V3'?(list.find(r=>r.includes('IamNeo Topic'))||[]).map(h=>/^\s*(s\.?\s*no\.?|group\s*no\.?|group\s*name|company.*)\s*$/i.test(h)):cur==='External Marks Rubrics'?(list.find(r=>r.some(v=>/^\s*marks awarded/i.test(v)))||[]).map(h=>/^\s*marks awarded/i.test(h)):[];
  list.forEach(row=>{
    if(/^Review/.test(cur))row.forEach((v,c)=>{if(/^\s*Online Review due to unavailability/i.test(v))row[c]=''});
    const member=lead.get(row),group=size.get(member?member.first:row),key=words.get(member?member.first:row)||row;
    if(row.some(v=>/^Link for Live/i.test(v)))return;
    if(cur==='Attendance V3'&&row.some(v=>/Students Attendance List/i.test(v)))return;
    if(/^Review/.test(cur)&&row.some(v=>/^Enter marks in the yellow cells/i.test(v)))return;
    if(cur==='Attendance V3'||/^(Review|External)/.test(cur)){
      const only=row.filter(v=>v!=='');
      if(only.length===1&&(/^(Review|External)/.test(cur)?row[0]===only[0]:/Attendance List/i.test(only[0]))){
        const td=t.insertRow().insertCell();td.colSpan=Math.max(...list.map(r=>r.length));td.className='title';
        const text=only[0].replace(/(\d{4}\s+)Online\b/g,'$1Offline');
        const box=el('span','');
        if(/^Review/.test(cur)){
          const main=/Marks Allocation/i.test(text),parts=text.split(main?/\s+[-–—]\s+/:/\s*\|\s*/);
          const name=main&&parts.length>1?parts[1]:parts[0],tags=main?parts.slice(2):parts.slice(1),chips=el('div','chips');
          tags.forEach(x=>chips.append(el('em','',x)));
          box.append(el('div',main?'major':'minor',name),chips);td.classList.add(main?'top':'sec');
        }else box.textContent=text;
        td.append(box);return;
      }
    }
    const head=row.some(v=>/^(S\.?no|Sr No|Criterion)$/i.test(v));
    if(q&&!head&&!key.join(' ').toLowerCase().includes(q))return;
    const tr=t.insertRow();if(head)tr.className='h';
    const id=row.find(v=>/^\d{8,}$/.test(v));if(id){tr.className='pick';tr.tabIndex=0;tr.onclick=()=>info(id);tr.onkeydown=e=>{if(e.key==='Enter')info(id)}}
    if(/^(Review|External)/.test(cur))row=row.map(v=>v.replace(/(\d{4}\s+)Online\b/g,'$1Offline'));
    row.forEach((v,c)=>{
      if(drop[c]||(member&&member.cols.includes(c)))return;
      const td=tr.insertCell();td.textContent=v==='IamNeo Topic'?'Project Titles':v;
      const dm=cur==='Attendance V3'&&v.match(/^(\d{4})-(\d\d)-(\d\d)$/);
      if(dm){const n=+dm[3],suf=n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th';
        td.textContent=n+suf+' '+'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[dm[2]-1]+' '+dm[1];td.style.whiteSpace='nowrap'}
      if(wide[c])td.classList.add('wide');
      if(course[c])td.classList.add('course');
      if(nums[c])td.classList.add('num');
      if(names[c]&&!tr.classList.contains('h'))td.classList.add('nm');
      if(!member&&group&&group.n>1&&group.cols.includes(c)){td.rowSpan=group.n;td.classList.add('merged')}
      if(v==='Present'||v==='Absent')td.classList.add(v)});
  });
  t.classList.toggle('att',cur==='Attendance V3');
  t.classList.toggle('fit',cur==='Project Titles Final V3'||/^Review/.test(cur));
  $('wrap').classList.toggle('full',cur==='Project Titles Final V3'||/^Review/.test(cur));
  if(cur==='Attendance V3')freeze();
}
function freeze(){
  const rows=[...$('t').rows],head=rows.find(r=>r.classList.contains('h'));
  if(!head)return;
  const cols=[...head.cells],last=cols.findIndex(c=>c.textContent==='Attendance %');
  if(last<0)return;
  // on narrow screens only the name column stays, so the dates have room
  const keep=innerWidth<900?[2]:[...Array(last+1).keys()];
  let left=0;const pos=keep.map(i=>{const x=left;left+=cols[i].getBoundingClientRect().width;return x});
  rows.forEach(r=>keep.forEach((i,k)=>{const c=r.cells[i];if(!c)return;c.classList.add('fz');c.style.left=pos[k]+'px';c.classList.toggle('edge',k===keep.length-1)}));
}
addEventListener('resize',()=>{if(data&&cur==='Attendance V3')draw()});
$('q').oninput=draw;
$('f').onsubmit=e=>{e.preventDefault();pw=$('pw').value;load()};
