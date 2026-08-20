(function(){
try {

// ==== Bootstrap ====
migrateOldAttendanceKeys();
let appData = loadAppData();

function firstOrEmpty(arr){ return arr.length ? arr[0] : ''; }

if(!appData.terminals[appData.activeTerminal]) appData.activeTerminal = firstOrEmpty(terminalIds(appData));
let currentTerminal = appData.activeTerminal;
let currentYear = appData.activeYear && getYear(appData, currentTerminal, appData.activeYear) ? appData.activeYear : firstOrEmpty(yearIds(appData, currentTerminal));
let currentSection = appData.activeSection && getSection(appData, currentTerminal, currentYear, appData.activeSection) ? appData.activeSection : firstOrEmpty(sectionIds(appData, currentTerminal, currentYear));

let currentBranchFilter = 'ALL';
let currentMarks = {};
let lastMarkedRoll = null;
let searchTerm = '';
let manageDept = null;
let manageYear = null;
let manageSection = null;

function persistActive(){
  appData.activeTerminal = currentTerminal;
  appData.activeYear = currentYear;
  appData.activeSection = currentSection;
  saveAppData(appData);
}

// ==== Element refs ====
const terminalSelect = document.getElementById('terminalSelect');
const yearSelect = document.getElementById('yearSelect');
const sectionSelect = document.getElementById('sectionSelect');
const branchSelect = document.getElementById('branchSelect');
const dateInput = document.getElementById('dateInput');
const searchInput = document.getElementById('searchInput');
const registerList = document.getElementById('registerList');
const toast = document.getElementById('toast');
const dirSectionSelect = document.getElementById('dirSectionSelect');
const riskSectionSelect = document.getElementById('riskSectionSelect');
const riskThreshold = document.getElementById('riskThreshold');

function todayStr(){ return new Date().toISOString().slice(0,10); }
dateInput.value = todayStr();

const STATUS_META = {
  present: { label: 'P', title: 'Present' },
  absent: { label: 'A', title: 'Absent' },
  medical: { label: 'M', title: 'Medical Leave' }
};

// ==== Terminal / Year / Section population ====
function populateTerminalSelect(){
  const ids = terminalIds(appData);
  terminalSelect.innerHTML = ids.map(id => `<option value="${id}">${appData.terminals[id].name}</option>`).join('');
  terminalSelect.value = currentTerminal;
}

function populateYearSelect(){
  const ids = yearIds(appData, currentTerminal);
  if(ids.length === 0){
    yearSelect.innerHTML = `<option value="">No years yet</option>`;
  } else {
    yearSelect.innerHTML = ids.map(id => `<option value="${id}">${getYear(appData, currentTerminal, id).name}</option>`).join('');
  }
  yearSelect.value = currentYear || '';
}

function populateSectionSelectEl(el){
  const ids = sectionIds(appData, currentTerminal, currentYear);
  if(ids.length === 0){
    el.innerHTML = `<option value="">No sections yet</option>`;
  } else {
    el.innerHTML = ids.map(id => `<option value="${id}">Section ${getSection(appData, currentTerminal, currentYear, id).name}</option>`).join('');
  }
  el.value = currentSection || '';
}

function populateAllSectionSelects(){
  populateSectionSelectEl(sectionSelect);
  populateSectionSelectEl(dirSectionSelect);
  populateSectionSelectEl(riskSectionSelect);
}

function populateBranchSelect(){
  const branches = getBranches(appData, currentTerminal);
  branchSelect.innerHTML = '<option value="ALL">All branches</option>' +
    branches.map(b => `<option value="${b}">${b}</option>`).join('');
  branchSelect.value = currentBranchFilter;
  branchSelect.parentElement.style.display = branches.length ? '' : 'none';
}

function onTerminalOrYearOrSectionChanged(){
  populateBranchSelect();
  currentBranchFilter = 'ALL';
  branchSelect.value = 'ALL';
  searchTerm = '';
  searchInput.value = '';
  loadForDateAndSection();
  persistActive();
}

terminalSelect.addEventListener('change', () => {
  currentTerminal = terminalSelect.value;
  currentYear = firstOrEmpty(yearIds(appData, currentTerminal));
  populateYearSelect();
  currentSection = firstOrEmpty(sectionIds(appData, currentTerminal, currentYear));
  populateAllSectionSelects();
  document.getElementById('instituteName').textContent = appData.institute;
  onTerminalOrYearOrSectionChanged();
});

yearSelect.addEventListener('change', () => {
  currentYear = yearSelect.value;
  currentSection = firstOrEmpty(sectionIds(appData, currentTerminal, currentYear));
  populateAllSectionSelects();
  onTerminalOrYearOrSectionChanged();
});

sectionSelect.addEventListener('change', () => {
  currentSection = sectionSelect.value;
  onTerminalOrYearOrSectionChanged();
});

dirSectionSelect.addEventListener('change', () => { renderDirectory(); });
riskSectionSelect.addEventListener('change', renderAtRisk);
riskThreshold.addEventListener('change', renderAtRisk);

// ==== Student list for current selection ====
function activeStudents(){
  const section = getSection(appData, currentTerminal, currentYear, currentSection);
  return section ? section.students : [];
}

function visibleStudents(){
  let list = activeStudents();
  if(currentBranchFilter !== 'ALL') list = list.filter(s => s.branch === currentBranchFilter);
  if(searchTerm.trim() !== ''){
    const q = searchTerm.trim().toLowerCase();
    list = list.filter(s => s.name.toLowerCase().includes(q) || String(s.roll) === q);
  }
  return list;
}

function hasValidSelection(){
  return !!(currentTerminal && currentYear && currentSection && getSection(appData, currentTerminal, currentYear, currentSection));
}

// ==== Register rendering ====
function renderRegister(){
  registerList.innerHTML = "";
  if(!hasValidSelection()){
    registerList.innerHTML = '<div class="empty">No section set up yet for this department/year. Go to the Manage tab to add one.</div>';
    updateSummary();
    return;
  }
  const students = visibleStudents();
  if(students.length === 0){
    registerList.innerHTML = '<div class="empty">No students match your search or filters.</div>';
    lastMarkedRoll = null;
    updateSummary();
    return;
  }
  students.forEach(s => {
    const row = document.createElement('div');
    row.className = 'row';
    row.tabIndex = 0;
    row.dataset.roll = s.roll;
    const status = currentMarks[s.roll];
    const justMarked = String(s.roll) === String(lastMarkedRoll);
    const buttons = Object.entries(STATUS_META).map(([key, meta]) => {
      const active = status === key;
      const stampClass = (active && justMarked) ? ' just-marked' : '';
      return `<button class="status-btn ${active ? key : ''}${stampClass}" data-roll="${s.roll}" data-status="${key}" title="${meta.title}">${meta.label}</button>`;
    }).join('');
    row.innerHTML = `
      <div class="roll">${s.roll}.</div>
      ${s.branch ? `<div class="branch-badge ${s.branch}">${s.branch}</div>` : ''}
      <div class="name" data-roll="${s.roll}" data-name="${String(s.name).replace(/"/g, '&quot;')}">${s.name}</div>
      <div class="status-group">${buttons}</div>
    `;
    registerList.appendChild(row);
  });
  lastMarkedRoll = null;
  updateSummary();
}

function setMark(roll, status){
  if(currentMarks[roll] === status){
    delete currentMarks[roll];
    lastMarkedRoll = null;
  } else {
    currentMarks[roll] = status;
    lastMarkedRoll = roll;
  }
  renderRegister();
}

registerList.addEventListener('click', (e) => {
  const btn = e.target.closest('.status-btn');
  if(btn){ setMark(btn.dataset.roll, btn.dataset.status); return; }
  const nameEl = e.target.closest('.name[data-roll]');
  if(nameEl){ showStudentTrend(nameEl.dataset.roll, nameEl.dataset.name); }
});

registerList.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if(!['p','a','m'].includes(key)) return;
  const row = e.target.closest('.row[tabindex]');
  if(!row) return;
  const roll = row.dataset.roll;
  const statusMap = { p: 'present', a: 'absent', m: 'medical' };
  setMark(roll, statusMap[key]);
  e.preventDefault();
  requestAnimationFrame(() => {
    const newRow = registerList.querySelector(`.row[data-roll="${roll}"]`);
    if(newRow) newRow.focus();
  });
});

searchInput.addEventListener('input', () => { searchTerm = searchInput.value; renderRegister(); });

function animateNumber(el, newValue){
  const oldValue = parseInt(el.textContent, 10) || 0;
  if(oldValue === newValue){ el.textContent = newValue; return; }
  const duration = 350;
  const start = performance.now();
  function step(now){
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(oldValue + (newValue - oldValue) * eased);
    if(progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function updateSummary(){
  const visible = visibleStudents();
  const visibleRolls = new Set(visible.map(s => String(s.roll)));
  const relevantMarks = Object.entries(currentMarks).filter(([roll]) => visibleRolls.has(String(roll)));
  const markedCount = relevantMarks.length;
  animateNumber(document.getElementById('cTotal'), visible.length);
  animateNumber(document.getElementById('cPresent'), relevantMarks.filter(([,v]) => v === 'present').length);
  animateNumber(document.getElementById('cAbsent'), relevantMarks.filter(([,v]) => v === 'absent').length);
  animateNumber(document.getElementById('cMedical'), relevantMarks.filter(([,v]) => v === 'medical').length);

  const pct = visible.length ? Math.round((markedCount / visible.length) * 100) : 0;
  document.getElementById('progressFill').style.width = pct + '%';
  document.getElementById('progressLabel').textContent = `${markedCount} of ${visible.length} marked`;

  const stampEl = document.getElementById('stampComplete');
  if(visible.length > 0 && markedCount === visible.length) stampEl.classList.add('show');
  else stampEl.classList.remove('show');
}

// ==== Storage keys (now scoped by department + year + section) ====
function storageKey(terminal, year, section, dateStr){
  return `attendance:${terminal}:${year}:${section}:${dateStr}`;
}

function loadForDateAndSection(){
  currentMarks = {};
  if(hasValidSelection()){
    const raw = localStorage.getItem(storageKey(currentTerminal, currentYear, currentSection, dateInput.value));
    if(raw){
      try{ currentMarks = JSON.parse(raw).marks || {}; }catch(e){}
    }
  }
  renderRegister();
}
dateInput.addEventListener('change', loadForDateAndSection);

// ==== Bulk actions (with undo) ====
document.getElementById('bulkAllPresent').addEventListener('click', () => {
  const snapshot = { ...currentMarks };
  visibleStudents().forEach(s => { currentMarks[s.roll] = 'present'; });
  lastMarkedRoll = null;
  renderRegister();
  showUndoSnackbar('Marked everyone shown as Present.', () => { currentMarks = snapshot; renderRegister(); });
});

document.getElementById('bulkRestAbsent').addEventListener('click', () => {
  const snapshot = { ...currentMarks };
  visibleStudents().forEach(s => { if(currentMarks[s.roll] === undefined) currentMarks[s.roll] = 'absent'; });
  lastMarkedRoll = null;
  renderRegister();
  showUndoSnackbar('Marked unmarked students as Absent.', () => { currentMarks = snapshot; renderRegister(); });
});

document.getElementById('bulkClear').addEventListener('click', () => {
  confirmAction('This clears every mark currently shown (not yet saved).', () => {
    const snapshot = { ...currentMarks };
    visibleStudents().forEach(s => { delete currentMarks[s.roll]; });
    lastMarkedRoll = null;
    renderRegister();
    showUndoSnackbar('Cleared all marks shown.', () => { currentMarks = snapshot; renderRegister(); });
  });
});

// ==== Save ====
document.getElementById('saveBtn').addEventListener('click', () => {
  if(!hasValidSelection()){ toast.textContent = 'Set up a department, year, and section first (Manage tab).'; toast.style.color = 'var(--absent)'; return; }
  const dateStr = dateInput.value;
  const existing = localStorage.getItem(storageKey(currentTerminal, currentYear, currentSection, dateStr));
  if(existing){
    confirmAction(`A register for this section on ${dateStr} is already saved. Overwrite it with what's shown now?`, doSave);
  } else {
    doSave();
  }
});

function doSave(){
  const dateStr = dateInput.value;
  const payload = { date: dateStr, terminal: currentTerminal, year: currentYear, section: currentSection, marks: currentMarks, savedAt: new Date().toISOString() };
  try{
    localStorage.setItem(storageKey(currentTerminal, currentYear, currentSection, dateStr), JSON.stringify(payload));
    const vals = Object.values(currentMarks);
    toast.style.color = 'var(--present)';
    toast.textContent = `Saved — ${vals.filter(v=>v==='present').length} present, ${vals.filter(v=>v==='absent').length} absent, ${vals.filter(v=>v==='medical').length} on leave.`;
    setTimeout(() => toast.textContent = '', 2800);
  }catch(e){
    toast.textContent = 'Could not save — try again.';
    toast.style.color = 'var(--absent)';
  }
}

// ==== CSV export / import ====
document.getElementById('exportBtn').addEventListener('click', () => {
  if(!hasValidSelection()) return;
  const deptName = appData.terminals[currentTerminal].name;
  const yearName = getYear(appData, currentTerminal, currentYear).name;
  const sectionName = getSection(appData, currentTerminal, currentYear, currentSection).name;
  const rows = [['Roll No', 'Branch', 'Name', 'Status', 'Date', 'Section', 'Year', 'Department']];
  visibleStudents().forEach(s => {
    const mark = currentMarks[s.roll];
    const label = mark === 'present' ? 'Present' : mark === 'absent' ? 'Absent' : mark === 'medical' ? 'Medical Leave' : 'Unmarked';
    rows.push([s.roll, s.branch || '', s.name, label, dateInput.value, sectionName, yearName, deptName]);
  });
  const csv = rows.map(r => r.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `attendance_${deptName}_${yearName}_Section${sectionName}_${dateInput.value}.csv`.replace(/\s+/g, '');
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
});

function parseCSVLine(line){
  const result = []; let cur = ''; let inQuotes = false;
  for(let i = 0; i < line.length; i++){
    const c = line[i];
    if(inQuotes){
      if(c === '"' && line[i+1] === '"'){ cur += '"'; i++; }
      else if(c === '"'){ inQuotes = false; }
      else cur += c;
    } else {
      if(c === '"') inQuotes = true;
      else if(c === ','){ result.push(cur); cur = ''; }
      else cur += c;
    }
  }
  result.push(cur);
  return result;
}

const importBtn = document.getElementById('importBtn');
const importFile = document.getElementById('importFile');
importBtn.addEventListener('click', () => importFile.click());

function findTerminalIdByName(name){
  return terminalIds(appData).find(id => appData.terminals[id].name.toLowerCase() === name.toLowerCase());
}
function findYearIdByName(terminalId, name){
  return yearIds(appData, terminalId).find(id => getYear(appData, terminalId, id).name.toLowerCase() === name.toLowerCase());
}
function findSectionIdByName(terminalId, yearId, name){
  return sectionIds(appData, terminalId, yearId).find(id => getSection(appData, terminalId, yearId, id).name.toLowerCase() === name.toLowerCase());
}

importFile.addEventListener('change', () => {
  const file = importFile.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try{
      const lines = reader.result.split(/\r?\n/).filter(l => l.trim() !== '');
      const header = parseCSVLine(lines[0]).map(h => h.trim());
      const expected = ['Roll No', 'Branch', 'Name', 'Status', 'Date', 'Section', 'Year', 'Department'];
      if(expected.some((h, i) => header[i] !== h)){
        toast.style.color = 'var(--absent)';
        toast.textContent = 'That file doesn\'t match the expected export format.';
        setTimeout(() => toast.textContent = '', 3000);
        return;
      }
      const statusMap = { 'Present': 'present', 'Absent': 'absent', 'Medical Leave': 'medical' };
      const newMarks = {};
      let importedDate = null, deptName = null, yearName = null, sectionName = null;
      lines.slice(1).forEach(line => {
        const [roll, , , status, date, section, year, dept] = parseCSVLine(line);
        if(statusMap[status]) newMarks[roll] = statusMap[status];
        importedDate = date; sectionName = section; yearName = year; deptName = dept;
      });
      const tId = deptName ? findTerminalIdByName(deptName) : null;
      if(tId){
        currentTerminal = tId;
        const yId = yearName ? findYearIdByName(tId, yearName) : null;
        if(yId){
          currentYear = yId;
          const sId = sectionName ? findSectionIdByName(tId, yId, sectionName) : null;
          if(sId) currentSection = sId;
        }
      }
      populateTerminalSelect(); populateYearSelect(); populateAllSectionSelects(); populateBranchSelect();
      currentBranchFilter = 'ALL'; searchTerm = ''; searchInput.value = '';
      if(importedDate) dateInput.value = importedDate;
      currentMarks = newMarks;
      renderRegister();
      persistActive();
      toast.style.color = 'var(--present)';
      toast.textContent = `Imported ${Object.keys(newMarks).length} marks from ${file.name}.`;
      setTimeout(() => toast.textContent = '', 3000);
    }catch(err){
      toast.style.color = 'var(--absent)';
      toast.textContent = 'Could not read that file.';
      setTimeout(() => toast.textContent = '', 3000);
    }
    importFile.value = '';
  };
  reader.readAsText(file);
});

// ==== Excel export / import ====
function normalizeImportedDate(val, fallback){
  if(val instanceof Date) return val.toISOString().slice(0,10);
  if(typeof val === 'number'){
    const excelEpoch = Date.UTC(1899, 11, 30);
    return new Date(excelEpoch + val * 24 * 60 * 60 * 1000).toISOString().slice(0,10);
  }
  const str = String(val).trim();
  if(/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const parsed = new Date(str);
  if(!isNaN(parsed.getTime())) return parsed.toISOString().slice(0,10);
  return fallback;
}

function parseImportedRows(rows){
  let deptName=null, yearName=null, sectionName=null, importedDate=null;
  const metaRow = rows.find(r => r && String(r[0]).trim().toLowerCase() === 'department');
  if(metaRow){
    for(let i=0;i<metaRow.length;i+=2){
      const key = String(metaRow[i]||'').trim().toLowerCase();
      const val = metaRow[i+1];
      if(key==='department') deptName = val;
      if(key==='year') yearName = val;
      if(key==='section') sectionName = val;
      if(key==='date') importedDate = val;
    }
  }
  const headerIdx = rows.findIndex(r => r && String(r[0]).trim().toLowerCase() === 'roll no');
  if(headerIdx === -1) throw new Error('No "Roll No" header row found — file format not recognized.');
  const header = rows[headerIdx].map(h => String(h).trim());
  const rollIdx = header.indexOf('Roll No');
  const statusIdx = header.indexOf('Status');
  const statusMap = { 'Present':'present', 'Absent':'absent', 'Medical Leave':'medical' };
  const newMarks = {};
  for(let i=headerIdx+1; i<rows.length; i++){
    const row = rows[i];
    if(!row || row.length===0 || row[rollIdx]===undefined || row[rollIdx]==='') continue;
    const roll = String(row[rollIdx]).trim();
    const status = String(row[statusIdx] || '').trim();
    if(statusMap[status]) newMarks[roll] = statusMap[status];
  }
  return { deptName, yearName, sectionName, importedDate, newMarks };
}

function xlsxAvailable(){
  if(typeof XLSX === 'undefined'){
    toast.style.color = 'var(--absent)';
    toast.textContent = 'The Excel library didn\'t load (check your internet connection) — try again, or use CSV instead.';
    setTimeout(() => toast.textContent = '', 3500);
    return false;
  }
  return true;
}

document.getElementById('exportExcelBtn').addEventListener('click', () => {
  if(!hasValidSelection() || !xlsxAvailable()) return;
  const deptName = appData.terminals[currentTerminal].name;
  const yearName = getYear(appData, currentTerminal, currentYear).name;
  const sectionName = getSection(appData, currentTerminal, currentYear, currentSection).name;
  const rows = [
    [`${appData.institute} — Attendance Register`],
    [],
    ['Department', deptName, 'Year', yearName, 'Section', sectionName, 'Date', dateInput.value],
    [],
    ['Roll No', 'Branch', 'Name', 'Status']
  ];
  visibleStudents().forEach(s => {
    const mark = currentMarks[s.roll];
    const label = mark === 'present' ? 'Present' : mark === 'absent' ? 'Absent' : mark === 'medical' ? 'Medical Leave' : 'Unmarked';
    rows.push([s.roll, s.branch || '', s.name, label]);
  });
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [{ wch: 9 }, { wch: 10 }, { wch: 28 }, { wch: 15 }];
  if(!ws['!merges']) ws['!merges'] = [];
  ws['!merges'].push({ s: { r: 0, c: 0 }, e: { r: 0, c: 3 } });
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Attendance');
  const filename = `attendance_${deptName}_${yearName}_Section${sectionName}_${dateInput.value}.xlsx`.replace(/\s+/g, '');
  XLSX.writeFile(wb, filename);
});

const importExcelBtn = document.getElementById('importExcelBtn');
const importExcelFile = document.getElementById('importExcelFile');
importExcelBtn.addEventListener('click', () => { if(xlsxAvailable()) importExcelFile.click(); });

importExcelFile.addEventListener('change', () => {
  const file = importExcelFile.files[0];
  if(!file) return;
  if(!xlsxAvailable()){ importExcelFile.value = ''; return; }
  const reader = new FileReader();
  reader.onload = (e) => {
    try{
      const data = new Uint8Array(e.target.result);
      const wb = XLSX.read(data, { type: 'array' });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
      const { deptName, yearName, sectionName, importedDate, newMarks } = parseImportedRows(rows);

      const tId = deptName ? findTerminalIdByName(String(deptName)) : null;
      if(tId){
        currentTerminal = tId;
        const yId = yearName ? findYearIdByName(tId, String(yearName)) : null;
        if(yId){
          currentYear = yId;
          const sId = sectionName ? findSectionIdByName(tId, yId, String(sectionName)) : null;
          if(sId) currentSection = sId;
        }
      }
      populateTerminalSelect(); populateYearSelect(); populateAllSectionSelects(); populateBranchSelect();
      currentBranchFilter = 'ALL'; searchTerm = ''; searchInput.value = '';
      if(importedDate) dateInput.value = normalizeImportedDate(importedDate, dateInput.value);
      currentMarks = newMarks;
      renderRegister();
      persistActive();
      toast.style.color = 'var(--present)';
      toast.textContent = `Imported ${Object.keys(newMarks).length} marks from ${file.name}.`;
      setTimeout(() => toast.textContent = '', 3000);
    }catch(err){
      toast.style.color = 'var(--absent)';
      toast.textContent = err.message && err.message.includes('Roll No')
        ? 'That file doesn\'t match the expected format (no "Roll No" column found).'
        : 'Could not read that Excel file.';
      setTimeout(() => toast.textContent = '', 3500);
    }
    importExcelFile.value = '';
  };
  reader.readAsArrayBuffer(file);
});

// ==== Tabs ====
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(`panel-${tab.dataset.tab}`).classList.add('active');
    if(tab.dataset.tab === 'history') loadHistory();
    if(tab.dataset.tab === 'directory') renderDirectory();
    if(tab.dataset.tab === 'atrisk') renderAtRisk();
    if(tab.dataset.tab === 'manage') renderManageTab();
  });
});

// ==== Directory ====
const DEFAULT_CHART_COLORS = ['#2B5B8C', '#6F5B3E', '#97740A', '#B24A1C', '#6D4FC2', '#1E8A5F', '#D6432E', '#4C6E8C'];

function renderBranchChart(sectionId){
  const chartEl = document.getElementById('branchChart');
  const chartCard = chartEl.closest('.chart-card');
  const branches = getBranches(appData, currentTerminal);
  if(branches.length === 0){
    chartCard.style.display = 'none';
    return;
  }
  chartCard.style.display = '';
  const students = activeStudents();
  const counts = branches.map(b => students.filter(s => s.branch === b).length);
  const max = Math.max(...counts, 1);
  chartEl.innerHTML = branches.map((b, i) => {
    const count = counts[i];
    const pct = Math.round((count / max) * 100);
    const color = DEFAULT_CHART_COLORS[i % DEFAULT_CHART_COLORS.length];
    return `
      <div class="chart-bar-row">
        <div class="chart-bar-label">${b}</div>
        <div class="chart-bar-track"><div class="chart-bar-fill" style="width:${pct}%; background:${color};"></div></div>
        <div class="chart-bar-count">${count}</div>
      </div>
    `;
  }).join('');
}

function renderDirectory(){
  const directoryList = document.getElementById('directoryList');
  if(!currentTerminal || !currentYear){
    directoryList.innerHTML = '<div class="empty">No years set up for this department yet. Use the Manage tab.</div>';
    document.querySelector('.chart-card').style.display = 'none';
    return;
  }
  populateSectionSelectEl(dirSectionSelect);
  const sectionId = dirSectionSelect.value;
  renderBranchChart(sectionId);
  const section = getSection(appData, currentTerminal, currentYear, sectionId);
  if(!section){
    directoryList.innerHTML = '<div class="empty">No sections set up for this year yet. Use the Manage tab.</div>';
    return;
  }
  const branches = getBranches(appData, currentTerminal);
  directoryList.innerHTML = '';
  if(branches.length === 0){
    const groupEl = document.createElement('div');
    groupEl.className = 'branch-group';
    groupEl.innerHTML = `
      <div class="branch-group-header"><span>All students</span><span class="branch-group-count">${section.students.length} students</span></div>
      ${section.students.map(s => `<div class="branch-student-row"><span class="roll">${s.roll}.</span><span>${s.name}</span></div>`).join('')}
    `;
    directoryList.appendChild(groupEl);
    return;
  }
  branches.forEach(branch => {
    const group = section.students.filter(s => s.branch === branch);
    const groupEl = document.createElement('div');
    groupEl.className = 'branch-group';
    groupEl.innerHTML = `
      <div class="branch-group-header"><span>${branch}</span><span class="branch-group-count">${group.length} students</span></div>
      ${group.map(s => `<div class="branch-student-row"><span class="roll">${s.roll}.</span><span>${s.name}</span></div>`).join('')}
    `;
    directoryList.appendChild(groupEl);
  });
}

// ==== At Risk ====
function computeAttendanceStats(terminal, year, sectionId){
  const prefix = `attendance:${terminal}:${year}:${sectionId}:`;
  const keys = Object.keys(localStorage).filter(k => k.startsWith(prefix));
  const stats = {};
  keys.forEach(k => {
    try{
      const rec = JSON.parse(localStorage.getItem(k));
      Object.entries(rec.marks || {}).forEach(([roll, status]) => {
        if(!stats[roll]) stats[roll] = { present: 0, absent: 0, medical: 0 };
        stats[roll][status] = (stats[roll][status] || 0) + 1;
      });
    }catch(e){}
  });
  return stats;
}

function renderAtRisk(){
  const atRiskList = document.getElementById('atRiskList');
  if(!currentTerminal || !currentYear){
    atRiskList.innerHTML = '<div class="empty">No years set up for this department yet. Use the Manage tab.</div>';
    return;
  }
  populateSectionSelectEl(riskSectionSelect);
  const sectionId = riskSectionSelect.value;
  const section = getSection(appData, currentTerminal, currentYear, sectionId);
  if(!section){
    atRiskList.innerHTML = '<div class="empty">No sections set up for this year yet.</div>';
    return;
  }
  const threshold = Number(riskThreshold.value);
  const stats = computeAttendanceStats(currentTerminal, currentYear, sectionId);
  const rows = [];
  section.students.forEach(s => {
    const st = stats[s.roll];
    if(!st) return;
    const countedDays = st.present + st.absent;
    if(countedDays === 0) return;
    const pct = Math.round((st.present / countedDays) * 100);
    if(pct < threshold) rows.push({ student: s, pct, present: st.present, total: countedDays });
  });
  rows.sort((a, b) => a.pct - b.pct);
  if(rows.length === 0){
    atRiskList.innerHTML = '<div class="empty">No students below this threshold — or no attendance history saved yet for this section.</div>';
    return;
  }
  atRiskList.innerHTML = rows.map(r => `
    <div class="risk-card">
      ${r.student.branch ? `<div class="branch-badge ${r.student.branch}">${r.student.branch}</div>` : ''}
      <div class="risk-name">${r.student.roll}. ${r.student.name}</div>
      <div class="risk-detail">${r.present}/${r.total} days</div>
      <div class="risk-pct">${r.pct}%</div>
    </div>
  `).join('');
}

// ==== Modal system ====
const modalOverlay = document.getElementById('modalOverlay');
const modalBox = document.getElementById('modalBox');
function showModal(html){ modalBox.innerHTML = html; modalOverlay.classList.add('show'); }
function closeModal(){ modalOverlay.classList.remove('show'); modalBox.innerHTML = ''; }
modalOverlay.addEventListener('click', (e) => { if(e.target === modalOverlay) closeModal(); });
document.addEventListener('keydown', (e) => { if(e.key === 'Escape') closeModal(); });

function confirmAction(message, onConfirm){
  showModal(`
    <div class="modal-title">Are you sure?</div>
    <div class="modal-body-text">${message}</div>
    <div class="modal-actions">
      <button class="modal-btn" id="confirmCancel">Cancel</button>
      <button class="modal-btn danger" id="confirmOk">Confirm</button>
    </div>
  `);
  document.getElementById('confirmCancel').addEventListener('click', closeModal);
  document.getElementById('confirmOk').addEventListener('click', () => { closeModal(); onConfirm(); });
}

function promptModal(title, initialValue, onSave){
  showModal(`
    <div class="modal-title">${title}</div>
    <input type="text" id="promptInput" value="${(initialValue||'').replace(/"/g,'&quot;')}" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1.5px solid var(--paper-line);border-radius:8px;font-family:'IBM Plex Sans',sans-serif;font-size:14px;background:var(--page-bg);color:var(--ink);" />
    <div class="modal-actions">
      <button class="modal-btn" id="promptCancel">Cancel</button>
      <button class="modal-btn primary" id="promptSave">Save</button>
    </div>
  `);
  const input = document.getElementById('promptInput');
  input.focus(); input.select();
  document.getElementById('promptCancel').addEventListener('click', closeModal);
  const save = () => { const val = input.value.trim(); if(val){ closeModal(); onSave(val); } };
  document.getElementById('promptSave').addEventListener('click', save);
  input.addEventListener('keydown', (e) => { if(e.key === 'Enter'){ e.preventDefault(); save(); } });
}

// ==== Snackbar ====
const snackbar = document.getElementById('snackbar');
const snackbarMsg = document.getElementById('snackbarMsg');
const snackbarUndoBtn = document.getElementById('snackbarUndo');
let snackbarTimer = null;
function showUndoSnackbar(message, restoreFn){
  snackbarMsg.textContent = message;
  snackbar.classList.add('show');
  clearTimeout(snackbarTimer);
  const handler = () => { restoreFn(); snackbar.classList.remove('show'); snackbarUndoBtn.removeEventListener('click', handler); };
  snackbarUndoBtn.onclick = handler;
  snackbarTimer = setTimeout(() => snackbar.classList.remove('show'), 6000);
}

// ==== Shortcuts panel ====
function showShortcutsModal(){
  showModal(`
    <div class="modal-title">Keyboard shortcuts</div>
    <div class="shortcut-row"><span>Mark focused row Present</span><span><kbd>P</kbd></span></div>
    <div class="shortcut-row"><span>Mark focused row Absent</span><span><kbd>A</kbd></span></div>
    <div class="shortcut-row"><span>Mark focused row Medical Leave</span><span><kbd>M</kbd></span></div>
    <div class="shortcut-row"><span>Open this panel</span><span><kbd>?</kbd></span></div>
    <div class="shortcut-row"><span>Close any panel</span><span><kbd>Esc</kbd></span></div>
    <div class="modal-actions"><button class="modal-btn primary" id="shortcutsClose">Got it</button></div>
  `);
  document.getElementById('shortcutsClose').addEventListener('click', closeModal);
}
document.addEventListener('keydown', (e) => {
  if(e.key !== '?') return;
  const tag = document.activeElement.tagName;
  if(tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
  showShortcutsModal();
});

// ==== Student trend ====
function showStudentTrend(roll, name){
  const keys = Object.keys(localStorage).filter(k => k.startsWith(`attendance:${currentTerminal}:${currentYear}:${currentSection}:`));
  const records = [];
  keys.forEach(k => {
    try{
      const rec = JSON.parse(localStorage.getItem(k));
      if(rec.marks && rec.marks[roll]) records.push({ date: rec.date, status: rec.marks[roll] });
    }catch(e){}
  });
  records.sort((a,b) => b.date.localeCompare(a.date));
  const present = records.filter(r => r.status === 'present').length;
  const absent = records.filter(r => r.status === 'absent').length;
  const countedDays = present + absent;
  const pct = countedDays ? Math.round((present / countedDays) * 100) : null;
  const rowsHtml = records.length
    ? records.map(r => `<div class="trend-row"><span>${r.date}</span><span class="trend-status ${r.status}">${STATUS_META[r.status].title}</span></div>`).join('')
    : '<div class="empty">No saved history yet for this student.</div>';
  showModal(`
    <div class="modal-title">${name}</div>
    ${pct !== null ? `<div class="trend-summary"><div><div class="trend-pct" style="color:${pct < 75 ? 'var(--absent)' : 'var(--present)'}">${pct}%</div><div class="trend-label">${present}/${countedDays} days present</div></div></div>` : ''}
    ${rowsHtml}
    <div class="modal-actions"><button class="modal-btn primary" id="trendClose">Close</button></div>
  `);
  document.getElementById('trendClose').addEventListener('click', closeModal);
}

// ==== History ====
function loadHistory(){
  const historyList = document.getElementById('historyList');
  if(!currentTerminal || !currentYear){
    historyList.innerHTML = '<div class="empty">No years set up for this department yet.</div>';
    return;
  }
  const prefix = `attendance:${currentTerminal}:${currentYear}:`;
  const keys = Object.keys(localStorage).filter(k => k.startsWith(prefix));
  if(keys.length === 0){
    historyList.innerHTML = '<div class="empty">No saved registers yet for this department/year.</div>';
    return;
  }
  const records = [];
  keys.forEach(k => { try{ records.push(JSON.parse(localStorage.getItem(k))); }catch(e){} });
  records.sort((a,b) => (b.date + b.section).localeCompare(a.date + a.section));
  historyList.innerHTML = '';
  records.forEach(rec => {
    const section = getSection(appData, rec.terminal, rec.year, rec.section);
    const sectionStudents = section ? section.students : [];
    const sectionName = section ? section.name : rec.section;
    const vals = Object.values(rec.marks || {});
    const present = vals.filter(v => v === 'present').length;
    const absent = vals.filter(v => v === 'absent').length;
    const medical = vals.filter(v => v === 'medical').length;
    const item = document.createElement('div');
    item.className = 'hist-item';
    item.innerHTML = `
      <div class="hist-top">
        <div class="hist-date">${rec.date} — Section ${sectionName}</div>
        <div class="hist-counts">${present} present · ${absent} absent · ${medical} on leave</div>
      </div>
      <div class="hist-detail">
        ${sectionStudents.map(s => {
          const mark = rec.marks[s.roll];
          const label = mark === 'present' ? 'Present' : mark === 'absent' ? 'Absent' : mark === 'medical' ? 'Medical Leave' : '—';
          return `<div class="hist-row"><span>${s.roll}. ${s.name} ${s.branch ? `<span class="branch-badge ${s.branch}">${s.branch}</span>` : ''}</span><span>${label}</span></div>`;
        }).join('')}
      </div>
    `;
    item.addEventListener('click', () => item.querySelector('.hist-detail').classList.toggle('open'));
    historyList.appendChild(item);
  });
}

// ==== Theme toggle ====
const themeToggle = document.getElementById('themeToggle');
function applyTheme(theme){ document.documentElement.setAttribute('data-theme', theme); localStorage.setItem('theme-preference', theme); }
applyTheme(localStorage.getItem('theme-preference') === 'dark' ? 'dark' : 'light');
themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
});

