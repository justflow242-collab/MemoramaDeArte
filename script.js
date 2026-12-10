const arts = [
  { id: "visual", classification: "Artes visuales", manifestation: "Pintura", example: "Mona Lisa", icon: "◉", color: "#ef806f" },
  { id: "scenic", classification: "Artes escénicas", manifestation: "Teatro", example: "Hamlet", icon: "◆", color: "#dfad4b" },
  { id: "music", classification: "Artes musicales", manifestation: "Composición", example: "La Quinta Sinfonía", icon: "♫", color: "#668fd1" },
  { id: "literary", classification: "Artes literarias", manifestation: "Narrativa", example: "Don Quijote", icon: "A", color: "#72a98f" },
  { id: "audiovisual", classification: "Artes audiovisuales", manifestation: "Cinematografía", example: "El viaje a la Luna", icon: "●", color: "#9a79bc" },
  { id: "culinary", classification: "Artes culinarias", manifestation: "Gastronomía", example: "Paella", icon: "♨", color: "#c77b9a" }
];

const board = document.getElementById("gameBoard");
const movesElement = document.getElementById("moves");
const pairsElement = document.getElementById("pairs");
const resetButton = document.getElementById("resetButton");
const winModal = document.getElementById("winModal");
const winSummary = document.getElementById("winSummary");
const playAgainButton = document.getElementById("playAgainButton");

let flippedCards = [];
let moves = 0;
let matchedPairs = 0;
let locked = false;

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function createDeck() {
  const cards = arts.flatMap(art => [
    { ...art, cardType: "classification", title: art.classification, detail: "Clasificación del arte", pairKey: art.id },
    { ...art, cardType: "example", title: art.manifestation, detail: `Ejemplo: ${art.example}`, pairKey: art.id }
  ]);
  return shuffle(cards);
}

function cardMarkup(card, index) {
  return `
    <button class="card" type="button" data-pair="${card.pairKey}" data-index="${index}" aria-label="Carta boca abajo">
      <span class="card-inner">
        <span class="card-face card-back" aria-hidden="true"><span>✦</span></span>
        <span class="card-face card-front" style="--accent:${card.color}">
          <span>
            <span class="card-icon">${card.icon}</span>
            <span class="card-kind">${card.cardType === "classification" ? "Clasificación" : "Manifestación"}</span>
            <span class="card-title">${card.title}</span>
            <span class="card-detail">${card.detail}</span>
          </span>
        </span>
      </span>
    </button>
  `;
}

function renderBoard() {
  board.innerHTML = createDeck().map(cardMarkup).join("");
  document.querySelectorAll(".card").forEach(card => card.addEventListener("click", handleCardClick));
}

function handleCardClick(event) {
  const card = event.currentTarget;
  if (locked || card.classList.contains("flipped") || card.classList.contains("matched")) return;

  card.classList.add("flipped");
  card.setAttribute("aria-label", "Carta descubierta");
  flippedCards.push(card);

  if (flippedCards.length === 2) {
    moves++;
    movesElement.textContent = moves;
    checkMatch();
  }
}

function checkMatch() {
  const [first, second] = flippedCards;
  if (first.dataset.pair === second.dataset.pair) {
    first.classList.add("matched");
    second.classList.add("matched");
    matchedPairs++;
    pairsElement.textContent = matchedPairs;
    flippedCards = [];

    if (matchedPairs === arts.length) {
      window.setTimeout(showWinModal, 650);
    }
  } else {
    locked = true;
    window.setTimeout(() => {
      first.classList.remove("flipped");
      second.classList.remove("flipped");
      first.setAttribute("aria-label", "Carta boca abajo");
      second.setAttribute("aria-label", "Carta boca abajo");
      flippedCards = [];
      locked = false;
    }, 850);
  }
}

function showWinModal() {
  winSummary.textContent = `Completaste el memorama en ${moves} movimientos.`;
  winModal.hidden = false;
  playAgainButton.focus();
}

function resetGame() {
  flippedCards = [];
  moves = 0;
  matchedPairs = 0;
  locked = false;
  movesElement.textContent = "0";
  pairsElement.textContent = "0";
  winModal.hidden = true;
  renderBoard();
}

resetButton.addEventListener("click", resetGame);
playAgainButton.addEventListener("click", resetGame);
renderBoard();
