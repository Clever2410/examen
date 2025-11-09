(() => {

  class Country {
    constructor(raw){
      this.name = raw.name || "Desconocido";
      this.code = raw.alpha2Code || "";
      this.region = raw.region || "";
    }
  }

  class Quote { constructor(r){ this.content=r.content; this.author=r.author; } }
  class DogImage { constructor(r){ this.url=r.message; } }
  class Game { constructor(r){ this.title=r.title; this.genre=r.genre; this.platform=r.platform;} }
  class Apod { constructor(r){ this.url=r.url; this.title=r.title; this.media_type=r.media_type;} }
  class ApiEntry { constructor(r){ this.API=r.API; this.Description=r.Description; this.Link=r.Link;} }
  class Launch { constructor(r){ this.name=r.name; this.date=r.date_utc; this.details=r.details; this.img=r.links?.patch?.small;} }

  const services = {
    fetchCountries: async () => {
      const res = await fetch('https://restcountries.com/v2/all');
      const data = await res.json();
      return data.map(d=>new Country(d)).sort((a,b)=>a.name.localeCompare(b.name));
    },
    fetchQuote: async () => new Quote(await (await fetch("https://api.quotable.io/random")).json()),
    fetchDog: async () => new DogImage(await (await fetch("https://dog.ceo/api/breeds/image/random")).json()),
    fetchGames: async () => (await (await fetch("https://www.freetogame.com/api/games")).json()).slice(0,6).map(g=>new Game(g)),
    fetchApod: async () => new Apod(await (await fetch("https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY")).json()),
    fetchPublicApis: async () => (await (await fetch("https://api.publicapis.org/entries")).json()).entries.slice(0,6).map(a=>new ApiEntry(a)),
    fetchSpaceXLatest: async () => new Launch(await (await fetch("https://api.spacexdata.com/v4/launches/latest")).json()),
    fetchActivity: async () => (await (await fetch("https://www.boredapi.com/api/activity")).json()).activity
  };

  const qs = s=>document.querySelector(s);
  const qsa=s=>[...document.querySelectorAll(s)];

  const steps=qsa(".step"), tabs=qsa(".tab"),
  title=qs("#title"), sub=qs(".sub"),
  nextBtn=qs("#nextBtn"), backBtn=qs("#backBtn");

  let current=0, loaded={0:false,1:false,2:false};

  function showTab(i){
    tabs.forEach(t=>t.hidden=true); tabs[i].hidden=false;
    steps.forEach(s=>s.classList.remove("active")); steps[i].classList.add("active");
    const txt=["Personal Info","Booking","Confirm"];
    title.textContent=txt[i]; sub.textContent=`${i+1}/3`;
    backBtn.disabled=i===0; nextBtn.textContent=i===2?"Finish":"Next";
    current=i;
    if(!loaded[i]){ loaded[i]=true; [loadTab0,loadTab1,loadTab2][i](); }
  }

  async function loadTab0(){
    const sel=qs("#countrySelect"), quote=qs("#quote");
    try {
      sel.innerHTML="<option>Cargando...</option>";
      const countries=await services.fetchCountries();
      sel.innerHTML=""; countries.forEach(c=>sel.innerHTML+=`<option>${c.name}</option>`);
    } catch { sel.innerHTML="<option>Error</option>"; }

    try {
      quote.textContent="Cargando...";
      const q=await services.fetchQuote();
      quote.textContent=`"${q.content}" — ${q.author}`;
    } catch {}
  }

  async function loadTab1(){
    const dog=qs("#dogContainer"), apod=qs("#apodContainer"), games=qs("#gamesList");

    try { const d=await services.fetchDog(); dog.innerHTML=`<img src="${d.url}">`; }
    catch { dog.textContent="Error cargando perro."; }

    try { const a=await services.fetchApod(); apod.innerHTML=a.media_type==="image"?`<img src="${a.url}">`:`${a.title}`; }
    catch { apod.textContent="Error NASA."; }

    try { const g=await services.fetchGames(); games.innerHTML=""; g.forEach(x=>games.innerHTML+=`<li>${x.title} — ${x.genre} (${x.platform})</li>`); }
    catch { games.innerHTML="<li>Error</li>"; }
  }

  async function loadTab2(){
    const act=qs("#activity"), apis=qs("#publicApis"), spacex=qs("#spacex");

    act.textContent=await services.fetchActivity();

    const a=await services.fetchPublicApis();
    apis.innerHTML=""; a.forEach(x=>apis.innerHTML+=`<li><b>${x.API}</b> — ${x.Description}</li>`);

    const s=await services.fetchSpaceXLatest();
    spacex.innerHTML=`<b>${s.name}</b><br>${new Date(s.date).toLocaleString()}<br>${s.details||''}`;
  }

  nextBtn.onclick=()=>current<2?showTab(current+1):alert("Formulario Completo ✅");
  backBtn.onclick=()=>showTab(current-1);
  steps.forEach((s,i)=>s.onclick=()=>showTab(i));

  fillDates();
  showTab(0);

  function fillDates(){
    const d=qs("#day"), m=qs("#month"), y=qs("#year");
    for(let i=1;i<=31;i++) d.innerHTML+=`<option>${i}</option>`;
    ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"].forEach((mm,i)=>m.innerHTML+=`<option>${mm}</option>`);
    for(let k=2025;k>=1950;k--) y.innerHTML+=`<option>${k}</option>`;
  }

})();
