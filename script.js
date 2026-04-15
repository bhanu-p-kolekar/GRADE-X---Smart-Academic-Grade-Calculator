// ── DATA ──
const gradeData = [
  {grade:'O',  pts:10, marks:'90-100', perf:'Outstanding',    color:'#06d6a0'},
  {grade:'A+', pts:9,  marks:'80-89',  perf:'Excellent',      color:'#3b82f6'},
  {grade:'A',  pts:8,  marks:'70-79',  perf:'Very Good',      color:'#60a5fa'},
  {grade:'B+', pts:7,  marks:'60-69',  perf:'Good',           color:'#facc15'},
  {grade:'B',  pts:6,  marks:'50-59',  perf:'Above Average',  color:'#f97316'},
  {grade:'C',  pts:5,  marks:'45-49',  perf:'Average',        color:'#fb923c'},
  {grade:'D',  pts:4,  marks:'40-44',  perf:'Pass',           color:'#f87171'},
  {grade:'F',  pts:0,  marks:'0-39',   perf:'Fail',           color:'#f72585'},
];

let userData = {};

// ── INIT ──
function init(){
  // Grade table
  const tbody = document.getElementById('grade-tbody');
  gradeData.forEach(g => {
    tbody.innerHTML += `
      <tr>
        <td><span class="grade-dot" style="background:${g.color}"></span><strong>${g.grade}</strong></td>
        <td>${g.pts}.0</td>
        <td>${g.marks}</td>
        <td style="color:${g.color}">${g.perf}</td>
      </tr>`;
  });

  // Init subjects
  for(let i=0;i<3;i++) addSubject();

  // Init sem fields
  genSemFields();
}

// ── LOGIN ──
function doLogin(){
  const name   = document.getElementById('inp-name').value.trim();
  const roll   = document.getElementById('inp-roll').value.trim();
  const branch = document.getElementById('inp-branch').value;
  const sem    = document.getElementById('inp-sem').value;

  if(!name){alert('Please enter your name!'); return;}
  if(!roll){alert('Please enter your roll number!'); return;}
  if(!branch){alert('Please select your branch!'); return;}
  if(!sem){alert('Please select your current semester!'); return;}

  userData = {name, roll, branch, sem};

  // Update dashboard
  document.getElementById('hero-name').textContent = name.split(' ')[0];
  document.getElementById('nav-name').textContent  = name;
  document.getElementById('nav-class').textContent = `${roll} · ${sem}`;
  document.getElementById('nav-avatar').textContent = name.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase();
  document.getElementById('dash-sem').textContent   = sem.replace('Semester ','S');
  document.getElementById('dash-branch').textContent = branch.split(' ')[0];

  // Switch pages
  document.getElementById('loginPage').classList.remove('active');
  document.getElementById('dashPage').classList.add('active');
  window.scrollTo(0,0);
}

function logout(){
  document.getElementById('dashPage').classList.remove('active');
  document.getElementById('loginPage').classList.add('active');
  window.scrollTo(0,0);
}

// ── SGPA ──
let subjectCount = 0;

function addSubject(){
  subjectCount++;
  const id = `sub-${subjectCount}`;
  const el = document.createElement('div');
  el.className = 'subject-row';
  el.id = id;
  el.innerHTML = `
    <input class="form-input" type="text" placeholder="Subject ${subjectCount}" >
    <input class="form-input" type="number" min="1" max="6" placeholder="Credits" >
    <select class="form-input">
      ${gradeData.map(g=>`<option value="${g.pts}">${g.grade} (${g.pts})</option>`).join('')}
    </select>
    <button class="btn-del" onclick="delSubject('${id}')">×</button>`;
  document.getElementById('subjects-list').appendChild(el);
}

function delSubject(id){
  const rows = document.querySelectorAll('.subject-row');
  if(rows.length <= 1){ alert('At least 1 subject required!'); return; }
  const el = document.getElementById(id);
  if(el) el.remove();
}

