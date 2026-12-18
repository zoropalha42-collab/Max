const $=s=>document.querySelector(s);
const messages=$('#messages'), input=$('#messageInput');
const memoriesKey='max_memories_v1', historyKey='max_history_v1';
let memories=JSON.parse(localStorage.getItem(memoriesKey)||'[]');
let recognition=null, listening=false;
function speak(text){if(!('speechSynthesis'in window))return; speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='pt-BR';u.rate=0.97;u.pitch=0.88;const voices=speechSynthesis.getVoices();u.voice=voices.find(v=>v.lang&&v.lang.toLowerCase().startsWith('pt-br'))||voices.find(v=>v.lang&&v.lang.toLowerCase().startsWith('pt'))||null;speechSynthesis.speak(u)}
function addMessage(text,who='max',save=true){const el=document.createElement('article');el.className='msg '+who;const b=document.createElement('b');b.textContent=who==='max'?'MAX':'VOCÊ';const p=document.createElement('p');p.textContent=text;el.append(b,p);messages.append(el);messages.scrollTop=messages.scrollHeight;if(save){const h=JSON.parse(localStorage.getItem(historyKey)||'[]');h.push({text,who,at:Date.now()});localStorage.setItem(historyKey,JSON.stringify(h.slice(-80)))}}
function saveMemory(value){memories.push({id:Date.now(),value});localStorage.setItem(memoriesKey,JSON.stringify(memories));renderMemories()}
function renderMemories(){$('#memoryCount').textContent=memories.length+' itens';const box=$('#memoryList');box.innerHTML='';if(!memories.length){box.innerHTML='<p class="empty">Ainda não há memórias salvas.</p>';return}memories.slice().reverse().forEach(m=>{const row=document.createElement('div');row.className='memoryItem';const span=document.createElement('span');span.textContent=m.value;const btn=document.createElement('button');btn.textContent='×';btn.setAttribute('aria-label','Apagar memória');btn.onclick=()=>{memories=memories.filter(x=>x.id!==m.id);localStorage.setItem(memoriesKey,JSON.stringify(memories));renderMemories()};row.append(span,btn);box.append(row)})}
function answer(raw){const t=raw.trim(),s=t.toLowerCase();if(!t)return;
 addMessage(t,'user');
 let reply='';
 if(/^(lembre-se|lembre|memorize|guarde|salve na memória)[: ,]/i.test(t)){const v=t.replace(/^(lembre-se|lembre|memorize|guarde|salve na memória)[: ,]*/i,'').trim();if(v){saveMemory(v);reply='Memória salva neste aparelho: '+v}else reply='Diga o que você quer que eu memorize.'}
 else if(s.includes('minhas memórias')||s.includes('o que você lembra')){reply=memories.length?'Estas são minhas memórias locais:\n'+memories.map((m,i)=>(i+1)+'. '+m.value).join('\n'):'Ainda não tenho memórias salvas.'}
 else if(s.includes('status')){reply='Sistema MAX v0.1. Interface ativa. Memórias locais: '+memories.length+'. Voz: '+(('speechSynthesis'in window)?'disponível':'indisponível')+'. Microfone: '+(('webkitSpeechRecognition'in window||'SpeechRecognition'in window)?'compatível com o navegador':'não detectado')+'. Ainda não tenho controle amplo do Android nem conexão com um modelo de IA.'}
 else if(s.includes('capacidades')||s.includes('o que você consegue')){reply='Nesta primeira versão consigo conversar por texto, falar respostas, tentar reconhecer sua voz, guardar e listar memórias locais e responder a alguns comandos. Ainda não posso controlar todos os aplicativos ou agir em segundo plano. Vamos adicionar essas integrações por etapas.'}
 else if(s.startsWith('apague minhas memórias')){memories=[];localStorage.removeItem(memoriesKey);renderMemories();reply='As memórias locais foram apagadas.'}
 else if(s.includes('que horas')){reply='Agora são '+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+'.'}
 else if(s.includes('olá')||s.includes('oi')||s.includes('bom dia')||s.includes('boa noite')){reply='Olá! Estou aqui. O que vamos fazer agora?'}
 else if(s.includes('ajuda')){reply='Você pode dizer: “Lembre-se: ...”, “Mostre minhas memórias”, “Mostre meu status” ou “Que coisas você consegue fazer?”.'}
 else{reply='Entendi. Ainda estou na versão inicial e não tenho um cérebro de IA conectado. Posso guardar isso se você disser “Lembre-se: ...”. Na próxima etapa vamos conectar um modelo de linguagem para raciocínio e respostas mais completas.'}
 addMessage(reply,'max');$('#presence').textContent='Estou ouvindo e pronto para ajudar.';if($('#speakToggle')?.checked!==false)speak(reply);
}
$('#sendBtn').onclick=()=>{const v=input.value;input.value='';answer(v)};input.addEventListener('keydown',e=>{if(e.key==='Enter')$('#sendBtn').click()});
document.querySelectorAll('[data-command]').forEach(b=>b.onclick=()=>answer(b.dataset.command));
$('#clearBtn').onclick=()=>{if(confirm('Limpar o histórico desta conversa?')){messages.innerHTML='';localStorage.removeItem(historyKey)}};
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(SR){recognition=new SR();recognition.lang='pt-BR';recognition.interimResults=false;recognition.maxAlternatives=1;recognition.onresult=e=>{input.value=e.results[0][0].transcript;answer(input.value);input.value=''};recognition.onend=()=>{listening=false;$('#micBtn').textContent='🎙';$('#voiceHint').textContent='Toque no microfone para falar.'};recognition.onerror=()=>{$('#voiceHint').textContent='Não consegui acessar o microfone. Verifique a permissão do navegador.';};$('#micBtn').onclick=()=>{if(listening){recognition.stop();return}try{recognition.start();listening=true;$('#micBtn').textContent='■';$('#voiceHint').textContent='Estou ouvindo...'}catch(e){$('#voiceHint').textContent='O microfone já está ativo ou indisponível.'}}}else{$('#micBtn').disabled=true;$('#voiceHint').textContent='Reconhecimento de voz não disponível neste navegador. Você ainda pode digitar.'}
renderMemories();
if('serviceWorker'in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