// ==== Manage tab ====
function renderManageTab(){
  document.getElementById('instituteInput').value = appData.institute;
  renderThemeGrid();
  renderDeptList();
  document.getElementById('deptDetailSection').style.display = 'none';
  document.getElementById('yearDetailSection').style.display = 'none';
  document.getElementById('sectionDetailSection').style.display = 'none';
  manageDept = null; manageYear = null; manageSection = null;
}

document.getElementById('saveInstituteBtn').addEventListener('click', () => {
  const val = document.getElementById('instituteInput').value.trim();
  if(!val) return;
  appData.institute = val;
  saveAppData(appData);
  document.getElementById('instituteName').textContent = val;
});

function renderDeptList(){
  const deptList = document.getElementById('deptList');
  const ids = terminalIds(appData);
  deptList.innerHTML = ids.map(id => {
    const t = appData.terminals[id];
    return `
      <div class="manage-list-row ${manageDept === id ? 'selected' : ''}" data-id="${id}">
        <div class="item-name">${t.name}</div>
        <div class="item-meta">${yearIds(appData, id).length} year(s)</div>
        <button class="mini-btn" data-action="rename-dept" data-id="${id}">Rename</button>
        <button class="mini-btn danger" data-action="delete-dept" data-id="${id}">Delete</button>
      </div>
    `;
  }).join('');
}

