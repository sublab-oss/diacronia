/* Local, reproducible textual screening. Every quotation comes from the imported text. */
function normalized(s){
 return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
}
function passages(text){
 return (text.match(/[^\n.!?]+(?:[.!?]+|$)?/g)||[]).map(s=>s.trim()).filter(Boolean)
   .flatMap(s=>s.match(/.{1,450}(?:\s+|$)|.{1,450}/g)||[])
   .map((s,i)=>({raw:s.trim(),key:normalized(s),n:i+1}));
}
const legalReference=/\b(?:ley|decreto|acuerdo|ordenanza|resolucion|constitucion)\s+(?:(?:no|numero)\.?\s*)?(?:\d|politica)/;
const authority=/\b(alcald[ei]|gobernador|director|directora|secretari[oa]|ministr[oa]|concejo|asamblea|superintendente|junta|rector|presidente)\b/;
const attribution=/\b(facultad|atribuci|competenc|delegaci|delegad|confiere|conferida|otorgada)/;
const evidence=/\b(informe|dictamen|certificad|certificaci|acta|inspeccion|prueba|expediente|visita tecnica)/;
const operation=/\b(ordenar|ordenase|ordena|conceder|concede|negar|niega|autorizar|autoriza|imponer|impone|adoptar|adopta|convocar|convoca|suspender|suspende|designar|designa|reconocer|reconoce|establecer|establece|disponer|dispone|declarar|declara|aprobar|aprueba)\b/;
const purpose=/\b(con el (fin|objeto|proposito) de|con la finalidad de|para (garantizar|proteger|preservar|asegurar|promover|salvaguardar))/;
const rules=[
 {signals:[[authority,'autoridad emisora'],[attribution,'atribución invocada'],[legalReference,'fuente identificable']],action:'Verifica el artículo habilitante y sus límites materiales, territoriales y temporales. Si hay delegación, coteja su vigencia.'},
 {signals:[[/\b(inicio|inici[oó]|apertura|solicitud|radicad|radicacion)/,'inicio del trámite'],[/\b(concepto|consulta|traslado|publicacion|acta|informe|visita|requerimiento)/,'actuación previa documentada']],action:'Reconstruye las etapas exigidas por el régimen específico y verifica fechas, soportes y orden en el expediente.'},
 {signals:[[/\b(traslado|descargos|audiencia|contradiccion|alegatos|intervino|intervinieron)/,'oportunidad de intervención'],[/\b(present[oó]|aport[oó]|contesto|notifico|venci[oó]|compareci[oó]|se corrio traslado|se concedio traslado)/,'ejercicio o concesión de esa oportunidad']],action:'Determina quién debía intervenir y coteja la comunicación, su fecha y el término efectivamente concedido antes de decidir.'},
 {signals:[[evidence,'soporte probatorio'],[legalReference,'premisa jurídica'],[/\b(se (acredito|constato|verifico|establecio|comprobo)|quedo (demostrado|acreditado)|se desprende|por (ello|tanto)|en consecuencia)/,'enlace argumentativo']],action:'Relaciona cada hecho determinante con una prueba concreta y explica por qué satisface el supuesto de la norma aplicada.'},
 {signals:[[operation,'decisión material'],[/\b(resuelve|decreta|acuerda|articulo (primero|1)|parte resolutiva)/,'ubicación de la decisión']],action:'Contrasta sujeto, objeto, plazo y alcance de cada orden con los motivos expresados y las solicitudes que correspondía resolver.'},
 {signals:[[purpose,'fin explícito'],[operation,'medida adoptada']],action:'Contrasta el fin declarado con la norma habilitante y explica cómo la medida lo realiza a la luz de los hechos.'}
];
function cite(p){return 'Pasaje '+p.n+' · «'+p.raw+'»'}
function screenElement(list,rule){
 const found=[],missing=[],quotes=new Set();
 for(const [pattern,label] of rule.signals){
   const hit=list.find(p=>pattern.test(p.key));
   if(hit){found.push(label);quotes.add(cite(hit))}else missing.push(label);
 }
 const status=missing.length?2:1;
 const note=[found.length?'El texto contiene indicios de '+found.join(', ')+'.':'',
   missing.length?'Falta corroborar en el texto o en el expediente: '+missing.join(', ')+'.':'Los componentes textuales buscados están identificados. Contrasta su suficiencia con el expediente.',
   ...quotes].filter(Boolean).join('\n\n');
 return {status,note,action:rule.action};
}
function screenInstruction(list){
 const instrument=/\b(circular(?:es)?|directiva(?:s)?|instruccion(?:es)?|protocolo(?:s)?|lineamiento(?:s)?|manual(?:es)?|guia(?:s)?)\b/;
 const head=list.slice(0,5).find(p=>/^(?:proyecto de (?:la )?)?(circular|directiva|instruccion|protocolo|lineamiento|manual|guia)\b/.test(p.key));
 const mentions=list.filter(p=>instrument.test(p.key));
 const clauses=list;
 const implicit=list.find(p=>/\b(se (instruye|imparten pautas|orienta a)|impartir (ordenes|pautas)|para todas las dependencias|los funcionarios (deberan|aplicaran)|directrices (para|de obligatorio))\b/.test(p.key));
 const signal=head||implicit||mentions[0];
 const imper=/\b(debera[n]?|obligatori[oa]s?|se exige|se exigira|se prohibe|queda prohibido|se sancionara|unicamente|solo podran)/;
 const controls=/\b(sin (?:necesidad de )?(?:consulta|publicacion|participacion|revision|control)|no (?:sera|estara) sujet[oa] a control|se (?:omite|prescinde de) (?:la |el )?(?:consulta|control|publicacion))/;
 const mutation=/\b(se (?:modifica|sustituye|deroga|transfiere)|asumira la competencia|perdera la competencia|se reasigna)/;
 const internal=clauses.find(p=>/\b(orienta|recomienda|aclara|informa|interpreta)/.test(p.key));
 const mandate=clauses.find(p=>imper.test(p.key));
 const bypass=clauses.find(p=>controls.test(p.key));
 const change=clauses.find(p=>mutation.test(p.key));
 const sufficient=list.some(p=>p.key.split(/\s+/).length>=6);
 const neutral=sufficient?1:2;
 const indicators=[signal,mandate,bypass,change];
 const answers=[signal?(internal&&!mandate?1:2):neutral,mandate?2:neutral,bypass?(signal?3:2):neutral,change?2:neutral];
 const observations=[
  signal?(head?'El encabezado identifica un instrumento de instrucción.':implicit?'La cláusula orienta o dirige la actuación de otros destinatarios.':'El acto menciona un instrumento de instrucción. Su sola cita no demuestra que lo incorpore.'):'Sin indicios textuales de que se impartan o incorporen instrucciones.',
  mandate?'Se identifica un mandato. Comprobar si reproduce la norma superior o añade una carga propia.':'Sin indicios textuales de una exigencia o prohibición añadida.',
  bypass?'Se identifica una cláusula sobre la exclusión de un trámite o control. Examinar su fundamento y alcance.':'Sin indicios textuales de exclusión expresa de controles.',
  change?'El pasaje apunta a un cambio de regla o competencia. Contrastar la atribución con su fuente formal.':'Sin indicios textuales de sustitución de reglas o traslado de competencias.'
 ];
 const steps=observations.map((message,i)=>({
  label:indicators[i]?(answers[i]===3?'Alerta prioritaria':answers[i]===2?'Requiere contraste':'Orientación identificada'):sufficient?'Sin indicios textuales':'Texto insuficiente',
  message:!indicators[i]&&!sufficient?'El material legible es insuficiente para valorar este paso.':message,
  citation:indicators[i]?cite(indicators[i]):''
 }));
 const note=steps.map((step,i)=>[phases[i][0],step.label,step.message,step.citation].filter(Boolean).join('\n')).join('\n\n');
 const action=answers.some(n=>n>1)?'Contrastar los hallazgos con la norma habilitante y el expediente.':'Lectura limitada al texto aportado. Las prácticas de aplicación y los anexos pueden aportar evidencia adicional.';
 return {version:2,scope:'yes',answers,steps,note,action};

}
const hearingIndex=2;
function evaluateAct(body,includeHearing=true){
 const list=passages(body);
 const checks=rules.map((rule,i)=>i===hearingIndex&&!includeHearing?null:screenElement(list,rule));
 const split=list.findIndex(p=>/\b(resuelve|decreta|acuerda)\b/.test(p.key));
 if(split>0){
   const reasons=list.slice(0,split);
   const orders=list.slice(split);
   const pairs=[
     [/\b(procede|corresponde) (?:a )?(conceder|otorgar|autorizar)\b/, /\b(negar|denegar|se niega)\b/],
     [/\b(procede|corresponde) (?:a )?(negar|denegar)\b/, /\b(conceder|otorgar|autorizar)\b/]
   ];
   for(const [reason,order] of pairs){
     const basis=reasons.find(p=>reason.test(p.key)&&!/\bno (?:procede|corresponde)/.test(p.key));
     const decision=orders.find(p=>order.test(p.key));
     if(basis&&decision){
       checks[4]={status:2,note:'Los motivos y la decisión contienen expresiones de sentido opuesto. Comprueba si se refieren a la misma solicitud y al mismo destinatario.\n\n'+cite(basis)+'\n\n'+cite(decision),action:'Aclara si existen pretensiones distintas o corrige la divergencia entre lo motivado y lo resuelto.'};
       break;
     }
   }
 }
 return {checks,test:screenInstruction(list)};
}
