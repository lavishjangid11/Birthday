// Confetti Configuration
class Confetti {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        
        this.animate();
    }

    createParticle(x, y, count = 30) {
        const colors = [
            '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
            '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8B88B', '#52B788',
            '#FFD93D', '#FF6B9D', '#C44569', '#774BC9', '#00D4FF'
        ];

        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count;
            const velocity = 3 + Math.random() * 4;

            const particle = {
                x: x || Math.random() * this.canvas.width,
                y: y || -20,
                size: Math.random() * 6 + 3,
                vx: x ? Math.cos(angle) * velocity : (Math.random() - 0.5) * 3,
                vy: y ? Math.sin(angle) * velocity : Math.random() * 2 + 2,
                color: colors[Math.floor(Math.random() * colors.length)],
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 0.2,
                opacity: 1,
                gravity: 0.15
            };

            this.particles.push(particle);
        }
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];

            p.x += p.vx;
            p.y += p.vy;
            p.rotation += p.rotationSpeed;
            p.vy += p.gravity;

            if (p.y > this.canvas.height) {
                p.opacity -= 0.02;
            }

            if (p.opacity <= 0 || p.y > this.canvas.height + 100) {
                this.particles.splice(i, 1);
            } else {
                this.ctx.save();
                this.ctx.globalAlpha = p.opacity;
                this.ctx.translate(p.x, p.y);
                this.ctx.rotate(p.rotation);
                
                this.ctx.fillStyle = p.color;
                this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
                
                this.ctx.restore();
            }
        }

        requestAnimationFrame(() => this.animate());
    }

    burst(x, y, count = 50) {
        this.createParticle(x, y, count);
    }

    rain() {
        for (let i = 0; i < 5; i++) {
            this.createParticle();
        }
    }
}

// Initialize
const canvas = document.getElementById('confetti-canvas');
const confetti = new Confetti(canvas);

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

// Screen Navigation
let currentScreen = 0;
const screens = document.querySelectorAll('.screen');
let confettiRainInterval = null;

function nextScreen(screenIndex) {
    screens[currentScreen].classList.remove('active');
    currentScreen = screenIndex;
    screens[currentScreen].classList.add('active');
    
    // Clear any existing confetti rain interval
    if (confettiRainInterval) {
        clearInterval(confettiRainInterval);
        confettiRainInterval = null;
    }
    
    // Trigger confetti on certain screens
    if (screenIndex === 3 || screenIndex === 4 || screenIndex === 7) {
        setTimeout(() => {
            confetti.burst(window.innerWidth / 2, window.innerHeight / 2, 60);
        }, 300);
    }
    
    // Start confetti rain on final screen and stop after 4 seconds
    if (screenIndex === 7) {
        confettiRainInterval = setInterval(() => {
            confetti.rain();
        }, 200);
        
        // Stop confetti rain after 4 seconds
        setTimeout(() => {
            if (confettiRainInterval) {
                clearInterval(confettiRainInterval);
                confettiRainInterval = null;
            }
        }, 4000);
        
        // Prevent page refresh on final screen
        window.addEventListener('beforeunload', preventRefresh);
    } else {
        // Remove refresh prevention when not on final screen
        window.removeEventListener('beforeunload', preventRefresh);
    }
}

function preventRefresh(e) {
    if (currentScreen === 7) {
        e.preventDefault();
        e.returnValue = '';
        return '';
    }
}

function sayNo() {
    const noBtn = document.querySelector('.no-btn');
    noBtn.textContent = 'Please say yes! 🥺';
    setTimeout(() => {
        noBtn.textContent = 'No';
    }, 2000);
}

function restartCelebration() {
    // Remove refresh prevention
    window.removeEventListener('beforeunload', preventRefresh);
    
    screens[currentScreen].classList.remove('active');
    currentScreen = 0;
    screens[currentScreen].classList.add('active');
    
    // Clear confetti rain interval if active
    if (confettiRainInterval) {
        clearInterval(confettiRainInterval);
        confettiRainInterval = null;
    }
    
    // Reset gift box
    const giftBox = document.getElementById('giftBox');
    if (giftBox) {
        giftBox.classList.remove('opened');
    }
    
    // Reset countdown
    startCountdown();
}

// Countdown Timer
function startCountdown() {
    const targetDate = new Date('December 24, 2025 00:00:00').getTime();
    
    const updateCountdown = () => {
        const now = new Date().getTime();
        const distance = targetDate - now;
        
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        
        document.getElementById('hours').textContent = String(hours).padStart(2, '0');
        document.getElementById('minutes').textContent = String(minutes).padStart(2, '0');
        document.getElementById('seconds').textContent = String(seconds).padStart(2, '0');
        
        if (distance < 0) {
            document.getElementById('hours').textContent = '00';
            document.getElementById('minutes').textContent = '00';
            document.getElementById('seconds').textContent = '00';
        }
    };
    
    updateCountdown();
    setInterval(updateCountdown, 1000);
}

// Gift Box Opening
function openGift() {
    const giftBox = document.getElementById('giftBox');
    giftBox.classList.add('opened');
    
    const rect = giftBox.getBoundingClientRect();
    confetti.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 80);
    
    setTimeout(() => {
        nextScreen(6);
    }, 1000);
}

// Initialize countdown
startCountdown();

// Auto confetti on load
window.addEventListener('load', () => {
    setTimeout(() => {
        confetti.burst(window.innerWidth / 2, window.innerHeight / 3, 50);
    }, 500);
});

// Double click for confetti
document.addEventListener('dblclick', (e) => {
    confetti.burst(e.clientX, e.clientY, 40);
});
