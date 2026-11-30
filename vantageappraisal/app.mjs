import {appraise,EXAMPLE} from './engine.mjs';
const $=id=>document.getElementById(id);
const fields=Object.keys(EXAMPLE.vehicle);
const money=n=>new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD',maximumFractionDigits:0}).format(n);
const bounds=r=>`${money(r.low)} – ${money(r.high)}`;
function values(){return Object.fromEntries(fields.map(key=>[key,$(key).value.trim()]));}
function clearErrors(){
  $('errorSummary').hidden=true;
  for(const key of fields){$(key).removeAttribute('aria-invalid');$(key+'Error').textContent='';}
}
function errors(result,keys=fields){
  clearErrors();
  const relevant=Object.entries(result.errors||{}).filter(([key])=>keys.includes(key));
  if(!relevant.length) return false;
  for(const [key,message] of relevant){$(key).setAttribute('aria-invalid','true');$(key+'Error').textContent=message;}
  $('errorSummary').textContent=`Check ${relevant.length} field${relevant.length===1?'':'s'} before continuing. ${relevant.map(([key])=>key==='km'?'Kilometres':key[0].toUpperCase()+key.slice(1)).join(', ')}.`;
  $('errorSummary').hidden=false;$('errorSummary').focus();return true;
}
function stage(second,focus=true){
  $('step1').hidden=second;$('step2').hidden=!second;
  $('stepCount').textContent=second?'02 / 02':'01 / 02';
  $('formTitle').textContent=second?'A little more context':'Start with your vehicle';
  if(focus) $(second?'condition':'year').focus();
}
function invalidate(){ $('result').hidden=true;$('result').replaceChildren(); }
function modeNotice(){
  invalidate();clearErrors();
  $('modeNotice').textContent=$('mode').value==='example'?'ILLUSTRATION ONLY · Invented prices, not market evidence. Only the exact loaded scenario can produce a sample range.':'No live estimate is available. You can check the form or try the labeled illustration.';
}
function text(tag,value,className){const el=document.createElement(tag);el.textContent=value;if(className)el.className=className;return el;}
function render(result){
  const root=$('result');root.replaceChildren();
  if(result.status!=='illustration'){
    root.append(text('p','NO ESTIMATE AVAILABLE','eyebrow'));
    const title=text('h2',result.status==='failure'?'This check could not be completed.':'Not enough verified data.');title.id='resultTitle';title.tabIndex=-1;root.append(title);
    root.append(text('p',result.reason));
    root.append(text('p','Next step: request a manual appraisal directly from Vantage through your usual dealer contact. This demo does not send a request or collect contact information.'));
    if($('mode').value==='example') root.append(text('p','Example mode covers only: 2021 Toyota RAV4 XLE AWD · 60,000 km · Good condition · No known accidents, clean title · Greater Toronto Area. No adjustment formula is applied to other vehicles.'));
  }else{
    root.append(text('span','ILLUSTRATION ONLY · NOT A MARKET APPRAISAL','illustration-label'));
    const title=text('h2','Example dealer purchase range');title.id='resultTitle';title.tabIndex=-1;root.append(title);
    root.append(text('p','2021 Toyota RAV4 XLE AWD · 60,000 km · Good condition · Clean history · Greater Toronto Area'));
    const range=text('div',bounds(result.range)+' CAD','purchase-range');range.id='purchaseRange';root.append(range);
    root.append(text('p','Invented example, not an offer from Vantage. Confidence: not assessed — no verified market evidence.'));
    const grid=text('div','','result-grid');
    const left=document.createElement('div');left.append(text('h3','What the illustration is based on'));
    left.append(text('p','Example retail asking range: '+bounds(result.retailRange)+' CAD. Asking prices are not sold, wholesale or trade-in values.'));
    left.append(text('p','Illustrative scenario authored 30 November 2026; not observed listings or book values. No AutoTrader or Canadian Black Book query was made.'));
    const list=document.createElement('ul');for(const row of result.comparables)list.append(text('li',row.id+': '+money(row.price)+' CAD · Invented retail asking price · Same exact vehicle scenario'));left.append(list);
    const right=document.createElement('div');right.append(text('h3','Illustrative dealer deductions'));
    const dl=document.createElement('dl');for(const row of result.deductions){const line=document.createElement('div');line.append(text('dt',row.label),text('dd',bounds(row)));dl.append(line);}right.append(dl);
    right.append(text('p','Low end = lowest example asking price − highest deductions. High end = highest example asking price − lowest deductions. All figures CAD.'));
    right.append(text('p','These allowances are not Vantage’s approved buying policy. No arbitrary age or kilometre depreciation is applied.'));
    grid.append(left,right);root.append(grid);
    root.append(text('p','Illustration only. Not a binding purchase offer. A real estimate needs licensed, dated evidence, dealer buying-policy approval, history review and physical inspection.','disclaimer'));
  }
  root.hidden=false;$('resultTitle').focus();
}
$('next').addEventListener('click',()=>{
  const result=appraise(values());
  if(!errors(result,['year','make','model','trim','km']))stage(true);
});
$('back').addEventListener('click',()=>{clearErrors();stage(false);});
$('vehicleForm').addEventListener('submit',async event=>{
  event.preventDefault();
  if(!$('step1').hidden){$('next').click();return;}
  invalidate();clearErrors();
  const submit=$('submit');submit.disabled=true;submit.textContent='Checking local evidence…';$('vehicleForm').setAttribute('aria-busy','true');
  try{
    // One paint exposes local processing state; no fake network delay or provider spinner.
    await new Promise(resolve=>requestAnimationFrame(resolve));
    const result=appraise(values(),{mode:$('mode').value});
    if(result.status==='invalid'){
      if(Object.keys(result.errors).some(key=>['year','make','model','trim','km'].includes(key)))stage(false,false);
      errors(result);
    }else render(result);
  }catch{
    render({status:'failure',reason:'Not enough verified data; request manual appraisal. No price was calculated. Reset the form or try again. No data was sent.'});
  }finally{submit.disabled=false;submit.textContent='Check purchase range';$('vehicleForm').removeAttribute('aria-busy');}
});
for(const key of fields){$(key).addEventListener('input',()=>{invalidate();if($(key).hasAttribute('aria-invalid')){$(key).removeAttribute('aria-invalid');$(key+'Error').textContent='';}});$(key).addEventListener('change',invalidate);}
$('mode').addEventListener('change',modeNotice);
$('example').addEventListener('click',()=>{
  for(const key of fields)$(key).value=EXAMPLE.vehicle[key];
  $('mode').value='example';modeNotice();stage(true);
});
$('reset').addEventListener('click',()=>{
  $('vehicleForm').reset();$('mode').value='live';clearErrors();modeNotice();stage(false);
});
document.documentElement.dataset.ready='true';
