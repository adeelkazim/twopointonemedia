// No observed market data. This fixture exists only to explain the interface and arithmetic.
export const EXAMPLE = {
  vehicle:{year:'2021',make:'Toyota',model:'RAV4',trim:'XLE AWD',km:'60000',condition:'good',history:'clean',region:'GTA'},
  currency:'CAD', basis:'retail-asking',
  provenance:{kind:'invented-example',date:'2026-11-30',label:'Illustrative scenario authored 30 November 2026. Not observed listings or book values.'},
  comparables:[{id:'EXAMPLE-A',price:28000},{id:'EXAMPLE-B',price:30000},{id:'EXAMPLE-C',price:32000}],
  deductions:[{label:'Dealer margin',low:2500,high:3500},{label:'Reconditioning allowance',low:1000,high:2000},{label:'Risk allowance',low:500,high:1000}]
};
export function appraise(vehicle, {mode='live',fixture=EXAMPLE}={}) {
  const unavailable={status:'unavailable',reason:'Not enough verified data; request manual appraisal. Live valuation sources are not connected.'};
  const fields=['year','make','model','trim','km','condition','history','region'];
  const errors={};
  for(const key of fields) if(!String(vehicle?.[key]??'').trim()) errors[key]='This field is required.';
  if(!/^\d{4}$/.test(String(vehicle?.year)) || Number(vehicle.year)<1900 || Number(vehicle.year)>2100) errors.year='Enter a four-digit vehicle year (1900–2100).';
  if(!/^\d+$/.test(String(vehicle?.km)) || Number(vehicle.km)>2000000) errors.km='Enter whole kilometres between 0 and 2,000,000.';
  if(Object.keys(errors).length) return {status:'invalid',reason:'Check the highlighted vehicle details.',errors};
  if(mode!=='example') return unavailable;
  const invalidEvidence={status:'insufficient',reason:'Not enough verified data; request manual appraisal. No matching illustrative scenario is available.'};
  const validBounds=d=>d && Number.isFinite(d.low) && Number.isFinite(d.high) && d.low>=0 && d.low<=d.high && typeof d.label==='string' && d.label.length>0;
  if(!fixture || fixture.currency!=='CAD' || fixture.basis!=='retail-asking' || fixture.provenance?.kind!=='invented-example' || !/^\d{4}-\d{2}-\d{2}$/.test(fixture.provenance.date) || !Number.isFinite(Date.parse(fixture.provenance.date)) || !Array.isArray(fixture.comparables) || fixture.comparables.length<3 || fixture.comparables.some(c=>!c || !c.id || !Number.isFinite(c.price) || c.price<=0) || !Array.isArray(fixture.deductions) || fixture.deductions.length<1 || !fixture.deductions.every(validBounds) || fields.some(key=>String(vehicle[key]).trim().toLowerCase()!==String(fixture.vehicle?.[key]).toLowerCase())) return invalidEvidence;
  if(new Date(fixture.provenance.date).toISOString().slice(0,10)!==fixture.provenance.date || new Set(fixture.comparables.map(c=>c.id)).size!==fixture.comparables.length) return invalidEvidence;
  const prices=fixture.comparables.map(c=>c.price);
  const retailRange={low:Math.min(...prices),high:Math.max(...prices)};
  if(retailRange.low-fixture.deductions.reduce((n,d)=>n+d.high,0)<=0) return invalidEvidence;
  return {status:'illustration',currency:fixture.currency,basis:fixture.basis,provenance:fixture.provenance,retailRange,
    range:{low:retailRange.low-fixture.deductions.reduce((n,d)=>n+d.high,0),high:retailRange.high-fixture.deductions.reduce((n,d)=>n+d.low,0)},
    deductions:fixture.deductions,comparables:fixture.comparables};
}
