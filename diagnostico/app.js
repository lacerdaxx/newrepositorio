// ====== CONFIGURE AQUI PARA RECEBER OS LEADS ======
const CONFIG = {
  whatsapp: '',  // seu número com 55 + DDD, só dígitos
  endpoint: ''   // opcional: webhook (Make, Zapier, n8n, CRM) que recebe um POST em JSON
};
// ==================================================
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

const canais = ['Instagram','Facebook','Google','WhatsApp','Webmotors','OLX','iCarros','Mercado Livre','TikTok','YouTube'];
$('#belt').innerHTML = [0,1].map(k => canais.map(c => `<span${k?' aria-hidden="true"':''}>${c}</span>`).join('')).join('');

// Painel de luzes
const sinais = [
  ['Muito curioso no WhatsApp e pouca visita na loja','<path d="M8 38l3-9a16 16 0 1 1 7 7zM18 22h13M18 28h8"/>'],
  ['Carro parado no pátio há mais de 60 dias','<circle cx="24" cy="26" r="15"/><path d="M24 17v9l6 4M19 5h10"/>'],
  ['Vendedor demora para responder ou esquece de retornar','<path d="M10 34V22a14 14 0 0 1 28 0v12l4 4H6zM20 42h8M24 15v9M24 30v.1"/>'],
  ['Verba de anúncio subindo e venda no mesmo lugar','<path d="M10 42V8h18v34M6 42h26M14 14h10v9H14zM28 22h5v13a4 4 0 0 0 8 0V17l-7-7"/>'],
  ['Mês bom e mês ruim, sem saber o motivo','<path d="M4 26h8l5-15 9 27 6-18 3 6h9"/>'],
  ['Se o dono sai da loja, a venda para','<circle cx="24" cy="24" r="18"/><circle cx="24" cy="24" r="5"/><path d="M6 22l13 1M42 22l-13 1M24 29v13"/>']];
const box = $('#lights');
box.innerHTML = sinais.map(([t,p]) => `<button type="button" aria-pressed="false"><svg viewBox="0 0 48 48" aria-hidden="true">${p}</svg>${t}</button>`).join('');
let tk = '';
for (let i = 0; i <= 24; i++) {
  const a = (-120 + i*10) * Math.PI/180, big = i%4 === 0, r = big ? 140 : 150, s = Math.sin(a), c = -Math.cos(a);
  tk += `<path d="M${200+s*r} ${190+c*r}L${200+s*163} ${190+c*163}" stroke="${i>=16?'#ff1f38':'#fff'}" stroke-width="${big?5:2}"/>`;
  if (big) tk += `<text x="${200+s*116}" y="${198+c*116}">${i/4}</text>`;
}
$('#ticks').innerHTML = tk;
const turn = n => $('#needle').style.transform = `rotate(${-120+n*40}deg)`;
const acesas = () => $$('#lights .on').map(b => b.textContent);
const falas = ['Toque nas luzes que estão acesas na sua loja','Um ajuste pontual já pode destravar vendas','Vale olhar antes que vire hábito','A loja está perdendo comprador no caminho','Tem venda escapando em mais de uma etapa','Hora de parar no box e revisar o processo','Painel todo aceso: comece pelo diagnóstico'];
box.onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  b.setAttribute('aria-pressed', b.classList.toggle('on'));
  const n = acesas().length; turn(n);
  $('#verdict b').textContent = `${n} de 6`; $('#verdict span').textContent = falas[n];
};
// Como na partida do carro: tudo acende, o ponteiro varre e volta
const partida = new IntersectionObserver(([e]) => {
  if (!e.isIntersecting) return; partida.disconnect(); if (calm) return;
  box.classList.add('boot'); turn(6);
  setTimeout(() => { box.classList.remove('boot'); turn(acesas().length); }, 1100);
}, {threshold:.5});
partida.observe(box);

