// ====== Card & Deck Setup ======
const suits = ['spades', 'clubs', 'hearts', 'diamonds']; // fixed typo from 'diamond'
const ranks = [
  { name: 'ace', value: 11 },
  { name: '2', value: 2 },
  { name: '3', value: 3 },
  { name: '4', value: 4 },
  { name: '5', value: 5 },
  { name: '6', value: 6 },
  { name: '7', value: 7 },
  { name: '8', value: 8 },
  { name: '9', value: 9 },
  { name: '10', value: 10 },
  { name: 'jack', value: 10 },
  { name: 'queen', value: 10 },
  { name: 'king', value: 10 }
];

function createDeck() {
  const deck = [];
  for (let suit of suits) {
    for (let rank of ranks) {
      deck.push({
        suit: suit,
        rank: rank.name,
        value: rank.value,
        img: `./deck/${rank.name}_of_${suit}.png` // Backticks to embed variables
      });
    }
  }
  return deck;
}

function shuffle(deck) {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// ====== Game State ======
let deck = [];
let userCards = [];
let computerCards = [];
let isGameOver = false;
let userStands = false;

// ====== Button Handling ======
function enableHitStand(enable) {
  document.querySelector(".game-buttons.hit").disabled = !enable;
  document.querySelector(".game-buttons.stand").disabled = !enable;
}

// ====== Game Flow ======
function startGame() {
  deck = shuffle(createDeck());
  userCards = [deck.pop(), deck.pop()];
  computerCards = [deck.pop(), deck.pop()];
  isGameOver = false;
  userStands = false;
  enableHitStand(true);
  displayCards();
  hideResultPopup();
}

function hit() {
  if (!isGameOver && !userStands) {
    userCards.push(deck.pop());
    displayCards();
    if (calculateScore(userCards) > 21) {
      isGameOver = true;
      endGame();
      enableHitStand(false);
    }
  }
}

function stand() {
  userStands = true;
  enableHitStand(false);
  dealerTurn();
}

function dealerTurn() {
  while (calculateScore(computerCards) < 17) {
    computerCards.push(deck.pop());
  }
  isGameOver = true;
  displayCards(true); // Reveal dealer's cards
  endGame();
}

function quit() {
  userCards = [];
  computerCards = [];
  isGameOver = false;
  userStands = false;
  deck = [];
  displayCards();
  hideResultPopup();
  enableHitStand(false);
}

// ====== Card Display ======
function displayCards(revealComp = false) {
  // User cards and score
  const userDiv = document.getElementById("user-stack");
  userDiv.innerHTML = "";
  userCards.forEach(card => {
    const img = document.createElement("img");
    img.src = card.img;
    img.className = "card-back";
    userDiv.appendChild(img);
  });
  document.getElementById("user-score").textContent = "Score: " + calculateScore(userCards);

  // Computer cards and score
  const compDiv = document.getElementById("comp-stack");
  compDiv.innerHTML = "";
  computerCards.forEach((card, i) => {
    const img = document.createElement("img");
    img.className = "card-back";
    if (i === 0 || revealComp || isGameOver || userStands) {
      img.src = card.img;
    } else {
      img.src = "./card-back.png";
    }
    compDiv.appendChild(img);
  });

  // Computer score: show only the first card value if not revealed
  let compScore = revealComp || isGameOver || userStands
    ? calculateScore(computerCards)
    : computerCards[0].value;
  document.getElementById("computer-score").textContent = "Score: " + compScore;
}

// ====== Score Calculation ======
function calculateScore(cards) {
  let sum = cards.reduce((acc, card) => acc + card.value, 0);
  let aceCount = cards.filter(card => card.rank === 'ace').length;
  while (sum > 21 && aceCount > 0) {
    sum -= 10;
    aceCount -= 1;
  }
  return sum;
}

// ====== Game Result & Popup ======
function endGame() {
  const userScore = calculateScore(userCards);
  const compScore = calculateScore(computerCards);
  let result = "";

  if (userScore > 21) {
    result = "You went over. You lose 😭";
  } else if (compScore > 21) {
    result = "Opponent went over. You win 😁";
  } else if (userScore === compScore) {
    result = "Draw 🙃";
  } else if (userScore === 21 && userCards.length === 2) {
    result = "Blackjack! You win 😎";
  } else if (compScore === 21 && computerCards.length === 2) {
    result = "Lose, opponent has Blackjack 😱";
  } else if (userScore > compScore) {
    result = "You win 😃";
  } else {
    result = "You lose 😤";
  }

  showResultPopup(result +
    `<br>Your cards (${userScore}): ${userCards.map(c => c.rank + " of " + c.suit).join(", ")}<br>Computer cards (${compScore}): ${computerCards.map(c => c.rank + " of " + c.suit).join(", ")}`);
}

function showResultPopup(message) {
  const overlay = document.getElementById("blackjack-popup-overlay");
  const popup = document.getElementById("blackjack-popup");

  popup.querySelector("h2").innerText = "Game Result";
  popup.querySelector("p").innerHTML = message;

  overlay.style.display = "block";
  popup.style.display = "block";

  document.getElementById("blackjack-popup-close").onclick = function () {
    overlay.style.display = "none";
    popup.style.display = "none";
  };
}

function hideResultPopup() {
  const overlay = document.getElementById("blackjack-popup-overlay");
  const popup = document.getElementById("blackjack-popup");
  overlay.style.display = "none";
  popup.style.display = "none";
}

// ====== Event Listeners ======
window.addEventListener("DOMContentLoaded", function () {
  document.querySelector(".game-buttons.start").addEventListener("click", startGame);
  document.querySelector(".game-buttons.quit").addEventListener("click", quit);
  document.querySelector(".game-buttons.hit").addEventListener("click", hit);
  document.querySelector(".game-buttons.stand").addEventListener("click", stand);

  // Optional: Show intro popup on load - remove if you use a separate intro popup mechanism
  /*
  const overlay = document.getElementById("blackjack-popup-overlay");
  const popup = document.getElementById("blackjack-popup");

  popup.querySelector("h2").innerText = "How Does Blackjack Work?";
  popup.querySelector("p").innerHTML = `
    <strong>Blackjack</strong> is played between one or more players and a dealer.<br/>
    The goal is to have your card total as close to <b>21</b> as possible without going over ("busting").<br/>
    Number cards count as their value, face cards as 10, and aces as 1 or 11.<br/>
    Each player is dealt 2 cards and can choose to <b>Hit</b> (take another card) or <b>Stand</b> (keep their hand).<br/>
    The dealer must hit until they have at least 17.<br/>
    Whoever is closer to 21 (without busting) wins!
  `;

  overlay.style.display = "block";
  popup.style.display = "block";

  document.getElementById("blackjack-popup-close").onclick = () => {
    overlay.style.display = "none";
    popup.style.display = "none";
  };
  */
});
