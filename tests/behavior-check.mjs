import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const base = new URL('../', import.meta.url);
const reports = fs.readFileSync(new URL('../js/reports.js', import.meta.url), 'utf8');
const calc = fs.readFileSync(new URL('../js/calculator.js', import.meta.url), 'utf8');
const reportFn = reports.slice(reports.indexOf('function reportLocalDate('), reports.indexOf('async function renderWeeklyReports('));
const state = {
  settings: { startDate: '2026-12-01' },
  participants: [
    { name: 'Alice', static: '1001', rank: 10 },
    { name: 'Bob', static: '1002', rank: 10 },
    { name: 'Cara', static: '1003', rank: 10 },
    { name: 'Drew', static: '1004', rank: 10 }
  ],
  directions: []
};
const parseLocalDate = value => { const [y,m,d] = value.split('-').map(Number); return new Date(y,m-1,d); };
const context = { state, parseLocalDate, save(){}, Date, Map, Set, String, Number, Array };
vm.createContext(context);
vm.runInContext(reportFn, context);
const rows = [
  { id:'act', run_id:'run1', direction:'goods', action:'activate', status:'approved', created_at:'2026-12-01T10:00:00Z', game_static:'1001', display_name:'Alice' },
  { id:'load', run_id:'run1', direction:'goods', action:'loaded', status:'approved', created_at:'2026-12-02T10:00:00Z', game_static:'1001', display_name:'Alice', helper_statics:['1002','1003'] },
  { id:'del-a', run_id:'run1', direction:'goods', action:'deliver', status:'approved', created_at:'2026-12-03T10:00:00Z', game_static:'1001', display_name:'Alice', quantity:32 },
  { id:'del-d', run_id:'run1', direction:'goods', action:'deliver', status:'approved', created_at:'2026-12-03T11:00:00Z', game_static:'1004', display_name:'Drew', quantity:32 }
];
context.syncApprovedReportsIntoWeek(rows);
let dir = state.directions.find(x=>x.type==='Товары');
assert.ok(dir, 'goods direction created');
let day = dir.days.find(x=>x.autoContractRunId==='run1') || dir.days[0];
assert.deepEqual(JSON.parse(JSON.stringify(dir.participants.map(x=>x.static).sort())), ['1001','1004']);
assert.equal(dir.participants.find(x=>x.static==='1001').flight, true, 'deliverer who loaded has a checkbox marker');
assert.equal(dir.participants.find(x=>x.static==='1004').flight, false);
assert.deepEqual(JSON.parse(JSON.stringify(day.loadingParticipants.map(x=>x.static).sort())), ['1002','1003'], 'load-only people stay in separate list');
rows.push({ id:'del-b', run_id:'run1', direction:'goods', action:'deliver', status:'approved', created_at:'2026-12-04T10:00:00Z', game_static:'1002', display_name:'Bob', quantity:32 });
context.syncApprovedReportsIntoWeek(rows);
dir = state.directions.find(x=>x.type==='Товары'); day=dir.days.find(x=>x.autoContractRunId==='run1') || dir.days[0];
assert.ok(dir.participants.some(x=>x.static==='1002' && x.flight), 'loader who later delivers moves to main table with loading marker');
assert.ok(!day.loadingParticipants.some(x=>x.static==='1002'), 'promoted loader is removed from loading-only list');


// An active run survives a week-boundary change and a deleted direction; its accepted progress is rebuilt once.
state.settings.startDate='2026-12-08';
context.syncApprovedReportsIntoWeek(rows,[{id:'run1',status:'active'}]);
dir=state.directions.find(x=>x.type==='Товары');
assert.ok(dir.participants.some(x=>x.static==='1001') && dir.participants.some(x=>x.static==='1002'),'active run keeps all accepted deliveries across week boundary');
assert.equal(dir.days.filter(x=>x.autoContractRunId==='run1').length,1,'active run has exactly one day card');
state.directions=[];
context.syncApprovedReportsIntoWeek(rows,[{id:'run1',status:'active'}]);
dir=state.directions.find(x=>x.type==='Товары');
assert.ok(dir && dir.participants.length===3,'deleted direction can be rebuilt from approved report history');
assert.equal(dir.days.filter(x=>x.autoContractRunId==='run1').length,1,'recreated direction does not duplicate the active run day');

// Verify the 40,000 loading fund is split over unique people from the separate list + checked main rows.
const earningsFn = calc.slice(calc.indexOf('function calcParticipantEarnings('), calc.indexOf('\nfunction getPayouts('));
const earningsContext = {
  state: {
    directions: [{ type:'Товары', days:[{id:'d1', loadingParticipants:[{name:'Alice',static:'1001'},{name:'Bob',static:'1002'}]}], participants:[{dayId:'d1',name:'Alice',static:'1001',amount:0,flight:true}] }],
    participants: state.participants
  },
  CONTRACTS: {'Товары':{flightBonus:40000}},
  getCompletedContracts(){return [];},
  checkContract(){return {totalAmount:0,isClosed:false,dayFund:0};},
  rankCoeff(){return 1;},
  Number, String, Math, Object
};
vm.createContext(earningsContext);
vm.runInContext(earningsFn, earningsContext);
const alice = vm.runInContext("calcParticipantEarnings(state.participants.find(p=>p.static==='1001'))", earningsContext);
const bob = vm.runInContext("calcParticipantEarnings(state.participants.find(p=>p.static==='1002'))", earningsContext);
assert.equal(alice.extraFlight, 20000);
assert.equal(bob.extraFlight, 20000);
assert.equal(alice.extraFlight + bob.extraFlight, 40000, 'duplicate static across loader roster and checked row is counted once');
console.log('STONE FAMILY V5 behavior checks passed');
