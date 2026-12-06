(function(){
'use strict';
var KEY='attendance-register-v1';
var STATUS={P:'Present',A:'Absent',L:'Late',E:'Leave'};
var KEYS=['P','A','L','E'];
var $=function(s,r){return (r||document).querySelector(s)};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var uid=function(){return Math.random().toString(36).slice(2,9)};

/* ---------- dates ---------- */
function pad(n){return String(n).padStart(2,'0')}
function ds(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function pd(s){var p=s.split('-').map(Number);return new Date(p[0],p[1]-1,p[2])}
function todayStr(){return ds(new Date())}
function addDays(s,n){var d=pd(s);d.setDate(d.getDate()+n);return ds(d)}
function fmt(s,o){return pd(s).toLocaleDateString('en-GB',o||{day:'numeric',month:'short'})}
function longDate(s){return fmt(s,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}
function stepDay(s,dir){do{s=addDays(s,dir)}while(pd(s).getDay()===0||pd(s).getDay()===6);return s}

/* ---------- sample data ---------- */
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
var NAMES=['Aarav Sharma','Ananya Verma','Rohit Meena','Priya Chaudhary','Karan Singh Rathore','Neha Agarwal','Vikram Joshi','Sneha Gupta','Mohit Saini','Kavya Jain','Harsh Pareek','Riya Khandelwal','Devansh Mathur','Pooja Yadav','Yash Bansal','Ishita Sethi','Lakshya Shekhawat','Muskan Kumawat','Tanmay Purohit','Divya Rajput','Aditya Soni','Simran Kaur','Pranav Tiwari','Nisha Choudhary','Rahul Bhatt','Aanchal Mittal','Siddharth Goyal','Kritika Ojha','Bhavya Dutt','Arjun Nagar','Tanisha Bhardwaj','Chirag Mehta','Mansi Rawat','Nikhil Vyas'];
function emptyState(){return {classes:[],students:[],records:{},settings:{threshold:75,sample:false}}}
function seed(){
  var rnd=mulberry(2611),S=emptyState(),today=todayStr();
  S.settings.sample=true;
  S.classes=[
    {id:'c1',name:'CSE 1st Year · Section A',subject:'Data Structures',days:[1,2,4,5]},
    {id:'c2',name:'CSE 1st Year · Section B',subject:'Discrete Mathematics',days:[1,3,5]}
  ];
  var n=0,counts=[18,16];
  S.classes.forEach(function(c,ci){
    var studs=[];
    for(var i=0;i<counts[ci];i++){
      var r=rnd(),p=r<.7?.86+rnd()*.13:r<.9?.72+rnd()*.12:.5+rnd()*.2;
      var s={id:uid()+n,classId:c.id,roll:'26CS'+(ci?'B':'A')+pad(i+1),name:NAMES[n++]};
      s._p=p;studs.push(s);
    }
    S.records[c.id]={};
    for(var k=62;k>=0;k--){
      var d=addDays(today,-k),wd=pd(d).getDay();
      if(c.days.indexOf(wd)<0)continue;
      if(d===today&&ci!==0)continue;
      var rec={};
      studs.forEach(function(s){
        var x=rnd();
        if(x<s._p){rec[s.id]=rnd()<.08?'L':'P'}else{rec[s.id]=rnd()<.14?'E':'A'}
      });
      S.records[c.id][d]=rec;
    }
    studs.forEach(function(s){delete s._p;S.students.push(s)});
  });
  return S;
}

/* ---------- storage ---------- */
function load(){try{var r=localStorage.getItem(KEY);var o=r&&JSON.parse(r);return o&&o.classes&&o.students&&o.records?o:null}catch(e){return null}}
var saveFailed=false;
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));saveFailed=false}catch(e){saveFailed=true}ui.savedAt=new Date()}
var S=load()||seed();
if(!S.settings)S.settings={threshold:75,sample:false};
var ui={view:'dashboard',classId:S.classes[0]?S.classes[0].id:null,date:todayStr(),q:'',month:todayStr().slice(0,7),savedAt:null,series:[]};
try{if(!load())save()}catch(e){}