document.getElementById('deptList').addEventListener('click', (e) => {
  const actionBtn = e.target.closest('button[data-action]');
  if(actionBtn){
    const id = actionBtn.dataset.id;
    const action = actionBtn.dataset.action;
    if(action === 'rename-dept'){
      promptModal('Rename department', appData.terminals[id].name, (val) => {
        appData.terminals[id].name = val;
        saveAppData(appData);
        renderDeptList();
        populateTerminalSelect();
        if(currentTerminal === id) document.getElementById('deptDetailTitle').textContent = `Managing: ${val}`;
      });
    } else if(action === 'delete-dept'){
      confirmAction(`Delete "${appData.terminals[id].name}" and everything in it (all years, sections, students, saved registers)? This can't be undone.`, () => {
        delete appData.terminals[id];
        saveAppData(appData);
        if(currentTerminal === id){
          currentTerminal = firstOrEmpty(terminalIds(appData));
          currentYear = firstOrEmpty(yearIds(appData, currentTerminal));
          currentSection = firstOrEmpty(sectionIds(appData, currentTerminal, currentYear));
          populateTerminalSelect(); populateYearSelect(); populateAllSectionSelects(); populateBranchSelect();
          loadForDateAndSection(); persistActive();
        }
        renderManageTab();
      });
    }
    return;
  }
  const row = e.target.closest('.manage-list-row');
  if(row){ manageDept = row.dataset.id; manageYear = null; manageSection = null; renderDeptDetail(); }
});

