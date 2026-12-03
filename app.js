
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SV=[['Financial Statement Analysis','Structured review of the Balance Sheet and Income Statement.'],['Comparative Statement Analysis','Year-on-year absolute and percentage movements.'],['Common-Size Analysis','Every line expressed as a share of assets, funding or revenue.'],['Profitability Analysis','Margins, ROA and ROE assessed against benchmarks.'],['Liquidity Analysis','Current and quick ratios for short-term solvency.'],['Solvency Analysis','Leverage and interest cover for long-term stability.'],['Financial Risk Assessment','Low, Moderate or High ratings with clear reasoning.'],['Advisory & Recommendations','Practical actions tied to the calculated results.']];
$('#svAll').innerHTML=SV.map((s,i)=>`<div class="card"><h3>${i+1}. ${s[0]}</h3><p>${s[1]}</p></div>`).join('');
$('#svHome').innerHTML=SV.slice(0,4).map(s=>`<div class="card"><h3>${s[0]}</h3><p>${s[1]}</p></div>`).join('');
$('#team').innerHTML=[['Jhanak Gupta','Managing Partner','Leads engagements and signs off the final assessment.'],['Aashvi Khanapurkar','Audit Associate','Checks data integrity and balance sheet consistency.'],['Yash Kaushik','Financial Analyst','Builds comparative, common-size and ratio analysis.'],['[Team Member 4 – click to edit]','Risk & Compliance Associate','Rates risks and flags unusual movements.'],['[Team Member 5 – click to edit]','Research Analyst','Gathers benchmarks and supports the written report.']].map(t=>`<div class="card"><div class="av">${t[1].split(' ').map(w=>w[0]).filter(c=>/[A-Z]/.test(c)).join('').slice(0,2)}</div><h3 contenteditable="true" spellcheck="false" title="Click to edit name">${t[0]}</h3><b style="color:var(--gold)">${t[1]}</b><p>${t[2]}</p></div>`).join('');
const L={cash:'Cash & bank balances',rec:'Trade receivables',inv:'Inventory',oca:'Other current assets',ca:'Total current assets',nca:'Non-current assets (net)',ta:'Total assets',cl:'Current liabilities',ltd:'Long-term debt',tl:'Total liabilities',eq:'Shareholders’ equity',tle:'Total liabilities & equity',rev:'Revenue',cogs:'Cost of goods sold',gp:'Gross profit',opex:'Operating expenses',ebit:'Operating profit (EBIT)',int:'Interest expense',pbt:'Profit before tax',tax:'Income tax',np:'Net profit'};
const IB=['cash','rec','inv','oca','nca','cl','ltd','eq'],II=['rev','cogs','opex','int','tax'],K=[...IB,...II];
const DEMO={cash:[8.5e6,6.2e6],rec:[14.2e6,21.8e6],inv:[18.6e6,26.9e6],oca:[2.1e6,2.4e6],nca:[52e6,55.5e6],cl:[26.8e6,35.8e6],ltd:[24e6,28e6],eq:[44.6e6,49e6],rev:[120e6,132e6],cogs:[78e6,92e6],opex:[24e6,29.5e6],int:[3.2e6,4.6e6],tax:[4e6,1.5e6]};
const blank=()=>{const d={};K.forEach(k=>d[k]=['','']);return{name:'',cur:'INR',y:['FY 2024-25','FY 2025-26'],d,demo:0}};
let S=blank(),C,RV,CHS=[];
const f=n=>n==null?'n/a':new Intl.NumberFormat(S.cur==='INR'?'en-IN':'en-US',{style:'currency',currency:S.cur,maximumFractionDigits:0}).format(n);
const sm=n=>(n>0?'+':'')+f(n),sp=x=>x==null?'n/a':(x>0?'+':'')+(x*100).toFixed(1)+'%',pc=x=>x==null?'n/a':(x*100).toFixed(1)+'%';
const div=(a,b)=>b===0?null:a/b,yl=i=>esc(S.y[i]||('Year '+(i+1)));
const pp=(a,b)=>a==null||b==null?'n/a':((b-a)*100>0?'+':'')+((b-a)*100).toFixed(1)+' pp';
/* ===== CALCULATION ENGINE: totals, ratios, risk scoring (thresholds in R) ===== */
function calc(i){const c={};K.forEach(k=>{const x=+S.d[k][i];c[k]=x>=0?x:0});c.ca=c.cash+c.rec+c.inv+c.oca;c.ta=c.ca+c.nca;c.tl=c.cl+c.ltd;c.tle=c.tl+c.eq;c.gp=c.rev-c.cogs;c.ebit=c.gp-c.opex;c.pbt=c.ebit-c.int;c.np=c.pbt-c.tax;return c}
let R=[['Profitability','Gross Profit Margin','Gross Profit ÷ Revenue',c=>c.gp,c=>c.rev,'p',[.3,.2],1],['Profitability','Operating Profit Margin','Operating Profit (EBIT) ÷ Revenue',c=>c.ebit,c=>c.rev,'p',[.1,.05],1],['Profitability','Net Profit Margin','Net Profit ÷ Revenue',c=>c.np,c=>c.rev,'p',[.08,.03],1],['Profitability','Return on Assets (ROA)','Net Profit ÷ Total Assets',c=>c.np,c=>c.ta,'p',[.06,.03],1],['Profitability','Return on Equity (ROE)','Net Profit ÷ Shareholders’ Equity',c=>c.np,c=>c.eq,'p',[.12,.06],1],['Liquidity','Current Ratio','Current Assets ÷ Current Liabilities',c=>c.ca,c=>c.cl,'x',[1.5,1],1],['Liquidity','Quick Ratio','(Current Assets − Inventory) ÷ Current Liabilities',c=>c.ca-c.inv,c=>c.cl,'x',[1,.7],1],['Solvency','Debt-to-Equity Ratio','Total Liabilities ÷ Shareholders’ Equity',c=>c.tl,c=>c.eq,'x',[1,2],-1],['Solvency','Debt Ratio','Total Liabilities ÷ Total Assets',c=>c.tl,c=>c.ta,'x',[.5,.7],-1],['Solvency','Interest Coverage Ratio','EBIT ÷ Interest Expense',c=>c.ebit,c=>c.int,'x',[3,1.5],1]].map(([g,name,fo,n,d,t,th,dir])=>({g,name,fo,n,d,t,th,dir}));
const rk=(r,v)=>v==null?null:r.dir>0?(v>=r.th[0]?0:v>=r.th[1]?1:2):(v<0?2:v<=r.th[0]?0:v<=r.th[1]?1:2);
const fr=(r,v)=>v==null?'n/a':r.t==='p'?pc(v):v.toFixed(2)+'×';
const badge=k=>k==null?'<small>n/a</small>':`<span class="b b${k}">${['🟢 Low','🟡 Moderate','🔴 High'][k]} Risk</span>`;
function model(){C=[calc(0),calc(1)];RV=R.map(r=>[0,1].map(i=>{const v=div(r.n(C[i]),r.d(C[i]));return{v,k:rk(r,v)}}))}
const hasData=()=>K.some(k=>S.d[k].some(s=>s!==''&&+s!==0));
function area(g){const ks=R.map((r,j)=>r.g===g?RV[j][1].k:null).filter(x=>x!=null);if(!ks.length)return{m:null,k:null};const m=ks.reduce((a,b)=>a+b,0)/ks.length;return{m,k:m<.5?0:m<1.5?1:2}}
function interp(j){const r=R[j],[a,b]=RV[j];if(b.v==null)return'Cannot be computed: the denominator is zero or blank for the current year.';let t=`${['Strong','Acceptable','Weak'][b.k]} at ${fr(r,b.v)}`;if(a.v!=null){const d=(b.v-a.v)*r.dir,s=Math.max(Math.abs(a.v)*.03,.002);t+=Math.abs(b.v-a.v)<s?'; broadly stable year on year.':d>0?'; improved on the previous year.':'; deteriorated versus the previous year.'}else t+='.';return t}
/* ===== FINDINGS: unusual movements, recommendations, overall rating ===== */
function flags(){const a=C[0],b=C[1],o=[],g=k=>a[k]?(b[k]-a[k])/Math.abs(a[k]):null;
['rev','cogs','opex','int','gp','ebit','np','cash','rec','inv','nca','cl','ltd','eq','ta'].forEach(k=>{const x=g(k);if(x!=null&&Math.abs(x)>.25)o.push({t:`${L[k]} moved ${sp(x)} (${f(a[k])} → ${f(b[k])}), beyond the 25% review threshold.`,q:0})});
const gr=g('rev'),gc=g('cogs');
if(g('rec')!=null&&gr!=null&&g('rec')>gr+.1)o.push({t:`Receivables grew ${sp(g('rec'))} versus revenue growth of ${sp(gr)}, which may indicate slower collections or looser credit terms.`,q:1});
if(g('inv')!=null&&gc!=null&&g('inv')>gc+.1)o.push({t:`Inventory grew ${sp(g('inv'))} versus cost of goods sold growth of ${sp(gc)}, suggesting stock build-up or slow-moving items.`,q:1});
if(gr>0&&g('np')<0)o.push({t:`Revenue rose ${sp(gr)} but net profit fell ${sp(g('np'))}: growth is not converting into earnings.`,q:1});
const n=RV[2];if(n[0].v!=null&&n[1].v!=null&&n[1].v<n[0].v-.02)o.push({t:`Net margin fell from ${pc(n[0].v)} to ${pc(n[1].v)} (${pp(n[0].v,n[1].v)}).`,q:1});
if(b.eq<a.eq&&a.eq>0)o.push({t:'Shareholders’ equity declined, which weakens the capital base.',q:1});
if(b.np<0)o.push({t:'The company reported a net loss in the current year.',q:1});
if(b.eq<=0&&hasData())o.push({t:'Equity is zero or negative: ratios based on equity are not meaningful.',q:1});
return o}
function recs(){const o=[],k=j=>RV[j][1].k,v=j=>RV[j][1].v,p=j=>RV[j][0].v,a=C[0],b=C[1],F=flags();
if(k(0)>0||(v(0)!=null&&p(0)!=null&&v(0)<p(0)-.01))o.push(['Profitability','Gross margin is under pressure. Renegotiate supplier terms, review pricing and shift the product mix toward higher-margin lines.']);
if(a.opex&&a.rev&&b.opex/a.opex>b.rev/a.rev+.05)o.push(['Profitability','Operating expenses are growing faster than revenue. Set cost budgets and review discretionary overheads.']);
if(k(2)>0&&k(0)===0)o.push(['Profitability','Gross margin is healthy but net margin is thin. Focus on overheads, finance costs and tax planning.']);
if(F.some(x=>/Receivables/.test(x.t)))o.push(['Working capital','Tighten credit control: age the receivables, chase overdue balances and review customer credit limits.']);
if(F.some(x=>/Inventory grew/.test(x.t)))o.push(['Working capital','Improve inventory management: review slow-moving stock, reorder levels and procurement planning.']);
if(k(6)>0||k(5)>0)o.push(['Liquidity','Strengthen short-term liquidity by converting receivables and stock into cash and arranging a standby working-capital facility.']);
if(k(7)>0||k(8)>0)o.push(['Solvency','Leverage is elevated. Prioritise debt reduction, retain earnings or consider an equity injection before further borrowing.']);
if(k(9)>0)o.push(['Solvency','Interest cover is limited. Consider refinancing at lower rates or lengthening debt maturities.']);
if(!o.length)o.push(['General','Results are sound. Maintain current policies and consider reinvesting surplus cash in growth opportunities.']);
o.push(['Assurance','Obtain ledgers, bank confirmations, receivable and inventory listings and board-approved statements before relying on this analysis for any formal purpose.']);return o}
function overall(){const ks=RV.map(r=>r[1].k).filter(x=>x!=null);if(!ks.length)return null;const m=ks.reduce((a,b)=>a+b,0)/ks.length;return{m,t:m<.5?'Strong':m<1?'Satisfactory with areas to watch':m<1.5?'Moderate concern':'Weak'}}
/* ===== HTML BUILDERS: comparative, common-size, ratio tables ===== */
const T=(h,rows)=>`<div class="tw"><table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
const TR=(c,b)=>`<tr${b?' class="bd"':''}>${c.map(x=>`<td>${x}</td>`).join('')}</tr>`;
const comp=ks=>T(['Item',yl(0),yl(1),'Absolute change','% change'],ks.map(([k,b])=>TR([L[k],f(C[0][k]),f(C[1][k]),sm(C[1][k]-C[0][k]),sp(C[0][k]?(C[1][k]-C[0][k])/Math.abs(C[0][k]):null)],b)));
const cs=(ks,base)=>T(['Item',yl(0)+' %',yl(1)+' %','Change'],ks.map(([k,b])=>{const x=div(C[0][k],C[0][base]),y=div(C[1][k],C[1][base]);return TR([L[k],pc(x),pc(y),pp(x,y)],b)}));
const KB=[['cash'],['rec'],['inv'],['oca'],['ca',1],['nca'],['ta',1],['cl'],['ltd'],['tl',1],['eq'],['tle',1]],KI=[['rev',1],['cogs'],['gp',1],['opex'],['ebit',1],['int'],['pbt',1],['tax'],['np',1]];
const empty='<div class="empty">No data yet. Enter figures on the Financial Analysis page or click <b>Load Demo Data</b>.</div>';
function ratioTbl(){return T(['Ratio','Formula &amp; working (current year)',yl(0),yl(1),'Risk','Interpretation'],R.map((r,j)=>{const c=C[1];return `<tr class="rt"><td><b>${r.name}</b><br><small>${r.g}</small></td><td>${r.fo}<br><small>= ${f(r.n(c))} ÷ ${f(r.d(c))}</small></td><td>${fr(r,RV[j][0].v)}</td><td>${fr(r,RV[j][1].v)}</td><td>${badge(RV[j][1].k)}</td><td>${interp(j)}</td></tr>`}))}
function findHTML(){const F=flags(),ar=['Profitability','Liquidity','Solvency'].map(g=>({g,...area(g)})),q=F.filter(x=>x.q).length;ar.push({g:'Earnings & working-capital quality',k:q===0?0:q<3?1:2,m:q});
const why={Profitability:'Based on margins, ROA and ROE: '+R.map((r,j)=>r.g==='Profitability'?`${r.name} ${fr(r,RV[j][1].v)} (${['low','moderate','high'][RV[j][1].k??0]})`:'').filter(Boolean).join('; ')+'.',Liquidity:'Based on '+R.map((r,j)=>r.g==='Liquidity'?`${r.name} ${fr(r,RV[j][1].v)}`:'').filter(Boolean).join(' and ')+'. Below 1.0 (current) or 0.7 (quick) signals stress.',Solvency:'Based on '+R.map((r,j)=>r.g==='Solvency'?`${r.name} ${fr(r,RV[j][1].v)}`:'').filter(Boolean).join('; ')+'.'};why['Earnings & working-capital quality']=q?`${q} analytical red flag(s) detected (see below).`:'No analytical red flags detected between the two years.';
const o=overall(),bad=F.filter(x=>!x.q);
return `<div class="grid">${ar.map(a=>`<div class="card"><h3>${a.g}</h3>${badge(a.k)}<p style="margin-top:8px">${why[a.g]}</p></div>`).join('')}</div>
<h3 class="sec">Significant changes &amp; unusual trends</h3>${F.length?`<ul class="l">${F.map(x=>`<li>${x.t}</li>`).join('')}</ul>`:'<p>No unusual movements above review thresholds.</p>'}
<h3 class="sec">Recommendations</h3><ul class="l">${recs().map(r=>`<li><b>${r[0]}:</b> ${r[1]}</li>`).join('')}</ul>
<h3 class="sec">Final assessment</h3><div class="card"><p style="color:var(--ink)"><b>Overall financial health: ${o.t}.</b> Average ratio risk score ${o.m.toFixed(2)} on a 0 (low) to 2 (high) scale.</p><ul class="l"><li><b>Profitability:</b> ${badge(ar[0].k)} Net margin ${fr(R[2],RV[2][1].v)}, ROE ${fr(R[4],RV[4][1].v)}.</li><li><b>Liquidity:</b> ${badge(ar[1].k)} Current ratio ${fr(R[5],RV[5][1].v)}, quick ratio ${fr(R[6],RV[6][1].v)}.</li><li><b>Solvency:</b> ${badge(ar[2].k)} Debt-to-equity ${fr(R[7],RV[7][1].v)}, interest cover ${fr(R[9],RV[9][1].v)}.</li></ul><p><small>This is an analytical review of unaudited, client-entered figures. It is not an audit opinion, review conclusion or certification.</small></p></div>`}
function dashHTML(){const kp=[['Revenue','rev'],['Gross profit','gp'],['Operating profit','ebit'],['Net profit','np'],['Total assets','ta'],['Total liabilities','tl'],['Equity','eq']].map(([n,k])=>{const x=C[0][k]?(C[1][k]-C[0][k])/Math.abs(C[0][k]):null;return `<div class="card kpi"><small>${n}</small><b>${f(C[1][k])}</b><span class="${x>=0?'up':'dn'}">${sp(x)} YoY</span></div>`}).join('')+[[5,'Current ratio'],[2,'Net margin'],[7,'Debt-to-equity'],[9,'Interest cover']].map(([j,n])=>`<div class="card kpi"><small>${n}</small><b>${fr(R[j],RV[j][1].v)}</b>${badge(RV[j][1].k)}</div>`).join('');
return `<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr))">${kp}</div><div class="two">${CH().map((d,i)=>`<div class="card"><h3>${d[0]}</h3><div class="ch"><canvas id="ch${i}"></canvas></div></div>`).join('')}</div>`}
const CH=()=>[['Revenue & profit',['Revenue','Gross profit','EBIT','Net profit'],i=>[C[i].rev,C[i].gp,C[i].ebit,C[i].np],'m'],['Assets & liabilities',['Total assets','Current assets','Total liabilities','Current liabilities','Equity'],i=>[C[i].ta,C[i].ca,C[i].tl,C[i].cl,C[i].eq],'m'],['Profitability (%)',['Gross','Operating','Net','ROA','ROE'],i=>[0,1,2,3,4].map(j=>RV[j][i].v==null?null:RV[j][i].v*100),'%'],['Liquidity ratios',['Current ratio','Quick ratio'],i=>[5,6].map(j=>RV[j][i].v),'x'],['Solvency ratios',['Debt-to-equity','Debt ratio','Interest coverage'],i=>[7,8,9].map(j=>RV[j][i].v),'x']];
function cfg(d,tx,gr,live){const fm=d[3]==='m'?f:d[3]==='%'?v=>v.toFixed(1)+'%':v=>v.toFixed(2)+'×',tk=d[3]==='m'?v=>new Intl.NumberFormat('en',{notation:'compact'}).format(v):fm;
return{type:'bar',data:{labels:d[1],datasets:[0,1].map(i=>({label:S.y[i]||'Year '+(i+1),data:d[2](i),backgroundColor:i?'#b8893b':'#7f93b5',borderRadius:3}))},options:{responsive:live,maintainAspectRatio:false,animation:live?{duration:400}:false,devicePixelRatio:live?undefined:1,plugins:{legend:{labels:{color:tx}},tooltip:{callbacks:{label:c=>`${c.dataset.label}: ${c.parsed.y==null?'n/a':fm(c.parsed.y)}`}}},scales:{x:{ticks:{color:tx},grid:{display:false}},y:{ticks:{color:tx,callback:tk},grid:{color:gr}}}}}}
/* ===== CHARTS (Chart.js) ===== */
function drawCharts(){CHS.forEach(c=>c.destroy());CHS=[];if(!hasData()||typeof Chart==='undefined')return;const cs=getComputedStyle(document.documentElement),tx=cs.getPropertyValue('--ink').trim()||'#14213d',gr=cs.getPropertyValue('--line').trim();CH().forEach((d,i)=>{const e=$('#ch'+i);if(e)CHS.push(new Chart(e,cfg(d,tx,gr,true)))})}
function buildReport(){model();if(!hasData()){$('#rOut').innerHTML=empty;return}
let imgs='';try{imgs=CH().map(d=>{const c=document.createElement('canvas');c.width=620;c.height=300;new Chart(c,cfg(d,'#14213d','#dde2ea',false));return `<div><h3>${d[0]}</h3><img alt="${d[0]}" src="${c.toDataURL('image/png')}"></div>`}).join('')}catch(e){imgs='<p>Charts unavailable.</p>'}
const dt=new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}),o=overall();
$('#rOut').innerHTML=`<small style="letter-spacing:.1em;text-transform:uppercase">Veritas Ledger · Virtual Audit &amp; Advisory</small><h1>Financial Analysis Report</h1><p><b>Client:</b> ${esc(S.name||'Unnamed client')}${S.demo?' <span class="demo">'+(S.demo===1?'DEMO DATA':'DEMO DATA (MODIFIED)')+'</span>':''}<br><b>Periods:</b> ${yl(0)} and ${yl(1)} · <b>Currency:</b> ${S.cur} · <b>Date:</b> ${dt}</p><div class="warn">Scope: analytical review of unaudited, client-entered figures. No audit evidence has been obtained; this report is not a statutory audit opinion or certification.</div>
<h2>1. Financial statements (comparative)</h2><h3>Balance Sheet</h3>${comp(KB)}<h3>Income Statement</h3>${comp(KI)}
<h2>2. Common-size analysis</h2><h3>Balance Sheet — assets as % of total assets</h3>${cs(KB.slice(0,7),'ta')}<h3>Balance Sheet — funding as % of total liabilities &amp; equity</h3>${cs(KB.slice(7),'tle')}<h3>Income Statement — % of revenue</h3>${cs(KI,'rev')}
<h2>3. Ratio analysis</h2>${ratioTbl()}<h2>4. Charts</h2><div class="two">${imgs}</div>
<h2>5. Findings &amp; risk assessment</h2>${findHTML()}<h2>6. Conclusion</h2><p>Overall financial health is assessed as <b>${o.t.toLowerCase()}</b>. Management should address the areas rated Moderate or High, act on the recommendations above and supply supporting evidence before any formal assurance is considered.</p>`}
/* ===== FORMS, DEMO DATA, VALIDATION and UI WIRING ===== */
function buildForm(){const row=k=>`<tr><td>${L[k]}</td>${[0,1].map(i=>`<td><input type="number" min="0" step="any" inputmode="decimal" data-k="${k}" data-i="${i}" aria-label="${L[k]} year ${i+1}"></td>`).join('')}</tr>`;
$('#fbs').innerHTML='<tr class="bd"><td colspan="3">Assets</td></tr>'+['cash','rec','inv','oca','nca'].map(row).join('')+'<tr class="bd"><td colspan="3">Liabilities &amp; equity</td></tr>'+['cl','ltd','eq'].map(row).join('');$('#fis').innerHTML=II.map(row).join('')}
function syncForm(){$$('[data-k]').forEach(e=>e.value=S.d[e.dataset.k][e.dataset.i]);$('#cn').value=S.name;$('#cur').value=S.cur;$('#y0').value=S.y[0];$('#y1').value=S.y[1]}
function loadDemo(){S=blank();S.name='Sample Textiles Pvt Ltd (Demo)';S.demo=1;K.forEach(k=>S.d[k]=DEMO[k].map(String));syncForm();update()}
function resetAll(){S=blank();syncForm();$$('input.bad').forEach(e=>e.classList.remove('bad'));update()}
function update(){model();const dm=S.demo?(S.demo===1?'DEMO DATA':'DEMO DATA (MODIFIED)'):'';$$('.demo').forEach(e=>{e.hidden=!dm;e.textContent=dm});$$('.y0').forEach(e=>e.textContent=S.y[0]||'Year 1');$$('.y1').forEach(e=>e.textContent=S.y[1]||'Year 2');
const bl=K.reduce((n,k)=>n+S.d[k].filter(s=>s==='').length,0),inv=$$('input.bad').length,w=[];
if(hasData()){if(bl)w.push(`${bl} field(s) are blank and treated as 0.`);if(inv)w.push(`${inv} field(s) contain invalid values (negative or non-numeric) and are treated as 0.`);[0,1].forEach(i=>{const d=C[i].ta-C[i].tle;if(Math.abs(d)>.5)w.push(`Balance sheet for ${yl(i)} does not balance: total assets differ from total liabilities &amp; equity by ${f(Math.abs(d))}.`)})}
$('#warn').innerHTML=w.map(x=>`<div class="warn">${x}</div>`).join('');
$('#tot').innerHTML=hasData()?T(['Computed totals',yl(0),yl(1)],[['ta'],['tle'],['gp'],['ebit'],['pbt'],['np']].map(([k])=>TR([L[k],f(C[0][k]),f(C[1][k])]))):'';
if(!hasData()){['#aOut','#dOut','#fOut'].forEach(s=>$(s).innerHTML=empty);CHS.forEach(c=>c.destroy());CHS=[];if(location.hash==='#report')buildReport();return}
$('#aOut').innerHTML=`<h3 class="sec">Comparative Balance Sheet</h3>${comp(KB)}<h3 class="sec">Comparative Income Statement</h3>${comp(KI)}<h3 class="sec">Common-Size Balance Sheet</h3><p class="mut">Assets ÷ Total assets × 100; liabilities &amp; equity ÷ Total liabilities &amp; equity × 100.</p><div class="two"><div>${cs(KB.slice(0,7),'ta')}</div><div>${cs(KB.slice(7),'tle')}</div></div><h3 class="sec">Common-Size Income Statement</h3><p class="mut">Each line ÷ Revenue × 100.</p>${cs(KI,'rev')}<h3 class="sec">Ratio Analysis</h3>${ratioTbl()}<p><a class="btn" href="#dashboard">View Dashboard</a><a class="btn s" style="color:var(--ink)" href="#findings">View Findings</a></p>`;
$('#dOut').innerHTML=dashHTML();$('#fOut').innerHTML=findHTML();if(location.hash==='#dashboard')drawCharts();if(location.hash==='#report')buildReport()}
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.k){const v=t.value;S.d[t.dataset.k][t.dataset.i]=v;t.classList.toggle('bad',v!==''&&!(+v>=0)||t.validity.badInput)}else if(t.id==='cn')S.name=t.value;else if(t.id==='cur')S.cur=t.value;else if(t.id==='y0')S.y[0]=t.value;else if(t.id==='y1')S.y[1]=t.value;else return;if(S.demo===1)S.demo=2;update()});
function route(){const ok=['home','about','services','analysis','dashboard','findings','report'],h=location.hash.slice(1),v=ok.includes(h)?h:'home';$$('.view').forEach(e=>e.classList.toggle('on',e.id===v));$$('#nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+v));scrollTo(0,0);if(v==='dashboard')drawCharts();if(v==='report')buildReport()}
addEventListener('hashchange',route);buildForm();syncForm();update();route();

/* ===== Back-end sync: server re-computes the analysis (Netlify Function) ===== */
const API='/.netlify/functions/analyze';let _t;
$('#warn').insertAdjacentHTML('afterend','<p id="srv" class="mut" style="font-size:12.5px;margin:8px 0 0"></p>');
const _update=update;
update=function(){_update();clearTimeout(_t);_t=setTimeout(serverSync,450)};
async function serverSync(){const el=$('#srv');if(!hasData()){el.textContent='';return}
try{const r=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({d:S.d})});if(!r.ok)throw 0;const j=await r.json(),c=overall();
const same=c&&Math.abs(c.m-j.overall.score)<0.01;
el.innerHTML=`Server engine ${j.engine}: <b>${same?'✓ results verified':'⚠ results differ from browser calculation'}</b> · Overall: ${j.overall.label}`+(j.errors.length?'<br>'+j.errors.map(esc).join('<br>'):'')}
catch(e){el.textContent='Offline mode: calculations are running in your browser (server engine not reachable).'}}