/* ---------- queries ---------- */
function curClass(){return S.classes.filter(function(c){return c.id===ui.classId})[0]||null}
function studentsOf(cid){return S.students.filter(function(s){return s.classId===cid}).sort(function(a,b){return a.roll.localeCompare(b.roll,undefined,{numeric:true})})}
function studentStats(cid,sid,from,to){
  var P=0,A=0,L=0,E=0,rec=S.records[cid]||{};
  for(var d in rec){if(from&&d<from)continue;if(to&&d>to)continue;var v=rec[d][sid];if(v==='P')P++;else if(v==='A')A++;else if(v==='L')L++;else if(v==='E')E++}
  var tot=P+A+L;return {P:P,A:A,L:L,E:E,tot:tot,att:P+L,pct:tot?(P+L)/tot*100:null};
}
function sessStats(cid,date){
  var rec=(S.records[cid]||{})[date]||{},st=studentsOf(cid),o={P:0,A:0,L:0,E:0,marked:0,total:st.length};
  st.forEach(function(s){var v=rec[s.id];if(v){o[v]++;o.marked++}});
  o.unmarked=o.total-o.marked;o.den=o.P+o.A+o.L;o.pct=o.den?(o.P+o.L)/o.den*100:null;return o;
}
function sessions(cid){var rec=S.records[cid]||{};return Object.keys(rec).filter(function(d){return sessStats(cid,d).marked>0}).sort()}
function pctText(p){return p===null?'–':(Math.round(p*10)/10).toFixed(p%1===0?0:1)+'%'}
function pctCls(p){var t=S.settings.threshold;return p===null?'':p>=t?'ok':'bad'}
function need(st){var t=S.settings.threshold/100;if(st.pct===null||st.pct>=t*100)return 0;return Math.ceil((t*st.tot-st.att)/(1-t))}
function setStatus(sid,k){
  var cid=ui.classId,d=ui.date;S.records[cid]=S.records[cid]||{};var rec=S.records[cid][d]=S.records[cid][d]||{};
  if(!k||rec[sid]===k)delete rec[sid];else rec[sid]=k;
  if(!Object.keys(rec).length)delete S.records[cid][d];
  save();
}

/* ---------- toast & modal ---------- */
var toastT;function toast(m){var t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(function(){t.classList.remove('show')},2200)}
var lastFocus=null;
function openModal(title,body,setup){
  var root=$('#modal-root');lastFocus=document.activeElement;
  root.innerHTML='<div class="scrim" data-close></div><div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt"><h2 id="mt">'+esc(title)+'</h2>'+body+'</div>';
  root.hidden=false;var m=$('.modal',root);if(setup)setup(m);
  var f=$('input,textarea',m)||$('.primary,.danger',m);if(f){f.focus();if(f.select&&f.tagName==='TEXTAREA')f.select()}
}
function closeModal(){var r=$('#modal-root');r.hidden=true;r.innerHTML='';if(lastFocus&&lastFocus.focus)try{lastFocus.focus()}catch(e){}}
function confirmBox(title,text,label,fn,danger){
  openModal(title,'<p>'+text+'</p><div class="m-actions"><button type="button" class="btn" data-close>Cancel</button><button type="button" class="btn '+(danger?'danger':'primary')+'" id="ok">'+esc(label)+'</button></div>',function(m){$('#ok',m).onclick=function(){closeModal();fn()}});
}
function copyText(text,doneMsg){
  var fallback=function(){openModal('Copy report','<p>Your browser blocked automatic copying. Select the text below and copy it.</p><textarea rows="9" readonly id="ct">'+esc(text)+'</textarea><div class="m-actions"><button type="button" class="btn primary" data-close>Done</button></div>')};
  try{navigator.clipboard.writeText(text).then(function(){toast(doneMsg)},fallback)}catch(e){fallback()}
}

