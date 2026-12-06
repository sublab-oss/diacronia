const phases=[
 ['Uso de la reserva de instrucción','Identifica quién imparte la instrucción, a quién se dirige y qué disposición interpreta. ¿Qué habilita a la autoridad para orientar a esos destinatarios?'],
 ['Agregación normativa','Compara el texto superior con la cláusula revisada. ¿Aparece un supuesto de hecho, un requisito o una consecuencia jurídica que la norma de origen no prevé?'],
 ['Exclusión del control de legalidad','¿La forma de guía, protocolo o circular permite adoptar una decisión material eludiendo el procedimiento, la participación o los controles que corresponderían? Precisa cuáles.'],
 ['Mutación normativa','¿La instrucción altera en la práctica una competencia legal, la autonomía territorial o la posición jurídica de sus destinatarios? Identifica la regla desplazada y el efecto concreto.']
];
const doctrine='<a href="https://doi.org/10.17081/just.28.44.6315" target="_blank" rel="noopener">Duarte Molina (2023), pp. 31–32 · aplicación del test de Sánchez Pérez (2012)</a>';
const precedents='<p><b>Circulares y efectos jurídicos.</b> En la sentencia del expediente 6375 (2001), la Sección Primera distingue la orientación interna de la circular que incorpora una decisión. Identifica qué cambia para el destinatario al aplicar la cláusula. <a href="https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=11660" target="_blank" rel="noopener">Leer sentencia</a></p><p><b>Un plazo creado por circular.</b> La Sección Tercera suspendió provisionalmente el aparte que fijaba cuatro meses para ciertos contratos de prestación de servicios. Contrasta el plazo, requisito o prohibición del proyecto con la atribución legal invocada. <a href="https://normograma.mintic.gov.co/mintic/compilacion/docs/11001-03-24-000-2023-00008-00(69539)_20231123.htm" target="_blank" rel="noopener">Leer auto de 23 de noviembre de 2023 · exp. 69539</a></p>';
const testTitle='Test de ductilidad normativa';
function testResult(test){
 if(!test?.scope)return 0;
 if(test.scope==='na')return 1;
 const a=test.answers.map(Number);
 return a.includes(3)?3:a.includes(2)?2:a.includes(0)?0:1;
}
function testReport(){
 const automatic=data.automatic?.test;
 if(data.evaluated&&automatic?.steps){
  const rows=automatic.steps.map((s,i)=>'<section class="entry"><h4>'+phases[i][0]+'</h4><span class="badge s'+automatic.answers[i]+'">'+escape(s.label)+'</span><p>'+escape(s.message)+'</p>'+(s.citation?'<blockquote>'+escape(s.citation)+'</blockquote>':'')+'</section>').join('');
  return '<section class="entry"><h3>'+testTitle+'</h3><p><b>Resultado automático · 4 pasos examinados</b></p>'+rows+'<p>'+escape(automatic.action)+'</p>'+doctrine+(data.test?.manual?'<details><summary>Valoración del revisor</summary><p class="memo">'+escape(data.test.note)+'</p><p>'+escape(data.test.action)+'</p></details>':'')+'</section>';
 }
 const t=data.test;
 return '<section class="entry"><h3>'+testTitle+' '+badge(testResult(t))+'</h3>'+(t?.scope==='na'?'Inaplicabilidad justificada.':t?.scope==='yes'?phases.map(([name],i)=>'<p>'+name+' · '+states[t.answers[i]]+'</p>').join(''):data.evaluated?'Test ejecutado. Aplicabilidad pendiente de contraste.':'Pendiente de revisión.')+'<p class="memo">'+escape(t?.note||'')+'</p><p class="memo">'+escape(t?.action||'')+'</p>'+doctrine+'</section>';
}
function openTest(){
 if(!data.evaluated&&data.body.trim()){startEvaluation();return}
 if(data.evaluated){
  show(testReport()+'<div class="actions"><button id="close" type="button">Cerrar</button><button id="adjust" type="button">Añadir valoración del revisor</button></div>');
  $('adjust').onclick=()=>{$('modal').close();editTest()};
  return;
 }
 if(!data.body.trim())return edit('test');
}
function editTest(){
 if(!data.title)return edit('test');
 const t=data.test||{answers:[0,0,0,0]};
 show('<h2>'+testTitle+'</h2><p>Examina las instrucciones que el acto expide, incorpora o utiliza como fundamento.</p>'+doctrine+'<details><summary>Consultar el proyecto</summary><p class="memo">'+escape(data.body)+'</p></details><details><summary>Contrastar con el Consejo de Estado</summary>'+precedents+'</details><label for="scope">¿El proyecto utiliza una instrucción administrativa?</label><select id="scope"><option value="">Pendiente de determinar</option><option value="yes">Sí, aplicar los cuatro pasos</option><option value="na">No aplica al proyecto</option></select><div id="phases">'+phases.map(([name,prompt],i)=>'<label for="ph'+i+'">'+(i+1)+'. '+name+'</label><p>'+prompt+'</p><select id="ph'+i+'">'+states.map((s,n)=>'<option value="'+n+'" '+(t.answers[i]===n?'selected':'')+'>'+s+'</option>').join('')+'</select>').join('')+'</div>'+field('basis','Cláusula, norma de contraste y fundamento de la conclusión',t.note)+field('repair','Ajuste propuesto',t.action)+actions,()=>{
   data.test={manual:true,scope:$('scope').value,answers:phases.map((_,i)=>+$('ph'+i).value),note:$('basis').value,action:$('repair').value};
 });
 $('scope').value=t.scope||'';
 function configure(){const scope=$('scope').value;$('phases').hidden=scope!=='yes';$('basis').required=!!scope;$('repair').required=scope==='yes'&&phases.some((_,i)=>+$('ph'+i).value>1)}
 $('form').onchange=configure;configure();
}
