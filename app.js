(()=>{
const K='nexora_registros',$=s=>document.querySelector(s);
const load=()=>{try{return JSON.parse(localStorage.getItem(K))||[]}catch(e){return[]}};
const save=r=>{try{localStorage.setItem(K,JSON.stringify(r))}catch(e){}};
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mix=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const nota=e=>Math.max(0,100-15*e);

const EPI=[['Óculos de proteção',1],['Protetor auricular',1],['Luvas adequadas à tarefa',1],['Calçado de segurança',1],['Anel e pulseira',0],['Fone de música',0]];
const RISCOS=[['Ponto de prensagem',1,'Mãos nunca entram aqui com a máquina energizada.'],['Partes móveis',1,'Podem prender roupa, cabelo e dedos.'],['Painel energizado',1,'Exige bloqueio antes de qualquer intervenção.'],['Piso com óleo',1,'Risco de escorregão perto de zona de movimento.'],['Parede lateral',0,'Não é uma zona de risco da máquina.'],['Extintor sinalizado',0,'Equipamento de emergência, fora da zona de risco.']];
const SEQ=['Avisar o líder e parar a máquina','Desligar a chave geral','Aplicar cadeado e etiqueta de bloqueio','Testar a partida para confirmar energia zero','Executar o ajuste ou a limpeza'];
const CONQ={epi:'Protegido dos pés à cabeça',risco:'Olho clínico',seq:'Energia zero',perfeito:'Sem nenhum erro',pronto:'Operador pronto'};

function dash(){
 const r=load(),el=$('#dash');
 if(!r.length){el.innerHTML='<div class="panel"><h2>Nenhum registro ainda</h2><p>Quando um operador terminar o treino, o resultado aparece aqui.</p><a class="btn" href="/treinar">Jogar agora</a></div>';return}
 const med=Math.round(r.reduce((s,x)=>s+x.media,0)/r.length);
 el.innerHTML='<div class="grid" style="margin-bottom:20px"><div class="box"><h3>'+r.length+'</h3><p>treinos registrados</p></div><div class="box"><h3>'+med+'</h3><p>média geral</p></div><div class="box"><h3>'+r.filter(x=>x.media>=70).length+'</h3><p>operadores prontos (média 70 ou mais)</p></div></div><div class="panel scroll"><table><thead><tr><th>Operador</th><th>Data</th><th>EPI</th><th>Riscos</th><th>Bloqueio</th><th>Erros</th><th>Tempo</th><th>Situação</th></tr></thead><tbody>'+r.slice().reverse().map(x=>'<tr><td>'+esc(x.nome)+'</td><td>'+esc(x.data)+'</td><td>'+x.n[0]+'</td><td>'+x.n[1]+'</td><td>'+x.n[2]+'</td><td>'+x.erros+'</td><td>'+x.tempo+'s</td><td>'+(x.media>=70?'Pronto':'Reforçar treino')+'</td></tr>').join('')+'</tbody></table></div><p style="margin-top:16px"><button class="btn" id="csv">Baixar planilha CSV</button> <button class="btn alt" id="clr">Apagar registros</button></p>';
 $('#csv').onclick=()=>{const c='Operador;Data;EPI;Riscos;Bloqueio;Erros;Tempo(s)\n'+r.map(x=>[x.nome,x.data,...x.n,x.erros,x.tempo].join(';')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+c],{type:'text/csv'}));a.download='registros-nexora.csv';a.click()};
 $('#clr').onclick=()=>{if(confirm('Apagar todos os registros deste aparelho?')){save([]);dash()}};
}