/* ---------- forms ---------- */
function classForm(){
  openModal('New class','<form id="f"><div class="field"><label for="cn">Class name</label><input id="cn" type="text" placeholder="e.g. CSE 2nd Year · Section C" maxlength="60" autocomplete="off"></div><div class="field"><label for="cs">Subject</label><input id="cs" type="text" placeholder="e.g. Operating Systems" maxlength="60" autocomplete="off"></div><div class="err" id="er"></div><div class="m-actions"><button type="button" class="btn" data-close>Cancel</button><button class="btn primary" type="submit">Create class</button></div></form>',function(m){
    $('#f',m).onsubmit=function(e){e.preventDefault();var n=$('#cn',m).value.trim(),s=$('#cs',m).value.trim();
      if(!n){$('#er',m).textContent='Enter a class name.';return}
      var c={id:uid(),name:n,subject:s||'General',days:[1,2,3,4,5]};S.classes.push(c);S.records[c.id]={};ui.classId=c.id;save();closeModal();render();toast('Class created')};
  });
}
function studentForm(stu){
  var c=curClass();if(!c)return;
  openModal(stu?'Edit student':'Add student','<form id="f"><div class="field"><label for="sn">Full name</label><input id="sn" type="text" maxlength="60" autocomplete="off" value="'+esc(stu?stu.name:'')+'"></div><div class="field"><label for="sr">Roll number</label><input id="sr" type="text" maxlength="20" autocomplete="off" placeholder="e.g. 26CSA19" value="'+esc(stu?stu.roll:'')+'"></div><div class="err" id="er"></div><div class="m-actions"><button type="button" class="btn" data-close>Cancel</button><button class="btn primary" type="submit">'+(stu?'Save changes':'Add student')+'</button></div></form>',function(m){
    $('#f',m).onsubmit=function(e){e.preventDefault();var n=$('#sn',m).value.trim(),r=$('#sr',m).value.trim().toUpperCase();
      if(!n||!r){$('#er',m).textContent='Name and roll number are both required.';return}
      var dup=studentsOf(c.id).some(function(s){return s.roll===r&&(!stu||s.id!==stu.id)});
      if(dup){$('#er',m).textContent='Roll number '+r+' is already in this class.';return}
      if(stu){stu.name=n;stu.roll=r}else S.students.push({id:uid(),classId:c.id,roll:r,name:n});
      save();closeModal();render();toast(stu?'Student updated':'Student added')};
  });
}

/* ---------- views ---------- */
function noClass(){return '<div class="panel"><div class="empty"><b>No classes yet</b>Create a class, add its students, and start marking attendance.<br><button class="btn primary" type="button" data-act="newclass">Create first class</button></div></div>'}
function noStudents(){return '<div class="panel"><div class="empty"><b>This class has no students</b>Add students to begin marking attendance.<br><button class="btn primary" type="button" data-act="addstudent">Add student</button></div></div>'}

