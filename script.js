const PASSCODE = '280209';
const gift = document.querySelector('.gift');
const hint = document.querySelector('.hint');
const card = document.getElementById('card');
const lockForm = document.getElementById('lockForm');
const passcodeInput = document.getElementById('passcodeInput');
const lockError = document.getElementById('lockError');
const cardMessage = document.getElementById('card-message');
const putBackBtn = document.getElementById('putBackBtn');

let actualCode = '';
let maskTimer;
let hasUnlocked = false;
let isAnimating = false;
let unlockStickerTimer;

function renderPasscode(showLast = true) {
    if (!actualCode.length) {
        passcodeInput.value = '';
        return;
    }

    if (showLast) {
        const maskedPrefix = '•'.repeat(actualCode.length - 1);
        passcodeInput.value = maskedPrefix + actualCode[actualCode.length - 1];
    } else {
        passcodeInput.value = '•'.repeat(actualCode.length);
    }
}

function spawnConfetti() {
    const colors = ['#ff4d6d', '#ffd166', '#4cc9f0', '#80ed99', '#fffaf0'];
    const count = 48;

    for (let i = 0; i < count; i++) {
        const piece = document.createElement('div');
        piece.className = 'confetti';

        const angle = Math.random() * Math.PI * 2;
        const distance = 140 + Math.random() * 280;
        const x = `${Math.cos(angle) * distance}px`;
        const y = `${Math.sin(angle) * distance + 120}px`;

        piece.style.setProperty('--c', colors[i % colors.length]);
        piece.style.setProperty('--x', x);
        piece.style.setProperty('--y', y);
        piece.style.setProperty('--r', `${Math.floor(Math.random() * 720 + 360)}deg`);

        document.body.appendChild(piece);
        setTimeout(() => piece.remove(), 2900);
    }
}

gift.addEventListener('click', () => {
    if (isAnimating || gift.classList.contains('open')) return;
    isAnimating = true;

    if (hasUnlocked) {
        lockForm.hidden = true;
        cardMessage.hidden = false;
        card.scrollTop = 0;
    } else {
        lockForm.hidden = false;
        cardMessage.hidden = true;
    }

    card.classList.remove('closing');
    gift.classList.add('open');
    card.classList.add('show');
    document.body.classList.add('opened');
    spawnConfetti();

    if (hint) {
        hint.classList.add('hide');
    }

    clearTimeout(unlockStickerTimer);
    if (hasUnlocked) {
        unlockStickerTimer = setTimeout(() => {
            document.body.classList.add('unlocked');
        }, 550);
    } else {
        setTimeout(() => passcodeInput.focus(), 700);
    }

    setTimeout(() => {
        isAnimating = false;
    }, 1100);
});

passcodeInput.addEventListener('keydown', (e) => {
    if (e.key === 'Backspace') {
        e.preventDefault();
        clearTimeout(maskTimer);
        actualCode = actualCode.slice(0, -1);
        renderPasscode(true);
        maskTimer = setTimeout(() => renderPasscode(false), 1000);
    }
});

passcodeInput.addEventListener('input', (e) => {
    clearTimeout(maskTimer);
    const digits = (e.data ?? '').replace(/\D/g, '');
    if (digits) {
        actualCode = (actualCode + digits).slice(0, 6);
    }
    renderPasscode(true);
    maskTimer = setTimeout(() => renderPasscode(false), 1000);
});

passcodeInput.addEventListener('paste', (e) => {
    e.preventDefault();
    const pasted = (e.clipboardData || window.clipboardData)
        .getData('text')
        .replace(/\D/g, '')
        .slice(0, 6);

    if (pasted) {
        actualCode = pasted;
        renderPasscode(true);
        clearTimeout(maskTimer);
        maskTimer = setTimeout(() => renderPasscode(false), 1000);
    }
});

lockForm.addEventListener('submit', (e) => {
    e.preventDefault();

    if (actualCode === PASSCODE) {
        clearTimeout(maskTimer);
        lockError.textContent = '';
        lockForm.hidden = true;
        cardMessage.hidden = false;
        document.body.classList.add('unlocked');
        hasUnlocked = true;
        card.scrollTop = 0;
        spawnConfetti();
        setTimeout(spawnConfetti, 250);
    } else {
        lockError.textContent = 'Wrong 6-digit passcode, try again.';
        lockForm.classList.remove('shake');
        void lockForm.offsetWidth;
        lockForm.classList.add('shake');
        actualCode = '';
        renderPasscode(false);
        passcodeInput.focus();
    }
});

putBackBtn.addEventListener('click', () => {
    if (isAnimating) return;
    isAnimating = true;

    clearTimeout(unlockStickerTimer);
    document.body.classList.remove('unlocked');

    card.classList.add('closing');
    card.classList.remove('show');

    setTimeout(() => {
        gift.classList.remove('open');
        document.body.classList.remove('opened');
        card.scrollTop = 0;

        if (hint) {
            hint.classList.remove('hide');
        }
    }, 350);

    setTimeout(() => {
        card.classList.remove('closing');
        isAnimating = false;
    }, 950);
});