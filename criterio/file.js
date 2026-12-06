async function extractText(file) {
  const ext=file.name.split('.').pop().toLowerCase();
  if(ext==='txt') return file.text();
  if(ext==='docx'){
    const zip=await JSZip.loadAsync(file);
    const entry=zip.file('word/document.xml');
    if(!entry) throw Error('Documento Word inválido.');
    const xml=new DOMParser().parseFromString(await entry.async('string'),'application/xml');
    return Array.from(xml.getElementsByTagNameNS('*','p'),p=>Array.from(p.getElementsByTagNameNS('*','t'),t=>t.textContent).join('')).join('\n');
  }
  const pdfjs=await import('./vendor/pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc='./vendor/pdf.worker.min.mjs';
  const doc=await pdfjs.getDocument({data:await file.arrayBuffer(),isEvalSupported:false}).promise;
  try{
    const pages=[];
    for(let n=1;n<=doc.numPages;n++){
      const page=await doc.getPage(n), content=await page.getTextContent();
      pages.push(content.items.map(item=>(item.str||'')+(item.hasEOL?'\n':' ')).join('').trim());
    }
    return pages.join('\n\n');
  }finally{await doc.destroy()}
}
async function originalFile(mode,id,file){
  const db=await new Promise((resolve,reject)=>{
    const request=indexedDB.open('criterio-documentos',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('originales');
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('originales',mode), store=tx.objectStore('originales');
    const req=file?store.put(file,id):store.get(id);
    tx.oncomplete=()=>{db.close();resolve(req.result)};
    tx.onabort=()=>{db.close();reject(tx.error)};
  });
}
