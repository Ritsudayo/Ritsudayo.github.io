let score = 0;
let combo = 0;
let coins = Number(localStorage.getItem("coins")) || 0;
let level = 1;
let speed = 1200;
let missed = 0;

let skin = localStorage.getItem("skin") || "🛞";

let gameInterval = null;
let comboTimeout = null;
let soundUnlocked = false;

function el(id){ return document.getElementById(id); }

function show(id){
    document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));
    el(id)?.classList.add("active");
}

function startGame(){
    soundUnlocked = true;

    score = 0;
    combo = 0;
    missed = 0;

    speed = Math.max(400, 1200 - level * 100);

    show("game");
    updateUI();

    clearInterval(gameInterval);
    gameInterval = setInterval(spawnTire, speed);
}

function spawnTire(){
    const game = el("game");
    if(!game) return;

    const tire = document.createElement("div");
    tire.className = "tire";
    tire.innerText = skin;

    tire.style.left = Math.random() * (window.innerWidth - 60) + "px";
    tire.style.bottom = "80px";

    tire.onclick = (e) => {

        coins++;
        localStorage.setItem("coins", coins);

        combo++;
        clearTimeout(comboTimeout);
        comboTimeout = setTimeout(()=> combo = 0, 1000);

        score += combo;

        if(soundUnlocked && el("soundToggle")?.checked){
            let s = el("clickSound");
            s.currentTime = 0;
            s.play().catch(()=>{});
        }

        createExplosion(e.clientX, e.clientY);

        updateUI();
        tire.remove();
    };

    game.appendChild(tire);

    setTimeout(()=>{
        if(tire.parentElement){
            tire.remove();
            missed++;
            if(missed >= 5) gameOver();
        }
    },2000);
}

function createExplosion(x,y){
    for(let i=0;i<10;i++){
        let p=document.createElement("div");
        p.className="particle";

        p.style.left=x+"px";
        p.style.top=y+"px";

        p.style.setProperty("--x",(Math.random()*100-50)+"px");
        p.style.setProperty("--y",(Math.random()*100-50)+"px");

        document.body.appendChild(p);
        setTimeout(()=>p.remove(),500);
    }
}

function updateUI(){
    set("score","Очки: "+score);
    set("combo","Комбо x"+combo);
    set("coins","💰 "+coins);
    set("level","Уровень "+level);
}

function set(id,text){
    if(el(id)) el(id).innerText=text;
}

function gameOver(){
    clearInterval(gameInterval);
    alert("💀 Проигрыш! Очки: "+score);
    show("menu");
}

function openLevels(){
    show("levels");
    let list=el("levelList");
    list.innerHTML="";
    for(let i=1;i<=10;i++){
        let b=document.createElement("button");
        b.innerText="Уровень "+i;
        b.onclick=()=>{level=i;startGame();}
        list.appendChild(b);
    }
}

function openShop(){show("shop");}
function buySkin(s){
    skin = s;
    localStorage.setItem("skin", skin);
}

function openSettings(){show("settings");}

function back(){
    clearInterval(gameInterval);
    show("menu");
}

if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js");
}
{
    "name": "Поймай шину",
    "short_name": "Шина",
    "start_url": "index.html",
    "display": "standalone",
    "background_color": "#ff9933",
    "theme_color": "#ff9933"
  }
  self.addEventListener("install", e => {
    e.waitUntil(
        caches.open("game").then(cache => {
            return cache.addAll([
                "./",
                "./index.html",
                "./style.css",
                "./script.js"
            ]);
        })
    );
});

self.addEventListener("fetch", e => {
    e.respondWith(
        caches.match(e.request).then(res => res || fetch(e.request))
    );
});