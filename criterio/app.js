const elements=[
['§','Competencia','Autoridad y habilitación normativa','¿La norma habilita a quien decide por materia, territorio y tiempo? Si interviene un delegado, identifica el acto de delegación y su alcance.','Falta de competencia · art. 137'],
['≡','Forma y procedimiento','Etapas y formalidades exigibles','Contrasta la secuencia del expediente con el trámite general o especial aplicable. ¿Constan los conceptos, consultas y formalidades exigidos para este acto?','Expedición irregular · arts. 34 y 137'],
['⚖','Audiencia y defensa','Participación y contradicción','¿Quién podía resultar afectado y qué oportunidad tuvo para intervenir, aportar y controvertir pruebas antes de la decisión, según el régimen aplicable?','Desconocimiento del derecho de audiencia y defensa · arts. 3, 40 y 137'],
['¶','Motivos y motivación','Hechos, pruebas y razones jurídicas','¿Qué hechos se tienen por probados? Contrasta cada hecho determinante con su soporte y explica cómo satisface el supuesto de la norma invocada.','Falsa motivación o expedición irregular, según el defecto · arts. 42 y 137'],
['◇','Objeto y contenido','Correspondencia con la parte resolutiva','Contrasta cada orden con los considerandos. ¿La medida es jurídicamente admisible, precisa y realizable? ¿Resuelve las peticiones oportunamente planteadas que corresponda decidir?','Infracción de las normas de fundamento · arts. 42 y 137'],
['◎','Finalidad','Fin legal y adecuación de la medida','¿Qué fin persigue la norma habilitante? Explica cómo la medida lo realiza. Si es discrecional, contrasta su intensidad con los hechos que la justifican.','Desviación de las atribuciones · arts. 44 y 137']
];
const states=['Pendiente','Coherente','Por ajustar','Crítico'];
const colors=['#94a29b','#448157','#c68d20','#b84e41'];
const key='criterio-review-v1';
const fresh=()=>({includeHearing:false,title:'',body:'',regime:'',checks:elements.map(()=>({status:0,note:'',action:''}))});
let data=fresh();
try{const previous=JSON.parse(localStorage.getItem(key));if(previous?.checks?.length===elements.length)data=previous}catch{}
// Earlier saved reviews included all six elements.
if(data.includeHearing===undefined)data.includeHearing=Boolean(data.body);
const included=i=>i!==hearingIndex||data.includeHearing;
const activeChecks=()=>data.checks.filter((_,i)=>included(i));
const $=id=>document.getElementById(id);
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const badge=n=>'<span class="badge s'+n+'">'+states[n]+'</span>';
function summary(){const values=[...activeChecks().map(c=>c.status),testResult(data.test)];return values.includes(3)?3:values.includes(2)?2:values.includes(0)?0:1}
function draw(){
 $('test').textContent=data.evaluated?'Ver resultado automático':'Evaluar acto y ductilidad';
 $('hearing').checked=data.includeHearing;
 $('run').disabled=!data.body.trim();
 $('run').textContent=data.evaluated?'Evaluación realizada':'Iniciar evaluación';
 if(data.evaluated)$('run').disabled=true;
 $('runState').textContent=data.evaluated?'Evaluación textual completada. Abre un elemento para revisar sus pasajes y ajustar el hallazgo.':data.body.trim()?'Acto listo para evaluar.':'Carga el archivo o registra el texto para iniciar la evaluación.';
 const n=summary();$('testStatus').innerHTML=data.test?.scope==='na'?'Inaplicabilidad justificada':badge(testResult(data.test));$('cases').innerHTML=precedents;
 $('filename').textContent=data.file?.name||'PDF, Word (.docx) o texto (.txt) · hasta 20 MB';$('download').hidden=!data.file;
 $('count').textContent=activeChecks().filter(c=>c.status).length+' de '+activeChecks().length+' elementos';
 $('edit').textContent=data.title?'Editar acto · '+data.title:'Registrar acto';
 $('signal').innerHTML=badge(n)+'<p>'+['Hay aspectos pendientes de contraste. Consulta los hallazgos y el alcance del test.','Los elementos incluidos tienen valoración favorable y se ha resuelto el test de ductilidad.','Hay observaciones que requieren ajuste o verificación adicional.','Existe al menos un hallazgo crítico que requiere atención prioritaria.'][n]+'</p>';
 $('legend').innerHTML=[3,2,1,0].map(i=>'<div><span class="dot" style="background:'+colors[i]+'"></span>'+states[i]+'<b>'+(activeChecks().filter(c=>c.status===i).length+Number(testResult(data.test)===i))+'</b></div>').join('');
 $('rows').innerHTML=elements.map(([icon,name,sub],i)=>!included(i)?'':'<button class="row" data-i="'+i+'"><span class="tile" aria-hidden="true">'+icon+'</span><span><b>'+name+'</b><small>'+sub+'</small></span>'+badge(data.checks[i].status)+'</button>').join('');
}
const field=(id,label,v='',required=false)=>'<label for="'+id+'">'+label+'</label><textarea id="'+id+'" '+(required?'required':'')+'>'+escape(v)+'</textarea>';
const actions='<div class="actions"><button type="button" class="secondary" id="close">Cancelar</button><button>Guardar</button></div>';
function show(html,save){$('form').onchange=null;$('form').innerHTML=html;$('modal').showModal();$('close').onclick=()=>$('modal').close();$('form').onsubmit=async e=>{e.preventDefault();if(!save)return;try{await save()}catch{alert('No se pudo conservar el archivo. Revisa el espacio disponible y vuelve a guardar.');return}try{localStorage.setItem(key,JSON.stringify(data))}catch{alert('El navegador no permitió guardar los cambios. Puedes imprimir el informe antes de salir.')}draw();$('modal').close();if(afterSave){const next=afterSave;afterSave=null;next()}}}
let afterSave=null;
function edit(next,choose=false){
 let pendingFile=null,reading=false,runOnSave=false;
 show('<h2>Proyecto de acto</h2><label for="uploadFile">Archivo del acto</label><input id="uploadFile" type="file" accept=".pdf,.docx,.txt"><p id="readStatus" class="note" role="status">'+escape(data.file?.name||'El archivo se procesa en este navegador. Verifica el texto antes de guardar.')+'</p><label for="title">Identificación del acto</label><input required id="title" maxlength="150" value="'+escape(data.title)+'">'+field('regime','Normativa general o especial aplicable',data.regime)+field('body','Texto del proyecto',data.body,true)+'<label class="scopeSwitch"><input type="checkbox" id="hearingDraft"> Incluir audiencia y defensa en esta evaluación</label><p class="note">Cambiar el texto, el archivo o la normativa deja las valoraciones pendientes de revisión.</p>'+actions,async()=>{
   if(reading)throw Error();
   let file=data.file;
   if(pendingFile){
     const id=crypto.randomUUID();
     await originalFile('readwrite',id,pendingFile);
     file={id,name:pendingFile.name};
   }
   if(pendingFile||data.body!==$('body').value||data.regime!==$('regime').value){
     data.evaluated=false; delete data.automatic; data.checks.forEach(c=>c.status=0);
     delete data.test;
   }
   setScope($('hearingDraft').checked);
   Object.assign(data,{file,title:$('title').value,regime:$('regime').value,body:$('body').value});
   if(runOnSave)afterSave=startEvaluation;else if(next!==undefined)afterSave=()=>next==='test'?openTest():review(next);
 });
 $('hearingDraft').checked=data.includeHearing;
 const input=$('uploadFile'),save=$('form').querySelector('button:not([type])');
 const runNow=document.createElement('button');
 runNow.type='submit';runNow.textContent='Iniciar evaluación';save.after(runNow);
 const sync=()=>{runNow.disabled=reading||!$('body').value.trim()||(data.evaluated&&!pendingFile&&$('body').value===data.body&&$('regime').value===data.regime&&$('hearingDraft').checked===data.includeHearing)};
 $('hearingDraft').onchange=sync;$('body').oninput=sync;$('regime').oninput=sync;sync();
 runNow.onclick=()=>{runOnSave=true};save.onclick=()=>{runOnSave=false};
 input.onchange=async()=>{
   const f=input.files[0];if(!f)return;
   if(f.size>20*1024*1024||!/[.](pdf|docx|txt)$/i.test(f.name)){$('readStatus').textContent='Selecciona un PDF, DOCX o TXT de hasta 20 MB.';input.value='';return}
   reading=true;sync();input.disabled=save.disabled=true;$('readStatus').textContent='Leyendo el documento…';
   let content='';
   try{content=(await extractText(f)).trim()}catch{}
   if(!input.isConnected)return;
   if(data.file&&data.file.name!==f.name)$('hearingDraft').checked=false;
   pendingFile=f;$('body').value=content;
   if(!data.title||$('title').value===data.title)$('title').value=f.name.replace(/\.[^.]+$/,'').slice(0,150);
   $('readStatus').textContent=content?'Texto importado. Verifica su contenido antes de guardar.':'El archivo se puede adjuntar. Pega la transcripción para evaluarlo (por ejemplo, si es un PDF escaneado).';
   reading=false;input.disabled=save.disabled=false;sync();
 };
 if(choose)input.click();
}
$('attach').onclick=()=>edit(undefined,true);
$('download').onclick=async()=>{try{const file=await originalFile('readonly',data.file.id);if(!file)throw Error();const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}catch{alert('El original no está disponible en este navegador. Puedes volver a cargarlo.')}};
$('test').onclick=openTest;
function review(i){if(!data.title)return edit(i);const c=data.checks[i],item=elements[i];show('<h2>'+item[1]+'</h2><p>'+item[3]+'</p><p class="note">'+item[4]+' del CPACA.</p>'+([0,4].includes(i)?'<details><summary>Jurisprudencia de contraste</summary>'+precedents+'</details>':'')+'<details><summary>Consultar el proyecto</summary><p class="memo">'+escape(data.regime)+'</p><p class="memo">'+escape(data.body)+'</p></details><label for="status">Valoración</label><select id="status">'+states.map((v,j)=>'<option value="'+j+'" '+(c.status===j?'selected':'')+'>'+v+'</option>').join('')+'</select>'+field('evidence','Fundamento de la valoración',c.note)+ '<small>Cita el artículo del proyecto, la norma o la pieza del expediente que sustenta tu lectura.</small>'+field('action','Ajuste o verificación requerida',c.action)+actions,()=>{data.checks[i]={status:Number($('status').value),note:$('evidence').value,action:$('action').value}});function required(){$('evidence').required=+$('status').value>0;$('action').required=+$('status').value>=2}$('status').onchange=required;required()}
function setScope(value){
 if(data.includeHearing===value)return;
 data.includeHearing=value;data.evaluated=false;delete data.automatic;
}
$('hearing').onchange=()=>{
 setScope($('hearing').checked);
 try{localStorage.setItem(key,JSON.stringify(data))}catch{alert('La selección solo estará disponible durante esta sesión.')}
 draw();
};
function startEvaluation(){
 if(!data.body.trim()||data.evaluated)return;
 const result=evaluateAct(data.body,data.includeHearing);
 // Keep documented human decisions for the current text. Show the complete automated reading separately.
 data.automatic=result;
 data.checks=data.checks.map((current,i)=>!included(i)||current.status?current:{...result.checks[i]});
 if(!data.test?.manual)data.test={...result.test,answers:[...result.test.answers]};
 data.evaluated=true;
 try{localStorage.setItem(key,JSON.stringify(data))}catch{alert('La evaluación está disponible para imprimir. El navegador no pudo conservarla.')}
 draw();$('report').click();
}
$('run').onclick=startEvaluation;
$('edit').onclick=()=>edit();$('rows').onclick=e=>{const row=e.target.closest('[data-i]');if(row)review(Number(row.dataset.i))};
$('report').onclick=()=>{show('<h2>Informe de revisión preventiva</h2><h3>'+escape(data.title||'Acto pendiente de registro')+'</h3>'+badge(summary())+(data.evaluated?'<p>Lectura automática mediante reglas textuales. El verde indica que se localizaron los componentes buscados. La suficiencia jurídica requiere contrastar las fuentes y el expediente.</p>':'')+'<p>'+escape($('count').textContent)+'</p><p>'+(data.includeHearing?'Audiencia y defensa incluida.':'Audiencia y defensa excluida del alcance de esta revisión.')+'</p>'+testReport()+'<h2>Matriz de coherencia</h2><p class="memo">'+escape(data.regime)+'</p>'+elements.map((el,i)=>{if(!included(i))return '';const c=data.checks[i];return '<section class="entry"><h3>'+el[1]+' '+badge(c.status)+'</h3><p class="note">'+el[4]+'</p><p class="memo">'+escape(c.note||'Sin valoración documentada.')+'</p>'+(c.action?'<p class="memo"><b>Ajuste propuesto</b> · '+escape(c.action)+'</p>':'')+'</section>'}).join('')+(data.evaluated&&data.automatic?'<details><summary>Lectura automática original</summary>'+data.automatic.checks.map((c,i)=>!included(i)||!c?'':'<h3>'+elements[i][1]+' '+badge(c.status)+'</h3><p class="memo">'+escape(c.note)+'</p>').join('')+'<h3>'+testTitle+'</h3><p class="memo">'+escape(data.automatic.test.note)+'</p></details>':'')+'<div class="actions"><button id="close" type="button" class="secondary">Cerrar</button><button id="print" type="button">Imprimir informe</button></div>');$('print').onclick=()=>window.print()};
// Refresh earlier completed evaluations from their saved text on first load.
if(data.evaluated&&data.body.trim()&&data.automatic?.test?.version!==2){
 const previous=data.automatic?.test;
 const updated=screenInstruction(passages(data.body));
 if(data.test&&previous&&JSON.stringify(data.test)!==JSON.stringify(previous))data.test.manual=true;
 if(!data.test?.manual)data.test={...updated,answers:[...updated.answers]};
 if(!data.automatic)data.automatic=evaluateAct(data.body,data.includeHearing);
 data.automatic.test=updated;
 try{localStorage.setItem(key,JSON.stringify(data))}catch{}
}
draw();