function calcSGPA(){
  const rows = document.querySelectorAll('.subject-row');
  let totalWeighted = 0, totalCredits = 0;
  let valid = true;

  rows.forEach(row=>{
    const credits = parseFloat(row.querySelectorAll('input')[1].value);
    const pts     = parseFloat(row.querySelector('select').value);
    if(!credits || credits<=0){ valid=false; return; }
    totalWeighted += credits * pts;
    totalCredits  += credits;
  });

  if(!valid || totalCredits===0){
    alert('Please fill in valid credit values for all subjects!');
    return;
  }

  const sgpa = totalWeighted / totalCredits;
  document.getElementById('sgpa-val').textContent = sgpa.toFixed(2);

  const gradeInfo = getGradeInfo(sgpa);
  document.getElementById('sgpa-grade').textContent =
    `${gradeInfo.label}  ·  Total Credits: ${totalCredits}  ·  Weighted Points: ${totalWeighted.toFixed(1)}`;

  document.getElementById('sgpa-result').classList.add('show');

  // Update dashboard
  document.getElementById('dash-sgpa').textContent = sgpa.toFixed(2);
}

// ── CGPA ──
function genSemFields(){
  const n = parseInt(document.getElementById('sem-count').value) || 4;
  if(n < 2){ alert('Minimum 2 semesters required!'); return; }
  if(n > 8){ alert('Maximum 8 semesters!'); return; }

  const container = document.getElementById('sem-rows');
  container.innerHTML = '';
  document.getElementById('cgpa-result').classList.remove('show');

  for(let i=1;i<=n;i++){
    const row = document.createElement('div');
    row.className = 'sem-row';
    row.innerHTML = `
      <div class="sem-badge">Sem ${i}</div>
      <input class="form-input" type="number" min="0" max="10" step="0.01"
             placeholder="Enter SGPA (0-10)" id="cgpa-s${i}">`;
    container.appendChild(row);
  }
}

function calcCGPA(){
  const n = parseInt(document.getElementById('sem-count').value) || 4;
  let total = 0, count = 0;
  const semChips = [];
  let allFilled = true;

  for(let i=1;i<=n;i++){
    const val = parseFloat(document.getElementById(`cgpa-s${i}`)?.value);
    if(isNaN(val) || val<0 || val>10){ allFilled=false; break; }
    total += val;
    count++;
    semChips.push({sem:i, val});
  }

  if(!allFilled || count < 2){
    alert('Please enter valid SGPA values (0-10) for all semesters!');
    return;
  }

  const cgpa = total / count;
  document.getElementById('cgpa-val').textContent = cgpa.toFixed(2);

  const gradeInfo = getGradeInfo(cgpa);
  document.getElementById('cgpa-grade').textContent =
    `${gradeInfo.label}  ·  Across ${count} semesters  ·  Total: ${total.toFixed(2)}`;

  // Chips
  const breakdown = document.getElementById('sem-breakdown');
  breakdown.innerHTML = semChips.map(s=>
    `<div class="sem-chip">S${s.sem}: ${s.val.toFixed(2)}</div>`
  ).join('');

  document.getElementById('cgpa-result').classList.add('show');

  // Update dashboard
  document.getElementById('dash-cgpa').textContent = cgpa.toFixed(2);
}

// ── HELPERS ──
function getGradeInfo(gpa){
  if(gpa >= 9.5) return {label:'🏆 Outstanding Performance'};
  if(gpa >= 8.5) return {label:'⭐ Excellent'};
  if(gpa >= 7.5) return {label:'✅ Very Good'};
  if(gpa >= 6.5) return {label:'👍 Good'};
  if(gpa >= 5.5) return {label:'📘 Above Average'};
  if(gpa >= 4.5) return {label:'📗 Average'};
  if(gpa >= 4.0) return {label:'⚠️ Pass'};
  return {label:'❌ Needs Improvement'};
}

// ── INIT ──
init();