document.getElementById('addDeptBtn').addEventListener('click', () => {
  const input = document.getElementById('newDeptName');
  const name = input.value.trim();
  if(!name) return;
  const id = uniqueId(terminalIds(appData), slugify(name));
  appData.terminals[id] = { id, name, branches: [], years: {} };
  saveAppData(appData);
  input.value = '';
  renderDeptList();
  populateTerminalSelect();
});

function renderDeptDetail(){
  const dept = appData.terminals[manageDept];
  document.getElementById('deptDetailSection').style.display = '';
  document.getElementById('yearDetailSection').style.display = 'none';
  document.getElementById('sectionDetailSection').style.display = 'none';
  document.getElementById('deptDetailTitle').textContent = `Managing: ${dept.name}`;
  renderDeptList();
  renderBranchTagList();
  renderYearList();
}

function renderBranchTagList(){
  const dept = appData.terminals[manageDept];
  const tagList = document.getElementById('branchTagList');
  if(dept.branches.length === 0){
    tagList.innerHTML = '<span class="tag-empty">No branches — this department will show students without branch tags.</span>';
    return;
  }
  tagList.innerHTML = dept.branches.map(b => `<span class="tag-chip">${b}<button data-branch="${b}">&times;</button></span>`).join('');
}

document.getElementById('branchTagList').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-branch]');
  if(!btn) return;
  const dept = appData.terminals[manageDept];
  dept.branches = dept.branches.filter(b => b !== btn.dataset.branch);
  saveAppData(appData);
  renderBranchTagList();
  if(manageDept === currentTerminal) populateBranchSelect();
});

