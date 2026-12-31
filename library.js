// Nova AI story library: 25 Indian and original themes × 20 story paths = 500 playable kahani ke ideas.
const novaThemes = [
["Ramayana: The Forest Years","Epic retelling","A journey through the forest tests courage, friendship and difficult choices."],
["Ramayana: Hanuman's Quest","Epic retelling","A devoted hero crosses great distances to bring hope."],
["Ramayana: The Bridge to Lanka","Epic retelling","A diverse team works together on an extraordinary mission."],
["Mahabharata: The Game of Choices","Epic retelling","A royal family faces questions of duty, fairness and consequence."],
["Mahabharata: Arjuna's Questions","Epic retelling","A young archer seeks clarity before a life-changing decision."],
["Mahabharata: The Forest of Exile","Epic retelling","A family in exile learns resilience, patience and wisdom."],
["Krishna's Childhood Tales","Mythology","Playful adventures reveal courage, kindness and clever thinking."],
["Ganesha: The Wise Beginning","Mythology","A thoughtful problem-solver finds an unexpected path."],
["The Panchatantra Kingdom","Folktale","Talking animals teach lessons about trust, teamwork and wit."],
["Vikram and Betal","Folktale mystery","A ruler hears a puzzling tale and must reason through its question."],
["Tenali Raman's Court","Historical fiction","A clever courtier solves amusing problems with insight."],
["Akbar and Birbal","Historical fiction","A witty advisor untangles tricky questions at the royal court."],
["The Nalanda Library","Historical adventure","Young learners protect knowledge and solve a scholarly mystery."],
["The Lost City of Dwarka","Mythic adventure","An underwater discovery opens a path into a legendary past."],
["The Himalaya Mystery","Adventure","Travellers follow clues through mountain villages and old maps."],
["The Monsoon Express","Contemporary adventure","Strangers on a train work together during an unexpected journey."],
["The Jaipur Clockmaker","Mystery","A broken clock hides a story connecting several generations."],
["The Banyan Tree Secret","Fantasy","A village tree seems to remember every story told beneath it."],
["The River of Stars","Fantasy","A young explorer follows a celestial map across a magical land."],
["The Mumbai Sky Garden","Science fiction","Friends build a rooftop garden in a future city."],
["The Desert Caravan","Adventure","A caravan crosses the desert while solving an ancient riddle."],
["The Island of Lost Letters","Mystery","Unsent letters reveal a mystery that changes a small island."],
["The School of Inventors","Science fiction","Students create inventions to help their community."],
["The Kingdom of Seasons","Fantasy","Four regions must restore balance after the seasons become confused."],
["The Festival of Lights","Contemporary fiction","Neighbours prepare a festival and rediscover the value of community."]
];
const novaPaths = [
"An unexpected visitor arrives with a message.",
"A missing object leads to a surprising discovery.",
"Two friends disagree and must find common ground.",
"A quiet stranger knows more than they first reveal.",
"A promise from the past shapes today's decision.",
"A festival brings the whole community together.",
"A map contains a clue that nobody noticed.",
"A small act of kindness changes the journey.",
"A rival offers help for an unusual reason.",
"A secret room reveals a forgotten memory.",
"A difficult choice tests the hero's values.",
"A storm changes the group's plans.",
"A puzzle can only be solved through teamwork.",
"An old song points toward the next clue.",
"A new companion joins with a different point of view.",
"A celebration is interrupted by a harmless mystery.",
"A clever plan succeeds in an unexpected way.",
"A lost diary connects two generations.",
"The hero must learn from someone they underestimated.",
"The ending depends on the choices made along the way."
];
const novaStoryCatalog = novaThemes.flatMap((theme, ti) => novaPaths.map((path, pi) => ({
 id: "lib-"+ti+"-"+pi, title: theme[0]+" — Path "+(pi+1), genre: theme[1],
 premise: theme[2]+" "+path,
 source: theme[0].startsWith("Ramayana")||theme[0].startsWith("Mahabharata")||theme[0].startsWith("Krishna")||theme[0].startsWith("Ganesha") ? "Traditional epic-inspired retelling" : "Original story starter"
})));
const libSearch=document.createElement("section");
libSearch.id="library";libSearch.className="view";
libSearch.innerHTML='<div class="page-title"><p class="eyebrow">500 STORY STARTERS</p><h1>Kahani Library</h1><p class="subtle">Indian epics, folklore, mysteries and original adventures. Ek idea chuno aur apne decisions se kahani ko aage badhao.</p></div><input id="librarySearch" class="library-search" placeholder="Kahani ya theme search karo…" aria-label="Search stories"><div class="library-filters" id="libraryFilters"></div><p class="library-count" id="libraryCount"></p><div id="libraryGrid" class="library-grid"></div>';
document.querySelector("main").appendChild(libSearch);
const nav=document.querySelector(".bottom-nav");
const navButton=document.createElement("button");navButton.className="nav-item";navButton.dataset.view="library";navButton.innerHTML="<span>▤</span>Library";nav.appendChild(navButton);
navButton.addEventListener("click",()=>showView("library"));
const filters=["All","Epic retelling","Mythology","Folktale","Historical fiction","Adventure","Mystery","Fantasy","Science fiction","Contemporary fiction"];
let activeFilter="All";
function renderNovaLibrary(){
 const q=(document.querySelector("#librarySearch").value||"").toLowerCase();
 const found=novaStoryCatalog.filter(s=>(activeFilter==="All"||s.genre===activeFilter)&&[s.title,s.genre,s.premise].join(" ").toLowerCase().includes(q));
 document.querySelector("#libraryCount").textContent=found.length+" of "+novaStoryCatalog.length+" story starters";
 document.querySelector("#libraryGrid").innerHTML=found.slice(0,80).map(s=>'<article class="library-card"><small>'+s.genre+'</small><b>'+s.title+'</b><p>'+s.premise+'</p><button class="library-start" data-story="'+s.id+'">Is kahani se shuru karo →</button></article>').join("")||'<p class="subtle">Koi matching kahani nahi mili. Dusra search try karo.</p>';
 document.querySelectorAll("[data-story]").forEach(b=>b.addEventListener("click",()=>{
  const s=novaStoryCatalog.find(x=>x.id===b.dataset.story);
  document.querySelector("#storyTitle").value=s.title;
  document.querySelector("#storyGenre").value=["Fantasy","Mystery","Adventure","Slice of life","Science fiction"].includes(s.genre)?s.genre:"Fantasy";
  document.querySelector("#storyPremise").value=s.premise;
  showView("studio");
  if(typeof toast==="function")toast("Story added to Story Studio — customise it!");
 }));
}
document.querySelector("#librarySearch").addEventListener("input",renderNovaLibrary);
document.querySelector("#libraryFilters").innerHTML=filters.map(f=>'<button class="filter-chip '+(f==="All"?"active":"")+'" data-filter="'+f+'">'+f+'</button>').join("");
document.querySelectorAll("[data-filter]").forEach(b=>b.addEventListener("click",()=>{
 activeFilter=b.dataset.filter;
 document.querySelectorAll("[data-filter]").forEach(x=>x.classList.toggle("active",x===b));
 renderNovaLibrary();
}));
renderNovaLibrary();
