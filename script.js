const suits = ['♠', '♥', '♦', '♣'];
const values = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
let deck = [];

const deckContainer = document.getElementById('deck');
const handContainer = document.getElementById('hand');
const drawBtn = document.getElementById('drawBtn');
const shuffleBtn = document.getElementById('shuffleBtn');

// Build a deck
function buildDeck() {
    deck = [];
    for (let suit of suits) {
        for (let value of values) {
            deck.push({ suit, value });
        }
    }
    renderDeck();
}

// Shuffle deck
function shuffle() {
    deck.sort(() => Math.random() - 0.5);
    renderDeck();
}

// Draw a card
function drawCard() {
    if (deck.length === 0) return alert('Deck is empty!');
    const card = deck.pop();
    renderDeck();
    renderCard(card, handContainer);
}

// Render the deck visually
function renderDeck() {
    deckContainer.innerHTML = '';
    const back = document.createElement('div');
    back.classList.add('card');
    back.innerHTML = `<div class='card-inner'><div class='card-front'></div><div class='card-back'>Deck (${deck.length})</div></div>`;
    deckContainer.appendChild(back);
}

// Render a drawn card
function renderCard(card, container) {
    const cardEl = document.createElement('div');
    cardEl.classList.add('card');
    cardEl.innerHTML = `
    <div class='card-inner'>
        <div class='card-front'>${card.value} ${card.suit}</div>
        <div class='card-back'></div>
    </div>
`;
cardEl.addEventListener('click', () => {
    cardEl.classList.toggle('flipped');
});
container.appendChild(cardEl);
}

// Initialize
buildDeck();

shuffleBtn.addEventListener('click', shuffle);
drawBtn.addEventListener('click', drawCard);