function dashboard(){
  var c=curClass();if(!c)return noClass();
  var studs=studentsOf(c.id);if(!studs.length)return noStudents();
  var th=S.settings.threshold,t=todayStr(),from=addDays(t,-30),sess=sessions(c.id);
  var att=0,den=0,n30=0;
  sess.forEach(function(d){if(d>=from){var x=sessStats(c.id,d);att+=x.P+x.L;den+=x.den;n30++}});
  var overall=den?att/den*100:null,td=sessStats(c.id,t);
  var rows=studs.map(function(s){return {s:s,st:studentStats(c.id,s.id)}});
  var risk=rows.filter(function(r){return r.st.pct!==null&&r.st.pct<th}).sort(function(a,b){return a.st.pct-b.st.pct});
  ui.series=sess.slice(-20).map(function(d){return {date:d,pct:sessStats(c.id,d).pct}}).filter(function(x){return x.pct!==null});

  var todayK=td.marked?'<div class="v">'+td.P+'<small> / '+td.total+' present</small></div><div class="d">'+td.A+' absent · '+td.L+' late · '+td.E+' on leave'+(td.unmarked?' · '+td.unmarked+' unmarked':'')+'</div>':'<div class="v" style="color:var(--muted)">Pending</div><div class="d"><a href="#mark" style="color:var(--accent);font-weight:600" data-today>Mark today’s attendance</a></div>';
  var h='<div class="stack">';
  h+='<div class="panel strip">'
   +'<div class="kpi"><div class="k">Attendance, last 30 days</div><div class="v '+pctCls(overall)+'">'+pctText(overall)+'</div><div class="d">'+n30+' sessions held</div></div>'
   +'<div class="kpi"><div class="k">Today, '+fmt(t)+'</div>'+todayK+'</div>'
   +'<div class="kpi"><div class="k">Below '+th+'% overall</div><div class="v '+(risk.length?'bad':'ok')+'">'+risk.length+'<small> of '+studs.length+' students</small></div><div class="d">'+(risk.length?'Likely to miss the eligibility rule':'Everyone is above the minimum')+'</div></div>'
   +'<div class="kpi"><div class="k">Sessions recorded</div><div class="v">'+sess.length+'</div><div class="d">'+(sess.length?'Since '+fmt(sess[0],{day:'numeric',month:'short',year:'numeric'}):'No sessions yet')+'</div></div>'
   +'</div>';
  h+='<div class="grid2">';
  h+='<div class="panel"><div class="panel-h"><h2>Attendance rate by session</h2><span class="hint">Last '+ui.series.length+' sessions</span></div><div class="panel-b"><div class="chart" id="chart"></div></div></div>';
  h+='<div class="panel"><div class="panel-h"><h2>Needs attention</h2><label class="hint" for="thr">Minimum <input id="thr" type="number" min="1" max="99" value="'+th+'" style="width:60px;height:28px"> %</label></div>';
  if(risk.length){h+='<ul class="risk">'+risk.slice(0,7).map(function(r){var nd=need(r.st);return '<li><div class="who">'+esc(r.s.name)+'<span>'+esc(r.s.roll)+'</span></div><div class="pc bad num">'+pctText(r.st.pct)+'</div><div class="meter" aria-hidden="true"><i style="width:'+r.st.pct+'%"></i><u style="left:'+th+'%"></u></div><div class="need">Attends '+r.st.att+' of '+r.st.tot+'. Needs '+nd+' straight '+(nd===1?'class':'classes')+' to reach '+th+'%.</div></li>'}).join('')+'</ul>'+(risk.length>7?'<div class="kbhint">+ '+(risk.length-7)+' more in the <a href="#students" style="color:var(--accent)">student list</a></div>':'')}
  else h+='<div class="empty"><b>No one is below '+th+'%</b>Students who drop under the minimum will be listed here.</div>';
  h+='</div></div>';
  h+='<div class="panel"><div class="panel-h"><h2>Recent sessions</h2></div><div class="tbl-wrap"><table><thead><tr><th>Date</th><th class="r">Present</th><th class="r">Absent</th><th class="r">Late</th><th class="r">Leave</th><th class="r">Rate</th><th></th></tr></thead><tbody>'
   +sess.slice(-6).reverse().map(function(d){var x=sessStats(c.id,d);return '<tr><td>'+fmt(d,{weekday:'short',day:'numeric',month:'short'})+'</td><td class="r num">'+x.P+'</td><td class="r num">'+x.A+'</td><td class="r num">'+x.L+'</td><td class="r num">'+x.E+'</td><td class="r num '+pctCls(x.pct)+'" style="font-weight:600">'+pctText(x.pct)+'</td><td class="r"><button class="btn sm ghost" type="button" data-open="'+d+'">Open</button></td></tr>'}).join('')
   +'</tbody></table></div></div>';
  return h+'</div>';
}
function drawChart(){
  var el=$('#chart');if(!el)return;var data=ui.series;
  if(!data.length){el.innerHTML='<div class="empty">Marked sessions will appear here.</div>';return}
  var w=Math.max(260,el.clientWidth),h=240,L=36,R=14,T=22,B=28,iw=w-L-R,ih=h-T-B,th=S.settings.threshold;
  var X=function(i){return L+(data.length===1?iw/2:i*iw/(data.length-1))},Y=function(v){return T+ih-(v/100)*ih};
  var s='<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Attendance rate for the last '+data.length+' sessions">';
  [0,25,50,75,100].forEach(function(g){s+='<line class="ch-grid" x1="'+L+'" x2="'+(w-R)+'" y1="'+Y(g)+'" y2="'+Y(g)+'"/><text class="ch-axis" x="'+(L-8)+'" y="'+(Y(g)+4)+'" text-anchor="end">'+g+'</text>'});
  s+='<line class="ch-thr" x1="'+L+'" x2="'+(w-R)+'" y1="'+Y(th)+'" y2="'+Y(th)+'"/>';
  var pts=data.map(function(d,i){return X(i)+','+Y(d.pct)}).join(' ');
  s+='<polygon class="ch-area" points="'+X(0)+','+Y(0)+' '+pts+' '+X(data.length-1)+','+Y(0)+'"/><polyline class="ch-line" points="'+pts+'"/>';
  data.forEach(function(d,i){var last=i===data.length-1;s+='<circle class="ch-dot'+(last?' last':'')+'" cx="'+X(i)+'" cy="'+Y(d.pct)+'" r="'+(last?4.5:3)+'"><title>'+fmt(d.date)+': '+pctText(d.pct)+'</title></circle>'});
  var step=Math.max(1,Math.ceil(data.length/(iw/62)));
  data.forEach(function(d,i){if(i%step===0||i===data.length-1){if(i!==data.length-1&&data.length-1-i<step)return;s+='<text class="ch-axis" x="'+X(i)+'" y="'+(h-8)+'" text-anchor="'+(i===0?'start':i===data.length-1?'end':'middle')+'">'+fmt(d.date)+'</text>'}});
  var last=data[data.length-1],lx=Math.min(X(data.length-1),w-R-18);
  s+='<text class="ch-val" x="'+lx+'" y="'+(Y(last.pct)-10)+'" text-anchor="middle">'+pctText(last.pct)+'</text>';
  s+='<text class="ch-thr-t" x="'+(L+4)+'" y="'+(Y(th)-5)+'">'+th+'% minimum</text></svg>';
  el.innerHTML=s;
}

