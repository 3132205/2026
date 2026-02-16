const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const music = document.getElementById('music');
const btnStart = document.getElementById('btn-start');
const giftBtn = document.getElementById('btn-gift');
const wishPage = document.getElementById('wish-page');
const btnShowLixi = document.getElementById('btn-show-lixi');

let w, h;
const setCanvasSize = () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
};
window.addEventListener('resize', setCanvasSize);
setCanvasSize();

let particles = [];
const MAX_PARTICLES = 1500; // Tăng lên 1500 hạt vì đã tối ưu

class Particle {
    constructor(x, y, color, vx, vy, decay, size = 2) {
        this.x = x;
        this.y = y;
        this.prevX = x;
        this.prevY = y;
        this.color = color;
        this.vx = vx;
        this.vy = vy;
        this.alpha = 1;
        this.decay = decay || 0.02; 
        this.gravity = 0.12;
        this.friction = 0.94; // Tăng độ ma sát để hạt tỏa ra tự nhiên hơn
        this.size = size;
    }

    update() {
        this.prevX = this.x;
        this.prevY = this.y;
        this.vx *= this.friction;
        this.vy *= this.friction;
        this.vy += this.gravity;
        this.x += this.vx;
        this.y += this.vy;
        this.alpha -= this.decay;
    }

    draw() {
        if (this.alpha <= 0) return;
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.strokeStyle = this.color;
        ctx.lineWidth = this.size;
        ctx.lineCap = 'round';
        // Hiệu ứng phát sáng nhẹ cho mỗi hạt
        ctx.shadowBlur = 4;
        ctx.shadowColor = this.color;
        
        ctx.beginPath();
        ctx.moveTo(this.prevX, this.prevY);
        ctx.lineTo(this.x, this.y);
        ctx.stroke();
        ctx.restore();
    }
}

// Bắn pháo hoa hình 2026
function createTextFirework() {
    const tempCanvas = document.createElement('canvas');
    const tCtx = tempCanvas.getContext('2d');
    tempCanvas.width = w;
    tempCanvas.height = h;

    tCtx.font = `bold ${Math.min(w / 4, 180)}px Arial`;
    tCtx.textAlign = "center";
    tCtx.textBaseline = "middle";
    tCtx.fillText("2026", w / 2, h / 2);

    const data = tCtx.getImageData(0, 0, w, h).data;
    const hue = Math.random() * 360;
    const color = `hsl(${hue}, 100%, 70%)`;
    
    // Quét điểm ảnh với mật độ vừa phải để tránh lag
    for (let y = 0; y < h; y += 14) { 
        for (let x = 0; x < w; x += 14) {
            if (data[(y * w + x) * 4 + 3] > 128) {
                const vx = (x - w/2) * (0.04 + Math.random() * 0.02);
                const vy = (y - h/2) * (0.04 + Math.random() * 0.02);
                particles.push(new Particle(w/2, h/2, color, vx, vy, 0.015, 1.5));
            }
        }
    }
}

// Bắn pháo hoa tròn (Nhiều hạt hơn nhưng mượt)
function createNormalFirework() {
    if (particles.length > MAX_PARTICLES) return;
    
    const x = Math.random() * w;
    const y = Math.random() * (h * 0.5);
    const hue = Math.random() * 360;
    const color = `hsl(${hue}, 100%, 60%)`;
    
    // Số lượng hạt mỗi chùm
    const count = 40 + Math.floor(Math.random() * 20);
    
    for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 8 + 2;
        // Thêm một chút biến thể về tốc độ biến mất để hạt rơi rụng đẹp hơn
        const decay = 0.015 + Math.random() * 0.02;
        particles.push(new Particle(x, y, color, Math.cos(angle) * speed, Math.sin(angle) * speed, decay, 2));
    }
}

// Auto-launcher để pháo hoa nổ liên tục và dày đặc
let fireworkTimer;
function startFireworks() {
    // Nổ chữ 2026
    setInterval(createTextFirework, 4000);
    
    // Nổ pháo thường liên tục (tạo cảm giác nhiều pháo)
    setInterval(() => {
        createNormalFirework();
        // Thi thoảng nổ thêm một chùm phụ
        if(Math.random() > 0.7) setTimeout(createNormalFirework, 200);
    }, 800);
}

btnStart.onclick = () => {
    btnStart.style.display = 'none';
    music.play().catch(() => {});
    
    startFireworks();

    const show = (id, delay) => setTimeout(() => document.getElementById(id).classList.add('show'), delay);
    
    show('title', 500);
    show('year', 1500);
    show('wish-container', 3000);
    setTimeout(() => giftBtn.style.display = 'block', 6000);
};

// --- Logic Thiệp & Lì xì giữ nguyên như của bạn ---
giftBtn.onclick = () => {
    wishPage.style.display = 'flex';
    setTimeout(() => btnShowLixi.style.display = 'inline-block', 2000);
};

btnShowLixi.onclick = () => {
    wishPage.style.display = 'none';
    document.getElementById('wish-modal').style.display = 'flex';
};

function openEnvelope() {
    const gifts = ["Lộc Xuân 1k 🧧", "Lộc Xuân 2k 💸", "Lộc Xuân 5k 💸", "ting ting 10k","lì xì 20k", "lộc xuân 50k", "lộc lá lắm đấy 100k","lì xì 20k","lì xì 20k","lì xì 20k"];
    const res = gifts[Math.floor(Math.random() * gifts.length)];
    document.getElementById('envelope-box').style.display = 'none';
    document.getElementById('result-area').style.display = 'block';
    document.getElementById('lucky-wish').innerText = "Chúc mừng: " + res;
}

document.getElementById('get-another').onclick = () => {
    document.getElementById('envelope-box').style.display = 'flex';
    document.getElementById('result-area').style.display = 'none';
};

document.querySelector('.close-btn').onclick = () => {
    document.getElementById('wish-modal').style.display = 'none';
};

// --- Render Loop tối ưu ---
function render() {
    // Hiệu ứng trail (đuôi) pháo hoa - số 0.15 càng nhỏ đuôi càng dài
    ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
    ctx.fillRect(0, 0, w, h);

    // Sử dụng vòng lặp ngược để xóa hạt hiệu quả hơn
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.update();
        p.draw();
        
        if (p.alpha <= 0) {
            particles.splice(i, 1);
        }
    }
    requestAnimationFrame(render);
}
render();

// Đếm ngược
let count = 10;
const timer = document.getElementById('timer');
const cd = setInterval(() => {
    count--;
    timer.innerText = count;
    if (count <= 0) {
        clearInterval(cd);
        document.getElementById('countdown-wrapper').style.display = 'none';
        btnStart.style.display = 'block';
    }
}, 1000);