// Ganhos (os ícones são desenhados em scene.js)
const ganhos = [
  ['ima','Leads que querem comprar','Anúncio feito para quem está pronto para trocar de carro.'],
  ['balao','Nenhum cliente sem resposta','Atendimento rápido, com roteiro e retorno marcado.'],
  ['chave','Mais chaves entregues','A visita vira test-drive, e o test-drive vira contrato.'],
  ['medidor','Meta sob controle','Você sabe no dia 10 se o mês vai fechar.'],
  ['moedas','Margem protegida','Menos desconto no desespero para girar o estoque.'],
  ['volante','Dono no volante','A loja vende com processo, mesmo quando você não está no balcão.']];
$('#icons').innerHTML = ganhos.map(([k,t,p]) => `<div><canvas data-icon="${k}" aria-hidden="true"></canvas><h3>${t}</h3><p>${p}</p></div>`).join('');

// Estrada
const passos = [['Anúncio','O carro certo aparece para quem procura na sua região.'],['Conversa','O lead chama e recebe resposta na hora.'],['Visita','Dia e hora marcados, com lembrete no WhatsApp.'],['Test-drive','Vendedor preparado para conduzir até a proposta.'],['Fechamento','Troca, financiamento e documentos sem travar.'],['Indicação','Cliente satisfeito volta e traz outro comprador.']];
$('#steps').innerHTML = passos.map(([t,p]) => `<li><h3>${t}</h3><p>${p}</p></li>`).join('');
const road = $('#road'), rsvg = $('#roadsvg'), dash = rsvg.querySelector('.dash'), rcar = $('#rcar'), lis = $$('#steps li');
let len = 0, vert = false, stops = [];
function pave() {
  const R = road.getBoundingClientRect(); vert = innerWidth <= 860;
  const pts = lis.map((l,i) => { const b = l.getBoundingClientRect();
    return vert ? [i%2 ? 54 : 34, b.top-R.top+42] : [b.left-R.left+Math.min(70,b.width*.4), i%2 ? 150 : 66]; });
  if (vert) pts.push([44, R.height-20]); else { pts.unshift([-innerWidth*.3, 150]); pts.push([R.width+innerWidth*.2, 66]); }
  let d = `M${pts[0]}`;
  for (let i = 1; i < pts.length; i++) { const [a,b] = pts[i-1], [x,y] = pts[i];
    d += vert ? `C${a} ${(b+y)/2} ${x} ${(b+y)/2} ${x} ${y}` : `C${(a+x)/2} ${b} ${(a+x)/2} ${y} ${x} ${y}`; }
  rsvg.querySelectorAll('path').forEach(p => p.setAttribute('d', d));
  len = dash.getTotalLength(); stops = pts; drive();
}
function drive() {
  const r = road.getBoundingClientRect();
  if (!len || r.bottom < -200 || r.top > innerHeight+200) return;
  let t = (innerHeight*.78 - r.top) / (vert ? r.height : innerHeight*.62); t = Math.max(0, Math.min(1, t));
  const s = len * (vert ? t : .17 + t*.7), p = dash.getPointAtLength(s), q = dash.getPointAtLength(Math.min(len, s+2)), o = dash.getPointAtLength(Math.max(0, s-2));
  rcar.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${Math.atan2(q.y-o.y, q.x-o.x)*180/Math.PI})`);
  lis.forEach((l,i) => { const k = stops[vert ? i : i+1]; l.classList.toggle('past', vert ? p.y >= k[1]-14 : p.x >= k[0]-14); });
}
const paveRO = new ResizeObserver(pave); paveRO.observe(road);
addEventListener('scroll', () => requestAnimationFrame(drive), {passive:true});

// Inclinação 3D dos cartões
if (matchMedia('(hover:hover)').matches && !calm) $$('article').forEach(a => {
  a.onpointermove = e => { const r = a.getBoundingClientRect();
    a.style.setProperty('--ry', ((e.clientX-r.left)/r.width-.5)*14+'deg'); a.style.setProperty('--rx', (.5-(e.clientY-r.top)/r.height)*12+'deg'); };
  a.onpointerleave = () => { a.style.removeProperty('--rx'); a.style.removeProperty('--ry'); };
});

// Simulador
const nf = (n,d=0) => n.toLocaleString('pt-BR', {maximumFractionDigits:d}), brl = n => 'R$ ' + nf(n);
const sl = [1,2,3,4].map(i => $('#s'+i));
function calc(e) {
  if (+sl[2].value < +sl[1].value) { if (e?.target === sl[2]) sl[1].value = sl[2].value; else sl[2].value = sl[1].value; }
  const [L,a,b,m] = sl.map(s => +s.value), h = Math.round(L*a/100), f = Math.round(L*b/100), un = n => nf(n) + (n === 1 ? ' carro' : ' carros');
  $('#o1').textContent = nf(L); $('#o2').textContent = nf(a,1)+'%'; $('#o3').textContent = nf(b,1)+'%'; $('#o4').textContent = brl(m);
  $('#extra').textContent = brl((f-h)*m); $('#n1').textContent = un(h); $('#n2').textContent = un(f);
  $('#b1').style.width = (f ? h/f*100 : 0)+'%'; $('#b2').style.width = f ? '100%' : '0';
}
sl.forEach(s => s.addEventListener('input', calc)); calc();

// Formulário
const form = $('#form'), msg = $('#msg'), tel = $('#whatsapp');
const digits = v => { v = v.replace(/\D/g,''); return v.length > 11 && v.startsWith('55') ? v.slice(2) : v; };
tel.addEventListener('input', () => {
  if (tel.selectionStart !== tel.value.length) return;
  const d = digits(tel.value).slice(0,11), c = d.length > 10 ? 7 : 6;
  tel.value = d.length < 3 ? d : `(${d.slice(0,2)}) ${d.slice(2,c)}${d.length > c ? '-'+d.slice(c) : ''}`;
});
form.addEventListener('input', e => { e.target.removeAttribute('aria-invalid'); });
form.addEventListener('submit', async e => {
  e.preventDefault(); msg.textContent = '';
  const campos = [...form.querySelectorAll('input,select')];
  const ruins = campos.filter(c => { const bad = c === tel ? !/^[1-9]\d{9,10}$/.test(digits(c.value)) : !c.value.trim(); bad ? c.setAttribute('aria-invalid','true') : c.removeAttribute('aria-invalid'); return bad; });
  if (ruins.length) { msg.textContent = ruins[0] === tel ? 'Confira o WhatsApp: precisa ter DDD e número.' : 'Preencha os campos destacados para continuar.'; ruins[0].focus(); return; }
  const lead = Object.fromEntries(new FormData(form)); lead.sinais = acesas();
  for (const [k,v] of new URLSearchParams(location.search)) if (/^(utm_\w+|gclid|fbclid)$/.test(k)) lead[k] = v;
  if (!CONFIG.whatsapp && !CONFIG.endpoint) { msg.textContent = 'Página em demonstração: seus dados não foram enviados.'; return; }
  const btn = form.querySelector('button'); btn.disabled = true;
  let salvo = false;
  if (CONFIG.endpoint) try { salvo = (await fetch(CONFIG.endpoint, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(lead)})).ok; } catch {}
  btn.disabled = false;
  if (salvo) window.dispatchEvent(new CustomEvent('lead', {detail:lead})); // use para Pixel/GTM
  if (CONFIG.whatsapp) {
    const txt = `Olá! Quero o diagnóstico gratuito da minha loja.\n\nNome: ${lead.nome}\nWhatsApp: ${lead.whatsapp}\nLoja: ${lead.loja}\nCidade: ${lead.cidade}\nVendas por mês: ${lead.vendas}` + (lead.sinais.length ? `\n\nSinais que reconheço:\n- ${lead.sinais.join('\n- ')}` : '');
    const a = document.createElement('a'); a.href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(txt)}`; a.textContent = 'Abrir o WhatsApp';
    msg.textContent = salvo ? 'Recebemos seus dados. Fale com a gente agora: ' : 'Falta só um passo: envie a mensagem pronta no WhatsApp. '; msg.append(a);
    if (!salvo) location.href = a.href;
  } else msg.textContent = salvo ? 'Recebemos seus dados. Vamos chamar você no WhatsApp.' : 'Não conseguimos enviar agora. Tente de novo em instantes.';
  if (salvo) form.reset();
});
const formIO = new IntersectionObserver(([e]) => $('#sticky').classList.toggle('hide', e.isIntersecting)); formIO.observe(form);
}
