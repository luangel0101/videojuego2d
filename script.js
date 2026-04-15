const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let zombies = [];
let balas = [];

let score = 0;
let wave = 1;
let vida = 100;

let gameStarted = false;
let spawning = false;

// audio
const musica = document.getElementById("musica");

// mouse
let mouseDown = false;
let mouse = { x: 0, y: 0 };
let shootCooldown = 0;

// imágenes
const zombieImg = new Image();
zombieImg.src = "assets/zombie.png";

const playerImg = new Image();
playerImg.src = "assets/jugador.png";

const balaImg = new Image();
balaImg.src = "assets/bala.png";

const explosionImg = new Image();
explosionImg.src = "assets/explosion.png";

// jugador
const player = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    size: 40,
    speed: 4
};

// teclado
let keys = {};
document.addEventListener("keydown", e => keys[e.key.toLowerCase()] = true);
document.addEventListener("keyup", e => keys[e.key.toLowerCase()] = false);

// mouse
canvas.addEventListener("mousedown", () => mouseDown = true);
canvas.addEventListener("mouseup", () => mouseDown = false);

canvas.addEventListener("mousemove", e => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
});

// FIX AUDIO BLOQUEO
document.body.addEventListener("click", () => {
    musica.play().catch(()=>{});
}, { once: true });

// START
document.getElementById("startBtn").addEventListener("click", async () => {
    document.getElementById("menu").style.display = "none";
    gameStarted = true;

    musica.volume = 0.4;
    musica.currentTime = 0;

    try {
        await musica.play();
    } catch (e) {}

    setTimeout(() => startWave(), 1000);
});

// mover jugador
function moverJugador(){
    if(keys["w"]) player.y -= player.speed;
    if(keys["s"]) player.y += player.speed;
    if(keys["a"]) player.x -= player.speed;
    if(keys["d"]) player.x += player.speed;

    player.x = Math.max(0, Math.min(canvas.width - player.size, player.x));
    player.y = Math.max(0, Math.min(canvas.height - player.size, player.y));
}

// zombie
class Zombie {
    constructor(){
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = 40;
        this.speed = 0.5 + wave * 0.2;
        this.dead = false;
    }

    update(){
        let dx = player.x - this.x;
        let dy = player.y - this.y;
        let dist = Math.sqrt(dx*dx + dy*dy);

        this.x += (dx / dist) * this.speed;
        this.y += (dy / dist) * this.speed;
    }

    draw(){
        if(this.dead){
            ctx.drawImage(explosionImg, this.x, this.y, this.size, this.size);
        } else {
            ctx.drawImage(zombieImg, this.x, this.y, this.size, this.size);
        }
    }
}

// bala
class Bala {
    constructor(x,y,dx,dy){
        this.x = x;
        this.y = y;
        this.dx = dx;
        this.dy = dy;
        this.size = 10;
    }

    update(){
        this.x += this.dx;
        this.y += this.dy;
    }

    draw(){
        ctx.drawImage(balaImg, this.x, this.y, this.size, this.size);
    }
}

// oleadas
function startWave(){
    spawning = true;
    zombies = [];

    let cantidad = wave * 4;

    for(let i=0;i<cantidad;i++){
        zombies.push(new Zombie());
    }

    document.getElementById("left").innerText = zombies.length;
}

// disparo
function shoot(){
    if(shootCooldown > 0) return;

    let dx = mouse.x - player.x;
    let dy = mouse.y - player.y;
    let dist = Math.sqrt(dx*dx + dy*dy);

    if(dist === 0) return;

    balas.push(new Bala(
        player.x,
        player.y,
        (dx / dist) * 6,
        (dy / dist) * 6
    ));

    shootCooldown = 8;
}

// colisiones
function colisiones(){

    zombies.forEach(z => {
        if(z.dead) return;

        let dx = player.x - z.x;
        let dy = player.y - z.y;
        let dist = Math.sqrt(dx*dx + dy*dy);

        if(dist < 30){
            vida -= 0.3;
        }

        balas.forEach(b => {
            let dx2 = b.x - z.x;
            let dy2 = b.y - z.y;
            let dist2 = Math.sqrt(dx2*dx2 + dy2*dy2);

            if(dist2 < 25){
                z.dead = true;
                score++;
            }
        });
    });

    zombies = zombies.filter(z => !z.dead);

    document.getElementById("score").innerText = score;
    document.getElementById("vida").innerText = Math.floor(vida);
    document.getElementById("left").innerText = zombies.length;
}

// check wave
function checkWave(){
    if(spawning && zombies.length === 0){
        spawning = false;
        wave++;

        document.getElementById("wave").innerText = wave;

        setTimeout(() => startWave(), 2000);
    }
}

// loop
function loop(){

    ctx.clearRect(0,0,canvas.width,canvas.height);

    if(!gameStarted){
        requestAnimationFrame(loop);
        return;
    }

    moverJugador();

    ctx.drawImage(playerImg, player.x, player.y, player.size, player.size);

    zombies.forEach(z => {
        z.update();
        z.draw();
    });

    balas.forEach(b => {
        b.update();
        b.draw();
    });

    if(mouseDown) shoot();
    if(shootCooldown > 0) shootCooldown--;

    colisiones();
    checkWave();

    if(vida <= 0){
        alert("GAME OVER");
        location.reload();
    }

    requestAnimationFrame(loop);
}

loop();