function markView(){
  var c=curClass();if(!c)return noClass();
  var studs=studentsOf(c.id);if(!studs.length)return noStudents();
  var t=todayStr(),wd=pd(ui.date).getDay();
  var h='<div class="panel"><div class="panel-h"><div class="datebar"><button class="btn sm" type="button" data-act="prev" aria-label="Previous day">&larr;</button><input id="dt" type="date" max="'+t+'" value="'+ui.date+'" aria-label="Attendance date" style="height:30px"><button class="btn sm" type="button" data-act="next" aria-label="Next day"'+(ui.date>=t?' disabled':'')+'>&rarr;</button><button class="btn sm" type="button" data-act="today"'+(ui.date===t?' disabled':'')+'>Today</button></div><div class="dateline" id="dl"></div></div>'
   +'<div class="panel-b" style="padding-block:12px"><div class="chips" id="chips"></div></div>'
   +'<div class="toolbar"><div class="grow"><input id="q" type="text" placeholder="Search by name or roll number" aria-label="Search students" value="'+esc(ui.q)+'" autocomplete="off"></div><button class="btn" type="button" data-act="allp">Mark all present</button><button class="btn" type="button" data-act="clearday" id="clr">Clear day</button><span class="saved" id="saved"></span></div>'
   +(wd===0||wd===6?'<div class="note">'+(wd===0?'Sunday':'Saturday')+' is not a regular teaching day. Record attendance only if a class was held.</div>':'')
   +'<ul class="rows" id="rows"></ul><div class="kbhint">Keyboard: focus a student, press <kbd>P</kbd> <kbd>A</kbd> <kbd>L</kbd> or <kbd>E</kbd> to mark and move to the next. <kbd>&uarr;</kbd> <kbd>&darr;</kbd> move, <kbd>Backspace</kbd> clears.</div></div>';
  return h;
}
function markDraw(){
  var c=curClass();if(!c||!$('#rows'))return;
  var studs=studentsOf(c.id),rec=(S.records[c.id]||{})[ui.date]||{},q=ui.q.trim().toLowerCase();
  var list=studs.filter(function(s){return !q||s.name.toLowerCase().indexOf(q)>=0||s.roll.toLowerCase().indexOf(q)>=0});
  $('#rows').innerHTML=list.length?list.map(function(s){
    var cur=rec[s.id],st=studentStats(c.id,s.id);
    return '<li class="row" tabindex="0" data-sid="'+s.id+'"><span class="roll">'+esc(s.roll)+'</span><span class="nm">'+esc(s.name)+'</span><span class="ovr '+pctCls(st.pct)+'" title="Overall attendance">'+pctText(st.pct)+'</span><div class="seg" role="group" aria-label="Status for '+esc(s.name)+'">'
      +KEYS.map(function(k){return '<button type="button" class="sg sg-'+k+'" data-k="'+k+'" aria-pressed="'+(cur===k)+'" title="'+STATUS[k]+' ('+k+')">'+STATUS[k]+'</button>'}).join('')+'</div></li>';
  }).join(''):'<li class="empty">No student matches “'+esc(ui.q)+'”.</li>';
  markSummary();
}
function markSummary(){
  var c=curClass();if(!c)return;var x=sessStats(c.id,ui.date);
  $('#dl').textContent=longDate(ui.date);
  $('#chips').innerHTML=[['P',x.P],['A',x.A],['L',x.L],['E',x.E]].map(function(a){return '<span class="pill '+a[0]+'"><i class="dot"></i>'+STATUS[a[0]]+' '+a[1]+'</span>'}).join('')+'<span class="pill U">Unmarked '+x.unmarked+'</span>'+(x.den?'<span class="pill U">Rate '+pctText(x.pct)+'</span>':'');
  var sv=$('#saved');if(sv)sv.textContent=saveFailed?'Could not save in this browser':ui.savedAt?'Saved '+ui.savedAt.toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'}):'';
  var cl=$('#clr');if(cl)cl.disabled=!x.marked;
}

