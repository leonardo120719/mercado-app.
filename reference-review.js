(function(global){
"use strict";
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function review(ebook){
 return new Promise(function(resolve,reject){
  var engine=global.PBScriptureRefs;if(!engine){reject(Error("O reconhecedor de referências não carregou. Atualize o aplicativo."));return;}
  var root=document.createElement("div"),previous=document.activeElement,analysis=null,fallback="",running=false,closed=false;
  root.className="modal-backdrop";root.style.zIndex="1900";
  var suggestion=engine.suggestion(ebook.title);
  root.innerHTML='<section class="modal" role="dialog" aria-modal="true" aria-labelledby="pb-ref-review-title" style="width:min(860px,96vw);max-height:88dvh;overflow:auto;padding:20px"><h2 id="pb-ref-review-title">Conectar livro à Bíblia</h2><p><strong>'+esc(ebook.title||"Livro importado")+'</strong></p><p class="feature-note">As passagens dos títulos orientam a seção. As referências dentro dos parágrafos criam vínculos de citação. Confira o resultado antes de instalar; o livro completo é preservado.</p><label for="pb-ref-main">Passagem principal para partes sem título bíblico</label><input id="pb-ref-main" class="field" placeholder="Ex.: Lucas 15:11–32" maxlength="250"><div class="btn-row" style="display:flex;flex-wrap:wrap;gap:7px;margin:10px 0"><button type="button" class="btn" data-ref-review="apply">Aplicar passagem</button>'+(suggestion?'<button type="button" class="btn" data-ref-review="suggest">Usar sugestão: '+esc(suggestion)+'</button>':'')+'</div>'+(suggestion?'<p class="feature-note">Sugestão pelo título: confirme que essa é a passagem principal do livro antes de usar.</p>':'')+'<label style="display:block;margin:12px 0"><input id="pb-ref-support" type="checkbox" checked> Incluir citações de apoio nos versículos citados</label><label style="display:block;margin:12px 0"><input id="pb-ref-themes" type="checkbox"> Usar sugestões de passagens pelos títulos das parábolas (confira a amostra)</label><p id="pb-ref-status" role="status" aria-live="polite">Reconhecendo referências…</p><div id="pb-ref-examples" style="max-height:38dvh;overflow:auto"></div><div class="btn-row" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:16px"><button type="button" class="btn primary" data-ref-review="install" disabled>Instalar livro e comentários</button><button type="button" class="btn" data-ref-review="book">Salvar somente como livro</button><button type="button" class="btn" data-ref-review="cancel">Cancelar</button></div></section>';
  function finish(value){closed=true;root.remove();if(previous&&previous.isConnected&&previous.focus)previous.focus({preventScroll:true});resolve(value);}
  async function analyze(){
   if(running)return;var input=root.querySelector("#pb-ref-main"),status=root.querySelector("#pb-ref-status"),button=root.querySelector('[data-ref-review="install"]');
   var value=input.value.trim();if(value&&!engine.find(value).length){status.textContent="A passagem não foi reconhecida ou contém capítulo/versículo inválido. Use, por exemplo, Lucas 15:11–32.";return;}
   running=true;button.disabled=true;status.textContent="Reconhecendo referências…";
   await new Promise(function(r){setTimeout(r,0);});if(closed){running=false;return;}
   try{
    analysis=engine.analyze(ebook.sections,{title:ebook.title,fallback:value,support:root.querySelector("#pb-ref-support").checked,themes:root.querySelector("#pb-ref-themes").checked});fallback=value;
    var report=analysis.report;status.textContent=report.linkedBlocks+" de "+report.blocks+" parágrafos vinculados; "+report.unlinkedBlocks+" sem ligação. "+report.links+" trechos de comentário. As partes sem ligação continuam no livro completo.";
    root.querySelector("#pb-ref-examples").innerHTML=report.examples.length?'<p class="feature-note">Amostra das primeiras '+report.examples.length+' associações reconhecidas:</p>'+report.examples.map(function(x){return '<article style="padding:10px 0;border-bottom:1px solid #bccbd2"><strong>'+esc(x.section)+'</strong><p>'+x.targets.map(function(t){return esc(t.reference)+" · "+esc(t.kind)+" ("+esc(t.method)+")";}).join("<br>")+'</p><small>'+esc(x.text)+'</small></article>';}).join(""):'<p>Nenhuma referência segura foi encontrada. Você pode informar a passagem principal ou salvar como livro.</p>';
    button.disabled=!analysis.rows.length;
   }catch(error){status.textContent="Não foi possível reconhecer: "+error.message;analysis=null;}finally{running=false;}
  }
  root.addEventListener("click",function(event){var button=event.target.closest("[data-ref-review]");if(!button)return;var action=button.dataset.refReview;
   if(action==="cancel"){finish(null);return;}if(action==="book"){finish({kind:"ebook",analysis:null});return;}
   if(action==="suggest"){root.querySelector("#pb-ref-main").value=suggestion;analyze();return;}
   if(action==="apply"){analyze();return;}
   if(action==="install"&&analysis&&analysis.rows.length&&!running){if(root.querySelector("#pb-ref-main").value.trim()!==fallback){root.querySelector("#pb-ref-status").textContent="Aplique a passagem digitada para revisar as novas associações.";return;}finish({kind:"commentary",analysis:analysis});}
  });
  root.querySelector("#pb-ref-support").addEventListener("change",analyze);root.querySelector("#pb-ref-themes").addEventListener("change",analyze);
  root.querySelector("#pb-ref-main").addEventListener("input",function(){root.querySelector('[data-ref-review="install"]').disabled=true;});
  root.addEventListener("keydown",function(event){if(event.key==="Escape"){event.preventDefault();finish(null);return;}if(event.key!=="Tab")return;var fields=Array.from(root.querySelectorAll("button:not(:disabled),input")),first=fields[0],last=fields[fields.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}});
  document.body.appendChild(root);root.querySelector("#pb-ref-main").focus();analyze();
 });
}
global.PBReferenceReview={open:review};
})(window);