document.getElementById('addBranchBtn').addEventListener('click', () => {
  const input = document.getElementById('newBranchName');
  const name = input.value.trim().toUpperCase();
  if(!name) return;
  const dept = appData.terminals[manageDept];
  if(!dept.branches.includes(name)) dept.branches.push(name);
  saveAppData(appData);
  input.value = '';
  renderBranchTagList();
  if(manageDept === currentTerminal) populateBranchSelect();
});

function renderYearList(){
  const dept = appData.terminals[manageDept];
  const yearList = document.getElementById('yearList');
  const ids = Object.keys(dept.years);
  if(ids.length === 0){
    yearList.innerHTML = '<div class="tag-empty">No years yet — add one below.</div>';
    return;
  }
  yearList.innerHTML = ids.map(id => {
    const y = dept.years[id];
    return `
      <div class="manage-list-row ${manageYear === id ? 'selected' : ''}" data-id="${id}">
        <div class="item-name">${y.name}</div>
        <div class="item-meta">${Object.keys(y.sections).length} section(s)</div>
        <button class="mini-btn" data-action="rename-year" data-id="${id}">Rename</button>
        <button class="mini-btn danger" data-action="delete-year" data-id="${id}">Delete</button>
      </div>
    `;
  }).join('');
}

document.getElementById('yearList').addEventListener('click', (e) => {
  const actionBtn = e.target.closest('button[data-action]');
  const dept = appData.terminals[manageDept];
  if(actionBtn){
    const id = actionBtn.dataset.id;
    const action = actionBtn.dataset.action;
    if(action === 'rename-year'){
      promptModal('Rename year', dept.years[id].name, (val) => {
        dept.years[id].name = val;
        saveAppData(appData);
        renderYearList();
        if(currentTerminal === manageDept && currentYear === id) populateYearSelect();
      });
    } else if(action === 'delete-year'){
      confirmAction(`Delete "${dept.years[id].name}" and all its sections, students, and saved registers? This can't be undone.`, () => {
        delete dept.years[id];
        saveAppData(appData);
        if(currentTerminal === manageDept && currentYear === id){
          currentYear = firstOrEmpty(yearIds(appData, currentTerminal));
          currentSection = firstOrEmpty(sectionIds(appData, currentTerminal, currentYear));
          populateYearSelect(); populateAllSectionSelects();
          loadForDateAndSection(); persistActive();
        }
        renderDeptList();
        renderDeptDetail();
      });
    }
    return;
  }
  const row = e.target.closest('.manage-list-row');
  if(row){ manageYear = row.dataset.id; manageSection = null; renderYearDetail(); }
});