function studentsView(){
  var c=curClass();if(!c)return noClass();
  var studs=studentsOf(c.id),th=S.settings.threshold;
  var h='<div class="stack"><div class="panel"><div class="panel-h"><h2>'+esc(c.name)+' <span style="color:var(--muted);font-weight:400">· '+studs.length+' students</span></h2><button class="btn primary" type="button" data-act="addstudent">Add student</button></div>';
  if(!studs.length)h+='<div class="empty"><b>No students yet</b>Add the first student to this class.</div>';
  else h+='<div class="tbl-wrap"><table><thead><tr><th>Roll no.</th><th>Name</th><th>Attendance</th><th class="r hide-s">Present</th><th class="r hide-s">Absent</th><th class="r hide-s">Late</th><th class="r hide-s">Leave</th><th></th></tr></thead><tbody>'
    +studs.map(function(s){var st=studentStats(c.id,s.id);return '<tr><td class="mono">'+esc(s.roll)+'</td><td style="font-weight:500">'+esc(s.name)+'</td><td><span class="bar"><span class="num '+pctCls(st.pct)+'" style="font-weight:600;min-width:44px">'+pctText(st.pct)+'</span><span class="meter" aria-hidden="true"><i class="'+(st.pct!==null&&st.pct>=th?'good':'')+'" style="width:'+(st.pct||0)+'%"></i><u style="left:'+th+'%"></u></span></span></td><td class="r num hide-s">'+st.P+'</td><td class="r num hide-s">'+st.A+'</td><td class="r num hide-s">'+st.L+'</td><td class="r num hide-s">'+st.E+'</td><td class="r"><button class="btn sm ghost" type="button" data-edit="'+s.id+'">Edit</button><button class="btn sm ghost" type="button" data-del="'+s.id+'">Remove</button></td></tr>'}).join('')+'</tbody></table></div>';
  h+='</div><div class="panel"><div class="panel-b data-row"><div><h2>Data on this device</h2><p style="margin-top:4px">'+(S.settings.sample?'You are looking at sample students and sessions. Clear them before entering your own class.':'Attendance is stored in this browser. Clearing site data will remove it.')+'</p></div><div style="display:flex;gap:10px;flex-wrap:wrap">'+(S.settings.sample?'':'<button class="btn" type="button" data-act="loadsample">Load sample data</button>')+'<button class="btn danger" type="button" data-act="wipe">'+(S.settings.sample?'Clear sample data':'Delete all data')+'</button></div></div></div></div>';
  return h;
}

