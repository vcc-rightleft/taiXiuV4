let balance = 0, currentChip = 5000, timeLeft = 20, gameState = 'WAIT', currentBet = null, betMoney = 0, timerLoop, adminResult = null;
let spaceHits = 0, lastSpaceTime = 0;

// Admin Space x3
window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        const now = Date.now();
        if (now - lastSpaceTime < 500) spaceHits++; else spaceHits = 1;
        lastSpaceTime = now;
        if (spaceHits >= 3) {
            const panel = document.getElementById('adminPanel');
            panel.style.display = (panel.style.display === 'none') ? 'block' : 'none';
            spaceHits = 0;
        }
    }
});

function setNextResult(res) { adminResult = res; document.getElementById('adminPanel').style.display = 'none'; }
function updateUI() { document.getElementById('balance').innerText = balance.toLocaleString(); }

// Popup
function closeGift() { document.getElementById('giftOverlay').style.display = 'none'; balance = 100000; updateUI(); startRound(); }
function openDeposit() { document.getElementById('depositOverlay').style.display = 'flex'; }
function closeDeposit() { document.getElementById('depositOverlay').style.display = 'none'; balance += 500000; updateUI(); }

function startRound() {
    gameState = 'BETTING'; timeLeft = 20; currentBet = null; betMoney = 0;
    document.querySelectorAll('.bet-zone').forEach(s => s.classList.remove('active', 'winner'));
    document.getElementById('betTai').innerText = '0'; document.getElementById('betXiu').innerText = '0';
    const bowl = document.getElementById('bowl'); bowl.style.display = 'none'; bowl.style.top = '-8px'; bowl.style.left = '-8px';
    document.getElementById('timer-box').style.display = 'flex';
    document.getElementById('topStatus').innerText = "MỜI ĐẶT CƯỢC";
    
    timerLoop = setInterval(() => {
        timeLeft--; document.getElementById('timer').innerText = timeLeft;
        if (timeLeft <= 0) { clearInterval(timerLoop); rollDice(); }
    }, 1000);
}

function rollDice() {
    gameState = 'SHAKE'; 
    document.getElementById('timer-box').style.display = 'none';
    document.querySelectorAll('.bet-zone').forEach(s => s.classList.remove('active'));
    document.getElementById('bowl').style.display = 'block';
    
    let res = [];
    if (adminResult === 'TAI') res = [5, 4, 3]; 
    else if (adminResult === 'XIU') res = [1, 2, 2];
    else res = [Math.floor(Math.random()*6)+1, Math.floor(Math.random()*6)+1, Math.floor(Math.random()*6)+1];
    adminResult = null;
    
    // Gán data-val để hiển thị ảnh SVG tương ứng
    document.getElementById('d1').setAttribute('data-val', res[0]);
    document.getElementById('d2').setAttribute('data-val', res[1]);
    document.getElementById('d3').setAttribute('data-val', res[2]);

    document.getElementById('topStatus').innerText = "HÃY NẶN BÁT";
    setupBowlDrag(res);
}

function setupBowlDrag(res) {
    const bowl = document.getElementById('bowl');
    let isDragging = false, startX, startY, initTop, initLeft;

    const start = (e) => {
        isDragging = true;
        const t = e.touches ? e.touches[0] : e;
        startX = t.clientX; startY = t.clientY;
        initTop = parseInt(window.getComputedStyle(bowl).top);
        initLeft = parseInt(window.getComputedStyle(bowl).left);
    };

    const move = (e) => {
        if (!isDragging) return;
        if(e.cancelable) e.preventDefault();
        const t = e.touches ? e.touches[0] : e;
        let dx = t.clientX - startX, dy = t.clientY - startY;
        bowl.style.left = (initLeft + dx) + "px"; bowl.style.top = (initTop + dy) + "px";
        if (Math.sqrt(dx*dx + dy*dy) > 130) { isDragging = false; bowl.style.display = 'none'; endRound(res); }
    };

    bowl.onmousedown = start; window.onmousemove = move; window.onmouseup = () => isDragging = false;
    bowl.ontouchstart = start; window.ontouchmove = move; window.ontouchend = () => isDragging = false;
}

function endRound(res) {
    const total = res.reduce((a, b) => a + b, 0), win = total >= 11 ? 'TAI' : 'XIU';
    document.getElementById(`zone-${win}`).classList.add('winner');
    if (currentBet === win) { balance += betMoney; document.getElementById('topStatus').innerText = "THẮNG!"; }
    else if (currentBet) { balance -= betMoney; document.getElementById('topStatus').innerText = "THUA!"; }
    else document.getElementById('topStatus').innerText = "KẾT QUẢ: " + total;
    updateUI();
    let dot = document.createElement('div'); dot.className = `dot ${win.toLowerCase()}`;
    document.getElementById('history-dots').appendChild(dot);
    setTimeout(startRound, 5000);
}

function selectChip(a, el) { if(balance < a) return; currentChip = a; document.querySelectorAll('.chip').forEach(c => c.classList.remove('active')); el.classList.add('active'); }
function selectAllIn(el) { selectChip(balance, el); }
function chooseSide(s) { if(gameState !== 'BETTING' || timeLeft <= 5) return; currentBet = s; betMoney = currentChip; document.querySelectorAll('.bet-zone').forEach(z => z.classList.remove('active')); document.getElementById(`zone-${s}`).classList.add('active'); document.getElementById('bet'+s).innerText = betMoney.toLocaleString(); }