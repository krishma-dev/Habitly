let habits = [];
let selectedEmoji = "🌱";
const emojis = ["🌱","💧","📖","🏃","🧘","💻","🌙","🥗","✍️","🎵"];
const fallbackQuotes = [
  "Small steps every day lead to big changes.",
  "You don't have to be perfect, just consistent.",
  "Dream bigger, work harder and never give up."
];

function todayStr(){ return new Date().toLocaleDateString('en-CA'); }

function save(){
  try{ localStorage.setItem('habitly_habits', JSON.stringify(habits)); }catch(e){}
}

function load(){
  try{
    const data = localStorage.getItem('habitly_habits');
    if(data){ habits = JSON.parse(data); return; }
  }catch(e){}
  habits = [
    {id:1, name:"Drink Water", emoji:"💧", completedDates:[]},
    {id:2, name:"Read 10 Pages", emoji:"📖", completedDates:[]},
    {id:3, name:"Morning Walk", emoji:"🏃", completedDates:[]},
    {id:4, name:"Meditation", emoji:"🧘", completedDates:[]},
    {id:5, name:"Code 1 Hour", emoji:"💻", completedDates:[]}
  ];
}

function createHabitCard(habit){
  const today = todayStr();
  const isDone = habit.completedDates.includes(today);
  return `<div class="habit ${isDone?'done-card':''}">
    <div class="emoji">${habit.emoji}</div>
    <h3>${habit.name}</h3>
    <p>Streak: ${habit.completedDates.length} days ${isDone?'• Done today ✓':''}</p>
    <div class="btn-row">
      <button class="complete-btn ${isDone?'done':''}" onclick="toggleComplete(${habit.id})">${isDone?'Undo':'Complete'}</button>
      <button class="delete-btn" onclick="deleteHabit(${habit.id})">Delete</button>
    </div>
  </div>`;
}

function render(){
  const list = document.getElementById('habitsList');
  const empty = document.getElementById('emptyState');
  if(habits.length===0){ list.innerHTML=''; empty.style.display='block'; }
  else{ empty.style.display='none'; list.innerHTML = habits.map(createHabitCard).join(''); }
  const today = todayStr();
  const done = habits.filter(h=>h.completedDates.includes(today)).length;
  document.getElementById('doneToday').textContent = done + '/' + habits.length;
  let best = 0; habits.forEach(h=>{ if(h.completedDates.length>best) best=h.completedDates.length; });
  document.getElementById('bestStreak').textContent = best + ' days';
  const pct = habits.length ? Math.round((done/habits.length)*100) : 0;
  document.getElementById('weekPct').textContent = pct + '%';
}

function addHabit(){
  const input = document.getElementById('habitInput');
  const msg = document.getElementById('msg');
  const name = input.value.trim();
  if(!name){ msg.textContent = 'Please enter a habit name.'; return; }
  const exists = habits.some(h=>h.name.toLowerCase()===name.toLowerCase());
  if(exists){ msg.textContent = 'This habit already exists!'; return; }
  msg.textContent='';
  habits.push({id:Date.now(), name:name, emoji:selectedEmoji, completedDates:[]});
  input.value=''; save(); render();
}

function toggleComplete(id){
  const h = habits.find(x=>x.id===id);
  const today = todayStr();
  if(h.completedDates.includes(today)){ h.completedDates = h.completedDates.filter(d=>d!==today); }
  else{ h.completedDates.push(today); }
  save(); render();
}

function deleteHabit(id){
  const h = habits.find(x=>x.id===id);
  if(confirm('Delete "' + h.name + '"?')){ habits = habits.filter(x=>x.id!==id); save(); render(); }
}

async function loadQuote(){
  const box = document.getElementById('quoteBox');
  box.textContent = 'Loading...';
  try{
    const res = await fetch('https://dummyjson.com/quotes/random');
    const data = await res.json();
    box.textContent = '"' + data.quote + '" — ' + data.author;
  }catch(e){
    box.textContent = '"' + fallbackQuotes[Math.floor(Math.random()*fallbackQuotes.length)] + '"';
  }
}

function selectEmoji(e, btn){
  selectedEmoji=e;
  document.querySelectorAll('.emoji-btn').forEach(b=>b.classList.remove('selected'));
  btn.classList.add('selected');
}

document.getElementById('habitInput').addEventListener('keydown', function(e){ if(e.key==='Enter') addHabit(); });

const emojiRow = document.getElementById('emojiRow');
emojiRow.innerHTML = emojis.map(e=>`<button class="emoji-btn ${e===selectedEmoji?'selected':''}" onclick="selectEmoji('${e}',this)">${e}</button>`).join('');

document.getElementById('dateText').textContent = new Date().toLocaleDateString('en-GB',{weekday:'long', day:'numeric', month:'long'});
load(); render(); loadQuote();
