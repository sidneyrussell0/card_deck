const assert = require('node:assert/strict');
const test = require('node:test');

const {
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
    getDeck,
    getState,
    setState
} = require('../script');

function card(value, suit = '\u2660') {
    return { value, suit };
}

function cardKey(deckCard) {
    return `${deckCard.value}${deckCard.suit}`;
}

test('buildDeck creates a full 52-card deck with valid UTF-8 suits', () => {
    buildDeck();

    const deck = getDeck();
    const uniqueCards = new Set(deck.map(cardKey));

    assert.equal(deck.length, 52);
    assert.equal(uniqueCards.size, 52);
    assert.deepEqual(suits, ['\u2660', '\u2665', '\u2666', '\u2663']);
    assert.equal(deck.filter((deckCard) => deckCard.suit === '\u2660').length, values.length);
    assert.equal(deck.filter((deckCard) => deckCard.suit === '\u2665').length, values.length);
    assert.equal(deck.filter((deckCard) => deckCard.suit === '\u2666').length, values.length);
    assert.equal(deck.filter((deckCard) => deckCard.suit === '\u2663').length, values.length);
});

test('shuffle resets to a full deck and preserves every unique card', () => {
    buildDeck();
    drawCard();
    drawCard();

    assert.equal(getDeck().length, 50);

    shuffle();

    const deck = getDeck();
    const uniqueCards = new Set(deck.map(cardKey));

    assert.equal(deck.length, 52);
    assert.equal(uniqueCards.size, 52);
});

test('shuffle uses Fisher-Yates random indexes', () => {
    buildDeck();

    const originalRandom = Math.random;
    const observedCalls = [];

    Math.random = () => {
        observedCalls.push(true);
        return 0.25;
    };

    try {
        shuffle();
    } finally {
        Math.random = originalRandom;
    }

    assert.equal(observedCalls.length, 51);
});

test('drawCard removes and returns one card from the deck', () => {
    buildDeck();

    const drawnCard = drawCard();

    assert.deepEqual(drawnCard, card('K', '\u2663'));
    assert.equal(getDeck().length, 51);
});

test('scoreHand treats aces as 11 or 1 to avoid busting', () => {
    assert.equal(scoreHand([card('A'), card('9')]), 20);
    assert.equal(scoreHand([card('A'), card('9'), card('5')]), 15);
    assert.equal(scoreHand([card('A'), card('A'), card('9')]), 21);
});

test('determineWinner handles blackjack, busts, wins, and pushes', () => {
    assert.equal(determineWinner([card('A'), card('K')], [card('10'), card('9')]), 'Blackjack! Player wins!');
    assert.equal(determineWinner([card('10'), card('9'), card('5')], [card('8'), card('8')]), 'Player busts. Dealer wins.');
    assert.equal(determineWinner([card('10'), card('8')], [card('10'), card('7')]), 'Player wins!');
    assert.equal(determineWinner([card('10'), card('7')], [card('10'), card('7')]), 'Push. It is a tie.');
});

test('startRound deals two cards to player and dealer', () => {
    startRound(() => 0.1);

    const state = getState();

    assert.equal(state.playerHand.length, 2);
    assert.equal(state.dealerHand.length, 2);
    assert.equal(state.deck.length, 48);
    assert.equal(state.gameOver, false);
    assert.equal(state.dealerRevealed, false);
});

test('startRound ignores browser event objects passed by click handlers', () => {
    assert.doesNotThrow(() => startRound({ type: 'click' }));

    const state = getState();

    assert.equal(state.playerHand.length, 2);
    assert.equal(state.dealerHand.length, 2);
    assert.equal(state.deck.length, 48);
});

test('hit adds a player card and ends the round on bust', () => {
    setState({
        deck: [card('5')],
        playerHand: [card('10'), card('8')],
        dealerHand: [card('9'), card('7')],
        dealerRevealed: false,
        gameOver: false,
        message: 'Hit or stand.'
    });

    hit();

    const state = getState();

    assert.equal(state.playerHand.length, 3);
    assert.equal(scoreHand(state.playerHand), 23);
    assert.equal(state.gameOver, true);
    assert.equal(state.dealerRevealed, true);
    assert.equal(state.message, 'Player busts. Dealer wins.');
});

test('stand draws dealer cards until at least 17 and finishes the round', () => {
    setState({
        deck: [card('5'), card('4')],
        playerHand: [card('10'), card('8')],
        dealerHand: [card('6'), card('5')],
        dealerRevealed: false,
        gameOver: false,
        message: 'Hit or stand.'
    });

    stand();

    const state = getState();

    assert.equal(scoreHand(state.dealerHand), 20);
    assert.equal(state.dealerHand.length, 4);
    assert.equal(state.gameOver, true);
    assert.equal(state.dealerRevealed, true);
    assert.equal(state.message, 'Dealer wins.');
});