/* ===== PDF download (html2pdf.js); falls back to the browser print dialog ===== */
function downloadPDF(){buildReport();if(!window.html2pdf){window.print();return}
html2pdf().set({margin:10,filename:'Financial-Analysis-Report.pdf',image:{type:'jpeg',quality:.95},html2canvas:{scale:2,backgroundColor:'#fff'},jsPDF:{unit:'mm',format:'a4'},pagebreak:{mode:['css','legacy']}}).from($('#rOut')).save().catch(()=>window.print())}
/* ===== Extended findings: trends, strengths, weaknesses, key risks, methodology ===== */
const _findHTML=findHTML;
function insightHTML(){const g=k=>C[0][k]?(C[1][k]-C[0][k])/Math.abs(C[0][k]):null,st=[],wk=[];
R.forEach((r,j)=>{const[a,b]=RV[j],d=a.v!=null&&b.v!=null?(b.v-a.v)*r.dir:0,e=a.v!=null?Math.max(Math.abs(a.v)*.03,.002):0;
if(b.k===0)st.push(`${r.name} is strong at ${fr(r,b.v)}.`);else if(b.k===1&&d>e)st.push(`${r.name} is improving (${fr(r,b.v)}).`);
if(b.k===2)wk.push(`${r.name} is weak at ${fr(r,b.v)}.`);else if(b.k===1&&d<-e)wk.push(`${r.name} is only acceptable (${fr(r,b.v)}) and deteriorating.`)});
const ar=['Profitability','Liquidity','Solvency'].map(n=>[n,area(n).k]).filter(x=>x[1]>0),q=flags().filter(x=>x.q);
const li=a=>a.length?`<ul class="l">${a.map(x=>`<li>${x}</li>`).join('')}</ul>`:'<p class="mut">None identified.</p>';
return `<h3 class="sec">Financial trends, strengths &amp; weaknesses</h3><p><b>Year-on-year:</b> revenue ${sp(g('rev'))}, gross profit ${sp(g('gp'))}, net profit ${sp(g('np'))}, total assets ${sp(g('ta'))}, total liabilities ${sp(g('tl'))}, equity ${sp(g('eq'))}.</p><div class="two"><div class="card"><h3>Strengths</h3>${li(st)}</div><div class="card"><h3>Weaknesses</h3>${li(wk)}</div></div><h3 class="sec">Key financial risks</h3>${li(ar.map(x=>`${x[0]}: ${badge(x[1])}`).concat(q.map(x=>x.t)))}`}
function thrHTML(){const v=(r,x)=>r.t==='p'?pc(x):x.toFixed(2)+'×';
return `<p class="mut">Thresholds are general rules of thumb; acceptable levels vary by industry.</p>`+T(['Ratio','🟢 Low risk','🟡 Moderate risk','🔴 High risk'],R.map(r=>{const[a,b]=r.th;return r.dir>0?TR([r.name,'≥ '+v(r,a),v(r,b)+' to &lt; '+v(r,a),'&lt; '+v(r,b)]):TR([r.name,'≤ '+v(r,a),'&gt; '+v(r,a)+' to '+v(r,b),'&gt; '+v(r,b)])}))+`<ul class="l"><li>Ratios use year-end balances (ROA and ROE are not based on averages).</li><li>Area risk = average of its ratio scores (Low 0, Moderate 1, High 2): below 0.5 Low, below 1.5 Moderate, otherwise High.</li><li>Earnings &amp; working-capital quality counts red flags (receivables or inventory outgrowing sales, net margin down over 2 pp, profit falling while revenue grows, falling equity, net loss): 0 Low, 1–2 Moderate, 3 or more High.</li><li>Any line moving more than 25% is flagged for review.</li><li>Overall health = average of all ten ratio scores: below 0.5 Strong, below 1.0 Satisfactory, below 1.5 Moderate concern, otherwise Weak.</li><li>Interest coverage is n/a when no interest expense is entered.</li></ul>`}
findHTML=function(){return _findHTML()+insightHTML()+'<h3 class="sec">Risk methodology, thresholds &amp; assumptions</h3>'+thrHTML()};
update();