document.getElementById('addYearBtn').addEventListener('click', () => {
  const input = document.getElementById('newYearName');
  const name = input.value.trim();
  if(!name) return;
  const dept = appData.terminals[manageDept];
  const id = uniqueId(Object.keys(dept.years), slugify(name));
  dept.years[id] = { id, name, sections: {} };
  saveAppData(appData);
  input.value = '';
  renderYearList();
  renderDeptList();
  if(manageDept === currentTerminal) populateYearSelect();
});

function renderYearDetail(){
  const dept = appData.terminals[manageDept];
  const year = dept.years[manageYear];
  document.getElementById('yearDetailSection').style.display = '';
  document.getElementById('sectionDetailSection').style.display = 'none';
  document.getElementById('yearDetailTitle').textContent = `Managing: ${dept.name} — ${year.name}`;
  renderYearList();
  renderSectionList();
}

function renderSectionList(){
  const dept = appData.terminals[manageDept];
  const year = dept.years[manageYear];
  const sectionList = document.getElementById('sectionList');
  const ids = Object.keys(year.sections);
  if(ids.length === 0){
    sectionList.innerHTML = '<div class="tag-empty">No sections yet — add one below.</div>';
    return;
  }
  sectionList.innerHTML = ids.map(id => {
    const sec = year.sections[id];
    return `
      <div class="manage-list-row ${manageSection === id ? 'selected' : ''}" data-id="${id}">
        <div class="item-name">Section ${sec.name}</div>
        <div class="item-meta">${sec.students.length} student(s)</div>
        <button class="mini-btn" data-action="rename-section" data-id="${id}">Rename</button>
        <button class="mini-btn danger" data-action="delete-section" data-id="${id}">Delete</button>
      </div>
    `;
  }).join('');
}