function monthInfo(){var p=ui.month.split('-').map(Number);return {y:p[0],m:p[1],n:new Date(p[0],p[1],0).getDate()}}
function reportsView(){
  var c=curClass();if(!c)return noClass();
  var studs=studentsOf(c.id);if(!studs.length)return noStudents();
  var mi=monthInfo(),t=todayStr(),rec=S.records[c.id]||{},th=S.settings.threshold;
  var label=new Date(mi.y,mi.m-1,1).toLocaleDateString('en-GB',{month:'long',year:'numeric'});
  var days=[];for(var d=1;d<=mi.n;d++){var key=mi.y+'-'+pad(mi.m)+'-'+pad(d);days.push({key:key,d:d,wd:pd(key).getDay()})}
  var isCur=ui.month>=t.slice(0,7);
  var h='<div class="panel"><div class="panel-h"><div class="datebar"><button class="btn sm" type="button" data-act="pm" aria-label="Previous month">&larr;</button><span class="dateline" style="min-width:130px;text-align:center">'+label+'</span><button class="btn sm" type="button" data-act="nm" aria-label="Next month"'+(isCur?' disabled':'')+'>&rarr;</button></div><button class="btn" type="button" data-act="csv">Copy as CSV</button></div>'
   +'<div class="tbl-wrap"><table class="heat"><thead><tr><th class="stick">Student</th>'+days.map(function(x){var we=x.wd===0||x.wd===6;return '<th class="dh'+(we?' we':'')+'">'+x.d+'<small>'+'SMTWTFS'[x.wd]+'</small></th>'}).join('')+'<th class="sum">Month</th></tr></thead><tbody>'
   +studs.map(function(s){var st=studentStats(c.id,s.id,days[0].key,days[days.length-1].key);
     return '<tr><td class="stick" title="'+esc(s.roll)+'"><span class="mono" style="font-size:11px;color:var(--muted)">'+esc(s.roll.slice(-3))+'</span>&nbsp; '+esc(s.name)+'</td>'+days.map(function(x){var v=(rec[x.key]||{})[s.id],we=x.wd===0||x.wd===6;return '<td class="c'+(we?' we':'')+'">'+(v?'<span class="s-'+v+'" title="'+STATUS[v]+', '+fmt(x.key)+'">'+v+'</span>':'')+'</td>'}).join('')+'<td class="sum '+(st.pct===null?'':st.pct>=th?'ok':'bad')+'">'+pctText(st.pct)+'</td></tr>'}).join('')
   +'</tbody><tfoot><tr><td class="stick">Attended</td>'+days.map(function(x){var r=rec[x.key]||{},n=0,m=0;studs.forEach(function(s){if(r[s.id]){m++;if(r[s.id]==='P'||r[s.id]==='L')n++}});var we=x.wd===0||x.wd===6;return '<td class="'+(we?'we':'')+'">'+(m?n:'')+'</td>'}).join('')+'<td></td></tr></tfoot></table></div>'
   +'<div class="panel-b" style="border-top:1px solid var(--line)"><div class="legend">'+KEYS.map(function(k){return '<span><i class="s-'+k+'" style="background:var(--'+k.toLowerCase()+'-bg);color:var(--'+k.toLowerCase()+')">'+k+'</i>'+STATUS[k]+'</span>'}).join('')+'</div><p class="formula">Attendance % = (Present + Late) ÷ (Present + Late + Absent). Leave days are not counted in the total.</p></div></div>';
  return h;
}
function csv(){
  var c=curClass(),mi=monthInfo(),rec=S.records[c.id]||{},days=[];
  for(var d=1;d<=mi.n;d++)days.push(mi.y+'-'+pad(mi.m)+'-'+pad(d));
  var q=function(v){v=String(v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
  var out=[['Roll no','Name'].concat(days,['Present','Absent','Late','Leave','Attendance %']).map(q).join(',')];
  studentsOf(c.id).forEach(function(s){var st=studentStats(c.id,s.id,days[0],days[days.length-1]);
    out.push([s.roll,s.name].concat(days.map(function(k){return (rec[k]||{})[s.id]||''}),[st.P,st.A,st.L,st.E,st.pct===null?'':st.pct.toFixed(1)]).map(q).join(','))});
  return out.join('\n');
}

/* ---------- render ---------- */
var TITLES={dashboard:'Dashboard',mark:'Mark attendance',students:'Students',reports:'Monthly report'};
function render(){
  var v=ui.view,c=curClass();
  document.querySelectorAll('#nav a').forEach(function(a){if(a.dataset.v===v)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  $('#title').textContent=TITLES[v];
  $('#sub').textContent=c?c.name+' · '+c.subject:'No class selected';
  var sel=$('#classSel');sel.innerHTML=S.classes.length?S.classes.map(function(x){return '<option value="'+x.id+'"'+(x.id===ui.classId?' selected':'')+'>'+esc(x.name)+' — '+esc(x.subject)+'</option>'}).join(''):'<option>No classes</option>';
  sel.disabled=!S.classes.length;
  $('#view').innerHTML=({dashboard:dashboard,mark:markView,students:studentsView,reports:reportsView})[v]();
  if(v==='dashboard')drawChart();
  if(v==='mark')markDraw();
  document.title='Attendance Register';
}
function route(){var h=location.hash.slice(1);ui.view=TITLES[h]?h:'dashboard';render()}
window.addEventListener('hashchange',route);
window.addEventListener('resize',function(){if(ui.view==='dashboard')drawChart()});

/* ---------- events ---------- */
document.addEventListener('click',function(e){
  var t=e.target;
  if(t.closest('[data-close]')){closeModal();return}
  var b;
  if((b=t.closest('.sg'))){var row=b.closest('.row');setStatus(row.dataset.sid,b.dataset.k);var sid=row.dataset.sid;markDraw();var r=$('[data-sid="'+sid+'"]');if(r)r.focus({preventScroll:true});return}
  if((b=t.closest('[data-open]'))){ui.date=b.dataset.open;location.hash='#mark';return}
  if(t.closest('[data-today]')){ui.date=todayStr();return}
  if((b=t.closest('[data-edit]'))){studentForm(S.students.filter(function(s){return s.id===b.dataset.edit})[0]);return}
  if((b=t.closest('[data-del]'))){var s=S.students.filter(function(x){return x.id===b.dataset.del})[0];
    confirmBox('Remove '+s.name+'?','This also deletes their attendance records for '+esc(curClass().name)+'. This cannot be undone.','Remove student',function(){
      S.students=S.students.filter(function(x){return x.id!==s.id});for(var d in S.records[s.classId]){delete S.records[s.classId][d][s.id];if(!Object.keys(S.records[s.classId][d]).length)delete S.records[s.classId][d]}
      save();render();toast('Student removed')},true);return}
  if(!(b=t.closest('[data-act]')))return;
  var a=b.dataset.act,c=curClass(),today=todayStr();
  if(a==='newclass')classForm();
  else if(a==='addstudent')studentForm();
  else if(a==='prev'){ui.date=stepDay(ui.date,-1);render()}
  else if(a==='next'){var n=stepDay(ui.date,1);ui.date=n>today?today:n;render()}
  else if(a==='today'){ui.date=today;render()}
  else if(a==='allp'){studentsOf(c.id).forEach(function(s){S.records[c.id]=S.records[c.id]||{};(S.records[c.id][ui.date]=S.records[c.id][ui.date]||{})[s.id]='P'});save();markDraw();toast('Everyone marked present')}
  else if(a==='clearday'){
    if(b.dataset.armed){delete S.records[c.id][ui.date];save();markDraw();toast('Day cleared')}
    else{b.dataset.armed='1';b.textContent='Click again to confirm';setTimeout(function(){if(b.isConnected){delete b.dataset.armed;b.textContent='Clear day'}},3000)}}
  else if(a==='pm'||a==='nm'){var p=ui.month.split('-').map(Number),d=new Date(p[0],p[1]-1+(a==='pm'?-1:1),1);ui.month=d.getFullYear()+'-'+pad(d.getMonth()+1);render()}
  else if(a==='csv')copyText(csv(),'CSV copied. Paste it into Excel or Google Sheets.');
  else if(a==='wipe')confirmBox(S.settings.sample?'Clear sample data?':'Delete all data?','All classes, students and attendance records will be removed from this browser. This cannot be undone.',S.settings.sample?'Clear sample data':'Delete everything',function(){S=emptyState();ui.classId=null;save();render();toast('Data cleared')},true);
  else if(a==='loadsample')confirmBox('Load sample data?','This replaces everything currently stored with sample classes and students.','Load sample',function(){S=seed();ui.classId=S.classes[0].id;save();render();toast('Sample data loaded')});
});
document.addEventListener('input',function(e){
  if(e.target.id==='q'){ui.q=e.target.value;markDraw()}
});
document.addEventListener('change',function(e){
  var t=e.target;
  if(t.id==='classSel'){ui.classId=t.value;render()}
  else if(t.id==='dt'){if(t.value&&t.value<=todayStr()){ui.date=t.value}render()}
  else if(t.id==='thr'){var v=Math.max(1,Math.min(99,parseInt(t.value,10)||75));S.settings.threshold=v;save();render()}
});
$('#newClass').addEventListener('click',classForm);
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'&&!$('#modal-root').hidden){closeModal();return}
  var row=e.target.closest&&e.target.closest('.row');
  if(!row||e.target!==row||e.ctrlKey||e.metaKey||e.altKey)return;
  var k=e.key.toUpperCase(),sid=row.dataset.sid;
  if(KEYS.indexOf(k)>=0){e.preventDefault();setStatus(sid,k);markDraw();var nx=$('[data-sid="'+sid+'"]');var next=nx&&nx.nextElementSibling;(next||nx).focus();if(next)next.scrollIntoView({block:'nearest'})}
  else if(e.key==='Backspace'||e.key==='Delete'){e.preventDefault();setStatus(sid,null);markDraw();var r=$('[data-sid="'+sid+'"]');if(r)r.focus()}
  else if(e.key==='ArrowDown'&&row.nextElementSibling){e.preventDefault();row.nextElementSibling.focus()}
  else if(e.key==='ArrowUp'&&row.previousElementSibling){e.preventDefault();row.previousElementSibling.focus()}
});
route();
})();