function game(){
 const app=$('#app');let st={nome:'',fase:0,n:[],erros:0,ach:[],t0:0,fe:0};
 const bar=()=>'<div class="bar"><span class="tag">Fase '+(st.fase+1)+' de 3</span><div class="prog" aria-hidden="true">'+[0,1,2].map(i=>'<i class="'+(i<st.fase?'done':i==st.fase?'on':'')+'"></i>').join('')+'</div></div>';
 const fb=(m,c)=>{const f=$('#fb');f.textContent=m;f.className='fb '+(c||'')};
 const erro=m=>{st.erros++;st.fe++;fb(m,'no')};
 function inicio(){app.innerHTML='<div class="panel"><h1 style="font-size:3rem">Operação de prensa</h1><p>Três fases curtas: EPI, zonas de risco e bloqueio de energia. Errar aqui não custa nada, e cada erro explica o que fazer.</p><label for="nm">Seu nome</label><input id="nm" type="text" autocomplete="name" maxlength="40"><p><button class="btn" id="go">Começar</button></p></div>';
  $('#go').onclick=()=>{const v=$('#nm').value.trim();if(!v){$('#nm').focus();$('#nm').setAttribute('aria-invalid','true');return}st={nome:v,fase:0,n:[],erros:0,ach:[],t0:Date.now(),fe:0};f1()}}
 function fim(i,n,msg){st.n[i]=n;const k=['epi','risco','seq'][i];if(st.fe==0)st.ach.push(CONQ[k]);st.fe=0;app.querySelector('#fb').insertAdjacentHTML('afterend','<p><strong>Nota da fase: '+n+'</strong></p><p><button class="btn" id="nx">'+(i<2?'Próxima fase':'Ver resultado')+'</button></p>');$('#nx').onclick=[f2,f3,final][i];$('#nx').focus()}
 function f1(){st.fase=0;app.innerHTML=bar()+'<div class="panel"><h2>Fase 1: EPI</h2><p>Você vai operar a prensa. Toque nos itens que devem ser usados e depois em Conferir.</p><div class="opts">'+mix(EPI).map(e=>'<button class="opt" aria-pressed="false" data-ok="'+e[1]+'">'+e[0]+'</button>').join('')+'</div><p><button class="btn" id="ck">Conferir</button></p><p id="fb" class="fb" role="status" aria-live="polite"></p></div>';
  document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!='true'));
  $('#ck').onclick=function(){let e=0;document.querySelectorAll('.opt').forEach(b=>{const sel=b.getAttribute('aria-pressed')=='true',ok=b.dataset.ok=='1';if(sel!=ok)e++;b.classList.add(sel==ok?'ok':'no');b.disabled=true});this.disabled=true;st.erros+=e;st.fe+=e;fb(e?e+' item(ns) errado(s). Adornos soltos podem prender na máquina, e todo EPI exigido deve estar em uso.':'Tudo certo! Você usa os EPIs exigidos e retira os adornos.',e?'no':'ok');fim(0,nota(e))}}
 function f2(){st.fase=1;let ach=0;const R=RISCOS.filter(r=>r[1]).length;app.innerHTML=bar()+'<div class="panel"><h2>Fase 2: zonas de risco</h2><p>Toque nos pontos que representam risco. Há '+R+' zonas de risco no desenho.</p><div class="opts">'+mix(RISCOS).map((r,i)=>'<button class="opt" data-i="'+RISCOS.indexOf(r)+'">'+r[0]+'</button>').join('')+'</div><p id="fb" class="fb" role="status" aria-live="polite"></p></div>';
  document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const r=RISCOS[b.dataset.i];b.disabled=true;if(r[1]){ach++;b.classList.add('ok');fb(r[0]+': '+r[2],'ok');if(ach==R){const e=st.fe;fim(1,nota(e))}}else{b.classList.add('no');erro(r[0]+': '+r[2])}})}
 function f3(){st.fase=2;let p=0;const order=SEQ;app.innerHTML=bar()+'<div class="panel"><h2>Fase 3: bloqueio de energia</h2><p>Para fazer um ajuste, toque nas etapas na ordem correta. Você já fez '+'<strong id="c">0</strong> de '+order.length+'.</p><div class="opts" style="grid-template-columns:1fr">'+mix(order).map(s=>'<button class="opt">'+s+'</button>').join('')+'</div><p id="fb" class="fb" role="status" aria-live="polite"></p></div>';
  document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{if(b.textContent==order[p]){b.disabled=true;b.classList.add('ok');p++;$('#c').textContent=p;fb('Etapa correta.','ok');if(p==order.length)fim(2,nota(st.fe))}else erro('Ainda não: siga a sequência da IT. A energia deve estar zerada e travada antes do ajuste.')})}
 function final(){const tempo=Math.round((Date.now()-st.t0)/1000),m=Math.round(st.n.reduce((a,b)=>a+b,0)/3);if(st.erros==0)st.ach.push(CONQ.perfeito);if(m>=70)st.ach.push(CONQ.pronto);
  const r=load();r.push({nome:st.nome,data:new Date().toLocaleDateString('pt-BR'),n:st.n,media:m,erros:st.erros,tempo});save(r);
  app.innerHTML='<div class="panel"><h2>'+esc(st.nome)+', treino concluído</h2><p>Média <strong>'+m+'</strong> · '+st.erros+' erro(s) · '+tempo+' s</p><p>'+(m>=70?'Você está pronto para o próximo passo: a prática acompanhada na máquina.':'Repita o treino para reforçar os pontos em que errou antes de ir à máquina.')+'</p><div class="ach" aria-label="Conquistas">'+(st.ach.length?st.ach.map(a=>'<span>'+a+'</span>').join(''):'<em>Sem conquistas desta vez.</em>')+'</div><p><button class="btn" id="again">Jogar de novo</button> <a class="btn alt" href="/painel">Ver no painel do líder</a></p></div>';$('#again').onclick=inicio}
 inicio();
}
if($('#dash'))dash();if($('#app'))game();
})();