document.getElementById('sectionList').addEventListener('click', (e) => {
  const actionBtn = e.target.closest('button[data-action]');
  const dept = appData.terminals[manageDept];
  const year = dept.years[manageYear];
  if(actionBtn){
    const id = actionBtn.dataset.id;
    const action = actionBtn.dataset.action;
    if(action === 'rename-section'){
      promptModal('Rename section', year.sections[id].name, (val) => {
        year.sections[id].name = val;
        saveAppData(appData);
        renderSectionList();
        if(currentTerminal === manageDept && currentYear === manageYear) populateAllSectionSelects();
      });
    } else if(action === 'delete-section'){
      confirmAction(`Delete Section "${year.sections[id].name}" and all its students and saved registers? This can't be undone.`, () => {
        delete year.sections[id];
        saveAppData(appData);
        if(currentTerminal === manageDept && currentYear === manageYear && currentSection === id){
          currentSection = firstOrEmpty(sectionIds(appData, currentTerminal, currentYear));
          populateAllSectionSelects();
          loadForDateAndSection(); persistActive();
        }
        renderYearList();
        renderYearDetail();
      });
    }
    return;
  }
  const row = e.target.closest('.manage-list-row');
  if(row){ manageSection = row.dataset.id; renderSectionDetail(); }
});

document.getElementById('addSectionBtn').addEventListener('click', () => {
  const input = document.getElementById('newSectionName');
  const name = input.value.trim();
  if(!name) return;
  const dept = appData.terminals[manageDept];
  const year = dept.years[manageYear];
  const id = uniqueId(Object.keys(year.sections), name.toUpperCase().replace(/\s+/g, '-'));
  year.sections[id] = { id, name, students: [] };
  saveAppData(appData);
  input.value = '';
  renderSectionList();
  renderYearList();
  if(manageDept === currentTerminal && manageYear === currentYear) populateAllSectionSelects();
});

function renderSectionDetail(){
  const dept = appData.terminals[manageDept];
  const year = dept.years[manageYear];
  const section = year.sections[manageSection];
  document.getElementById('sectionDetailSection').style.display = '';
  document.getElementById('sectionDetailTitle').textContent = `Students: ${dept.name} — ${year.name} — Section ${section.name}`;
  const branchSelectEl = document.getElementById('newStudentBranch');
  if(dept.branches.length === 0){
    branchSelectEl.innerHTML = '<option value="">—</option>';
    branchSelectEl.disabled = true;
  } else {
    branchSelectEl.disabled = false;
    branchSelectEl.innerHTML = dept.branches.map(b => `<option value="${b}">${b}</option>`).join('');
  }
  renderStudentManageList();
  renderSectionList();
}

function renderStudentManageList(){
  const dept = appData.terminals[manageDept];
  const year = dept.years[manageYear];
  const section = year.sections[manageSection];
  const listEl = document.getElementById('studentManageList');
  if(section.students.length === 0){
    listEl.innerHTML = '<div class="tag-empty">No students in this section yet — add one below.</div>';
    return;
  }
  listEl.innerHTML = section.students.map(s => `
    <div class="manage-list-row" data-roll="${s.roll}">
      <div class="item-meta">${s.roll}.</div>
      ${s.branch ? `<div class="branch-badge ${s.branch}">${s.branch}</div>` : ''}
      <div class="item-name">${s.name}</div>
      <button class="mini-btn" data-action="rename-student" data-roll="${s.roll}">Rename</button>
      <button class="mini-btn danger" data-action="delete-student" data-roll="${s.roll}">Delete</button>
    </div>
  `).join('');
}

document.getElementById('studentManageList').addEventListener('click', (e) => {
  const actionBtn = e.target.closest('button[data-action]');
  if(!actionBtn) return;
  const dept = appData.terminals[manageDept];
  const year = dept.years[manageYear];
  const section = year.sections[manageSection];
  const roll = actionBtn.dataset.roll;
  const action = actionBtn.dataset.action;
  const student = section.students.find(s => String(s.roll) === String(roll));
  if(action === 'rename-student'){
    promptModal('Rename student', student.name, (val) => {
      student.name = val;
      saveAppData(appData);
      renderStudentManageList();
      if(manageDept === currentTerminal && manageYear === currentYear && manageSection === currentSection) renderRegister();
    });
  } else if(action === 'delete-student'){
    confirmAction(`Remove ${student.name} from Section ${section.name}?`, () => {
      section.students = section.students.filter(s => String(s.roll) !== String(roll));
      saveAppData(appData);
      renderStudentManageList();
      renderSectionList();
      if(manageDept === currentTerminal && manageYear === currentYear && manageSection === currentSection) renderRegister();
    });
  }
});

document.getElementById('addStudentBtn').addEventListener('click', () => {
  const rollInput = document.getElementById('newStudentRoll');
  const nameInput = document.getElementById('newStudentName');
  const branchSelectEl = document.getElementById('newStudentBranch');
  const roll = rollInput.value.trim();
  const name = nameInput.value.trim();
  if(!roll || !name) return;
  const dept = appData.terminals[manageDept];
  const year = dept.years[manageYear];
  const section = year.sections[manageSection];
  if(section.students.some(s => String(s.roll) === String(roll))){
    toast.style.color = 'var(--absent)';
    toast.textContent = `Roll number ${roll} already exists in this section.`;
    setTimeout(() => toast.textContent = '', 3000);
    return;
  }
  section.students.push({ roll: isNaN(Number(roll)) ? roll : Number(roll), name, branch: dept.branches.length ? branchSelectEl.value : '' });
  section.students.sort((a,b) => (a.roll > b.roll ? 1 : -1));
  saveAppData(appData);
  rollInput.value = ''; nameInput.value = '';
  renderStudentManageList();
  renderSectionList();
  if(manageDept === currentTerminal && manageYear === currentYear && manageSection === currentSection) renderRegister();
});

// ==== Theme color customizer ====
const THEME_STORAGE_KEY = 'custom-theme-v1';
const THEME_VARS = [
  { key: '--page-bg', label: 'Page background' },
  { key: '--paper', label: 'Card background' },
  { key: '--ink', label: 'Text color' },
  { key: '--margin-rule', label: 'Accent color', pairedKey: '--brass' },
  { key: '--cover-bg', label: 'Top bar background' },
  { key: '--cover-ink', label: 'Top bar text' },
  { key: '--present', label: 'Present color' },
  { key: '--absent', label: 'Absent color' },
  { key: '--medical', label: 'Medical Leave color' }
];

