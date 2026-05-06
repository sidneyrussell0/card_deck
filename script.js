const suits = ['\u2660', '\u2665', '\u2666', '\u2663'];
const values = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

let deck = [];
let playerHand = [];
let dealerHand = [];
let dealerRevealed = false;
let gameOver = true;
let message = 'Press Deal to start a round.';

const deckContainer = typeof document !== 'undefined' ? document.getElementById('deck') : null;
const playerHandContainer = typeof document !== 'undefined' ? document.getElementById('playerHand') : null;
const dealerHandContainer = typeof document !== 'undefined' ? document.getElementById('dealerHand') : null;
const playerScoreEl = typeof document !== 'undefined' ? document.getElementById('playerScore') : null;
const dealerScoreEl = typeof document !== 'undefined' ? document.getElementById('dealerScore') : null;
const messageEl = typeof document !== 'undefined' ? document.getElementById('message') : null;
const dealBtn = typeof document !== 'undefined' ? document.getElementById('dealBtn') : null;
const hitBtn = typeof document !== 'undefined' ? document.getElementById('hitBtn') : null;
const standBtn = typeof document !== 'undefined' ? document.getElementById('standBtn') : null;

function buildDeck() {
    deck = [];
    for (let suit of suits) {
        for (let value of values) {
            deck.push({ suit, value });
        }
    }
    renderGame();
    return deck;
}

function getRandomFunction(random) {
    return typeof random === 'function' ? random : Math.random;
}

function shuffle(random = Math.random) {
    const randomFn = getRandomFunction(random);

    buildDeck();

    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(randomFn() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    renderGame();
    return deck;
}

function drawCard() {
    if (deck.length === 0) return null;

    const card = deck.pop();
    renderGame();
    return card;
}

function startRound(random = Math.random) {
    shuffle(getRandomFunction(random));
    playerHand = [drawCard(), drawCard()];
    dealerHand = [drawCard(), drawCard()];
    dealerRevealed = false;
    gameOver = false;
    message = 'Hit or stand.';

    if (scoreHand(playerHand) === 21 || scoreHand(dealerHand) === 21) {
        finishRound();
    }

    renderGame();
}

function hit() {
    if (gameOver) return;

    playerHand.push(drawCard());
    const score = scoreHand(playerHand);

    if (score > 21) {
        dealerRevealed = true;
        gameOver = true;
        message = 'Player busts. Dealer wins.';
    } else if (score === 21) {
        stand();
        return;
    } else {
        message = 'Hit or stand.';
    }

    renderGame();
}

function stand() {
    if (gameOver) return;

    dealerRevealed = true;
    while (scoreHand(dealerHand) < 17) {
        dealerHand.push(drawCard());
    }
    finishRound();
}

function finishRound() {
    dealerRevealed = true;
    gameOver = true;
    message = determineWinner(playerHand, dealerHand);
    renderGame();
}

function cardValue(card) {
    if (card.value === 'A') return 11;
    if (['J', 'Q', 'K'].includes(card.value)) return 10;
    return Number(card.value);
}

function scoreHand(hand) {
    let score = 0;
    let aces = 0;

    for (let card of hand) {
        score += cardValue(card);
        if (card.value === 'A') {
            aces++;
        }
    }

    while (score > 21 && aces > 0) {
        score -= 10;
        aces--;
    }

    return score;
}

function determineWinner(playerCards, dealerCards) {
    const playerScore = scoreHand(playerCards);
    const dealerScore = scoreHand(dealerCards);

    if (playerScore > 21) return 'Player busts. Dealer wins.';
    if (dealerScore > 21) return 'Dealer busts. Player wins!';
    if (playerScore === 21 && playerCards.length === 2 && dealerScore !== 21) return 'Blackjack! Player wins!';
    if (dealerScore === 21 && dealerCards.length === 2 && playerScore !== 21) return 'Dealer has blackjack. Dealer wins.';
    if (playerScore > dealerScore) return 'Player wins!';
    if (dealerScore > playerScore) return 'Dealer wins.';
    return 'Push. It is a tie.';
}

function renderGame() {
    renderDeck();
    renderHand(playerHandContainer, playerHand);
    renderHand(dealerHandContainer, dealerHand, !dealerRevealed && dealerHand.length > 0);
    renderScores();
    renderControls();
}

function renderDeck() {
    if (!deckContainer) return;

    deckContainer.innerHTML = '';
    const back = document.createElement('div');
    back.classList.add('card', 'deck-card');
    back.innerHTML = `<div class="card-back">Deck<br>${deck.length}</div>`;
    deckContainer.appendChild(back);
}

function renderHand(container, hand, hideFirstCard = false) {
    if (!container) return;

    container.innerHTML = '';
    hand.forEach((card, index) => {
        const cardEl = document.createElement('div');
        cardEl.classList.add('card');

        if (hideFirstCard && index === 0) {
            cardEl.classList.add('hidden-card');
            cardEl.innerHTML = '<div class="card-back">?</div>';
        } else {
            cardEl.classList.toggle('red-card', card.suit === '\u2665' || card.suit === '\u2666');
            cardEl.textContent = `${card.value} ${card.suit}`;
        }

        container.appendChild(cardEl);
    });
}

function renderScores() {
    if (playerScoreEl) {
        playerScoreEl.textContent = playerHand.length ? `Score: ${scoreHand(playerHand)}` : 'Score: -';
    }

    if (dealerScoreEl) {
        const visibleDealerHand = dealerRevealed ? dealerHand : dealerHand.slice(1);
        dealerScoreEl.textContent = visibleDealerHand.length ? `Score: ${scoreHand(visibleDealerHand)}` : 'Score: -';
    }

    if (messageEl) {
        messageEl.textContent = message;
    }
}

function renderControls() {
    if (dealBtn) {
        dealBtn.textContent = gameOver ? 'Deal' : 'Redeal';
    }

    if (hitBtn) {
        hitBtn.disabled = gameOver;
    }

    if (standBtn) {
        standBtn.disabled = gameOver;
    }
}

if (deckContainer) {
    buildDeck();
}

if (dealBtn) {
    dealBtn.addEventListener('click', () => startRound());
}

if (hitBtn) {
    hitBtn.addEventListener('click', () => hit());
}

if (standBtn) {
    standBtn.addEventListener('click', () => stand());
}

if (typeof module !== 'undefined') {
    module.exports = {
        suits,
        values,
        buildDeck,
        shuffle,
        drawCard,
        startRound,
        hit,
        stand,
        scoreHand,
        determineWinner,
        getDeck: () => deck,
        getState: () => ({
            deck,
            playerHand,
            dealerHand,
            dealerRevealed,
            gameOver,
            message
        }),
        setState: (state) => {
            deck = state.deck ?? deck;
            playerHand = state.playerHand ?? playerHand;
            dealerHand = state.dealerHand ?? dealerHand;
            dealerRevealed = state.dealerRevealed ?? dealerRevealed;
            gameOver = state.gameOver ?? gameOver;
            message = state.message ?? message;
            renderGame();
        }
    };
}