function rgbStringToHex(colorStr){
  const str = colorStr.trim();
  // CSS custom properties return their raw authored value, not a computed color —
  // since every color in this file is authored as hex, that's the common case.
  if(str.startsWith('#')){
    if(str.length === 4){
      // expand shorthand #abc to #aabbcc
      return '#' + [...str.slice(1)].map(c => c + c).join('');
    }
    return str;
  }
  // fallback: handle rgb()/rgba() just in case a value ever comes through that way
  const match = str.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if(match){
    const [, r, g, b] = match;
    return '#' + [r, g, b].map(v => Number(v).toString(16).padStart(2, '0')).join('');
  }
  return '#000000';
}

function getCustomTheme(){
  try{ return JSON.parse(localStorage.getItem(THEME_STORAGE_KEY) || '{}'); }catch(e){ return {}; }
}
function saveCustomTheme(theme){ localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(theme)); }

function applyCustomTheme(theme){
  THEME_VARS.forEach(v => {
    if(theme[v.key]){
      document.documentElement.style.setProperty(v.key, theme[v.key]);
      if(v.pairedKey) document.documentElement.style.setProperty(v.pairedKey, theme[v.key]);
    }
  });
}

function clearCustomTheme(){
  THEME_VARS.forEach(v => {
    document.documentElement.style.removeProperty(v.key);
    if(v.pairedKey) document.documentElement.style.removeProperty(v.pairedKey);
  });
  localStorage.removeItem(THEME_STORAGE_KEY);
}

function renderThemeGrid(){
  const grid = document.getElementById('themeGrid');
  const custom = getCustomTheme();
  grid.innerHTML = THEME_VARS.map(v => {
    const currentValue = custom[v.key] || rgbStringToHex(getComputedStyle(document.documentElement).getPropertyValue(v.key).trim());
    return `
      <div class="theme-swatch-row">
        <label for="swatch-${v.key}">${v.label}</label>
        <input type="color" id="swatch-${v.key}" data-key="${v.key}" data-paired="${v.pairedKey || ''}" value="${currentValue}" />
      </div>
    `;
  }).join('');
}

document.getElementById('themeGrid').addEventListener('input', (e) => {
  const input = e.target.closest('input[type="color"]');
  if(!input) return;
  const theme = getCustomTheme();
  theme[input.dataset.key] = input.value;
  saveCustomTheme(theme);
  applyCustomTheme(theme);
});

document.getElementById('resetThemeBtn').addEventListener('click', () => {
  confirmAction('Reset all colors back to the app defaults?', () => {
    clearCustomTheme();
    renderThemeGrid();
  });
});

// Apply any saved custom theme immediately on load, before first paint settles
applyCustomTheme(getCustomTheme());

// ==== Backup & Restore (full app state) ====
document.getElementById('downloadBackupBtn').addEventListener('click', () => {
  const backup = {
    backupVersion: 1,
    exportedAt: new Date().toISOString(),
    appData: appData,
    attendanceRecords: {},
    customTheme: getCustomTheme()
  };
  Object.keys(localStorage).filter(k => k.startsWith('attendance:')).forEach(k => {
    try{ backup.attendanceRecords[k] = JSON.parse(localStorage.getItem(k)); }catch(e){}
  });
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `attendance-app-backup-${todayStr()}.json`;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
});

function validateBackup(parsed){
  if(!parsed || typeof parsed !== 'object') throw new Error('That file isn\'t valid JSON data.');
  if(!parsed.appData || !parsed.appData.terminals) throw new Error('That doesn\'t look like a backup from this app.');
  return true;
}

const restoreBackupBtn = document.getElementById('restoreBackupBtn');
const restoreBackupFile = document.getElementById('restoreBackupFile');
restoreBackupBtn.addEventListener('click', () => restoreBackupFile.click());

restoreBackupFile.addEventListener('change', () => {
  const file = restoreBackupFile.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try{
      const parsed = JSON.parse(reader.result);
      validateBackup(parsed);
      confirmAction('This replaces every department, student, and saved register currently in the app with the contents of this backup file. This can\'t be undone. Continue?', () => {
        Object.keys(localStorage).filter(k => k.startsWith('attendance:')).forEach(k => localStorage.removeItem(k));
        localStorage.setItem(APP_DATA_KEY, JSON.stringify(parsed.appData));
        if(parsed.attendanceRecords){
          Object.entries(parsed.attendanceRecords).forEach(([k, v]) => localStorage.setItem(k, JSON.stringify(v)));
        }
        if(parsed.customTheme) saveCustomTheme(parsed.customTheme);
        location.reload();
      });
    }catch(err){
      toast.style.color = 'var(--absent)';
      toast.textContent = err.message || 'Could not read that backup file.';
      setTimeout(() => toast.textContent = '', 3500);
    }
    restoreBackupFile.value = '';
  };
  reader.readAsText(file);
});

// ==== Print ====
document.getElementById('printBtn').addEventListener('click', () => {
  if(!hasValidSelection()){ toast.textContent = 'Set up a department, year, and section first.'; toast.style.color = 'var(--absent)'; return; }
  const deptName = appData.terminals[currentTerminal].name;
  const yearName = getYear(appData, currentTerminal, currentYear).name;
  const sectionName = getSection(appData, currentTerminal, currentYear, currentSection).name;
  document.getElementById('printHeader').innerHTML = `
    <div class="ph-institute">${appData.institute}</div>
    <div>${deptName} — ${yearName} — Section ${sectionName} — ${dateInput.value}</div>
  `;
  window.print();
});

// ==== About panel ====
function showAboutModal(){
  showModal(`
    <div class="modal-title">About this app</div>
    <div class="modal-body-text">
      A daily attendance register you can fully configure — add your own departments, years, sections, and students from the Manage tab, then mark Present / Absent / Medical Leave for each day.
      <br><br>
      <strong>Quick start:</strong> pick a Department and Year at the top, then a Section on the Today tab. Tap P / A / M next to each student, or focus a row and press the letter key. Save when done.
      <br><br>
      Everything — your data and every saved register — lives only in this browser. Use Manage → Backup to keep a copy elsewhere.
    </div>
    <div class="modal-actions"><button class="modal-btn primary" id="aboutClose">Got it</button></div>
  `);
  document.getElementById('aboutClose').addEventListener('click', closeModal);
}
document.getElementById('aboutBtn').addEventListener('click', showAboutModal);

if(!localStorage.getItem('has-seen-intro')){
  showAboutModal();
  localStorage.setItem('has-seen-intro', 'true');
}

// ==== Init ====
populateTerminalSelect();
populateYearSelect();
populateAllSectionSelects();
populateBranchSelect();
document.getElementById('instituteName').textContent = appData.institute;
renderRegister();

// PWA
if('serviceWorker' in navigator){
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}


} catch(err){
  console.error('App failed to initialize:', err);
  var banner = document.createElement('div');
  banner.textContent = 'This page failed to load correctly (' + err.message + '). This is almost always a stale browser cache from an earlier version of the app. Press Ctrl+Shift+Delete, clear "Cached images and files" for the last hour, then reload this page.';
  banner.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99999;background:#D6432E;color:#fff;padding:14px 18px;font-family:monospace;font-size:13px;text-align:center;line-height:1.5;';
  document.body.prepend(banner);
}
})();