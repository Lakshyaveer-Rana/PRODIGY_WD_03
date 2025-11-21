// --- DOM Elements ---
const cells = document.querySelectorAll(".cell");
const statusElement = document.getElementById("status");
const resetBtn = document.getElementById("resetBtn");
const menuBtn = document.getElementById("menuBtn");
const boardElement = document.getElementById("board"); // For hover effects

// Mode Select Elements
const modeSelectContainer = document.getElementById("mode-select-container");
const playHumanBtn = document.getElementById("play-human-btn");
const playAiBtn = document.getElementById("play-ai-btn");
const gameContainer = document.getElementById("game-container");

// --- Game State Variables ---
let board = ["", "", "", "", "", "", "", "", ""];
let gameActive = true;
const humanPlayer = "X";
const aiPlayer = "O";
let currentPlayer;
let gameMode; // 'human' or 'ai'

// --- Winning Conditions ---
const winningConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]  // Diagonals
];

// --- Game Setup Functions ---

function startGame(mode) {
    gameMode = mode;
    modeSelectContainer.classList.add("hidden");
    gameContainer.classList.remove("hidden");
    resetGame();
}

function backToMenu() {
    gameContainer.classList.add("hidden");
    modeSelectContainer.classList.remove("hidden");
}

// --- Core Game Functions ---

function handleCellClick(event) {
    const clickedCell = event.target;
    const clickedIndex = parseInt(clickedCell.getAttribute("data-index"));

    // 1. Check if move is valid
    if (board[clickedIndex] !== "" || !gameActive) {
        return;
    }

    // --- Human vs Human Logic ---
    if (gameMode === 'human') {
        updateGame(clickedIndex, currentPlayer);
        if (checkEndCondition(currentPlayer)) {
            return; // Game over
        }
        switchPlayer();
    
    // --- Human vs AI Logic ---
    } else if (gameMode === 'ai') {
        // Human's move (only if it's their turn)
        if (currentPlayer === humanPlayer) {
            updateGame(clickedIndex, humanPlayer);
            if (checkEndCondition(humanPlayer)) {
                return; // Game over
            }
            switchPlayer();

            // Call AI move after a delay
            document.body.style.pointerEvents = 'none'; // Disable clicks
            setTimeout(() => {
                aiMove();
                document.body.style.pointerEvents = 'auto'; // Re-enable clicks
            }, 600);
        }
    }
}

function updateGame(index, player) {
    board[index] = player;
    cells[index].textContent = player;
    cells[index].classList.add(player.toLowerCase());
}

function switchPlayer() {
    currentPlayer = (currentPlayer === "X") ? "O" : "X";
    
    if (gameActive) {
        if (gameMode === 'ai') {
            statusElement.textContent = (currentPlayer === humanPlayer) ? "Your turn (X)" : "AI's turn (O)";
        } else {
            statusElement.textContent = `Player ${currentPlayer}'s turn`;
        }

        // Update board class for CSS hover effect
        if (currentPlayer === 'X') {
            boardElement.classList.remove('turn-o');
            boardElement.classList.add('turn-x');
        } else {
            boardElement.classList.remove('turn-x');
            boardElement.classList.add('turn-o');
        }
    }
}

function checkEndCondition(player) {
    const winningLine = checkWin(board, player); // Get the line

    if (winningLine) { // Check if a line was returned
        if (player === humanPlayer) {
            statusElement.textContent = "You win! 🎉";
            triggerCelebration(); // Confetti!
        } else { // Player 'O' won
            statusElement.textContent = (gameMode === 'ai') ? "AI wins!" : "Player O wins!";
        }
        gameActive = false;
        highlightWin(winningLine); // Highlight the winning cells
        boardElement.classList.remove('turn-x', 'turn-o'); // Stop hover
        return true; // Game is over
    }

    if (!board.includes("")) {
        statusElement.textContent = "It's a draw!";
        gameActive = false;
        boardElement.classList.remove('turn-x', 'turn-o'); // Stop hover
        return true; // Game is over
    }
    return false; // Game is not over
}

function checkWin(currentBoard, player) {
    for (let i = 0; i < winningConditions.length; i++) {
        const condition = winningConditions[i];
        const [a, b, c] = condition;
        if (currentBoard[a] === player && currentBoard[b] === player && currentBoard[c] === player) {
            return condition; // Return the winning line
        }
    }
    return null; // Return null if no win
}

function highlightWin(line) {
    line.forEach(index => {
        cells[index].classList.add('winning-cell');
    });
}

function resetGame() {
    board = ["", "", "", "", "", "", "", "", ""];
    gameActive = true;
    currentPlayer = "X";
    
    if (gameMode === 'ai') {
        statusElement.textContent = "Your turn (X)";
    } else {
        statusElement.textContent = "Player X's turn";
    }

    // Reset UI
    cells.forEach(cell => {
        cell.textContent = "";
        cell.classList.remove("x", "o", "winning-cell"); // Clear all styles
    });
    
    // Set initial hover state for 'X'
    boardElement.classList.remove('turn-o');
    boardElement.classList.add('turn-x');
    document.body.style.pointerEvents = 'auto'; // Ensure clicks are enabled
}

// --- AI Logic ---
function aiMove() {
    if (!gameActive) return;
    let bestMove = -1;

    // 1. AI: Check for a winning move
    for (let i = 0; i < 9; i++) {
        if (board[i] === "") {
            board[i] = aiPlayer;
            if (checkWin(board, aiPlayer)) { bestMove = i; }
            board[i] = "";
            if (bestMove !== -1) break;
        }
    }
    // 2. AI: Check for a blocking move
    if (bestMove === -1) {
        for (let i = 0; i < 9; i++) {
            if (board[i] === "") {
                board[i] = humanPlayer;
                if (checkWin(board, humanPlayer)) { bestMove = i; }
                board[i] = "";
                if (bestMove !== -1) break;
            }
        }
    }
    // 3. AI: Take the center
    if (bestMove === -1 && board[4] === "") { bestMove = 4; }
    // 4. AI: Take an empty corner
    if (bestMove === -1) {
        const corners = [0, 2, 6, 8].filter(i => board[i] === "");
        if (corners.length > 0) {
            bestMove = corners[Math.floor(Math.random() * corners.length)];
        }
    }
    // 5. AI: Take an empty side
    if (bestMove === -1) {
        const sides = [1, 3, 5, 7].filter(i => board[i] === "");
        if (sides.length > 0) {
            bestMove = sides[Math.floor(Math.random() * sides.length)];
        }
    }
    
    // Make the move
    if (bestMove !== -1) {
        updateGame(bestMove, aiPlayer);
        if (checkEndCondition(aiPlayer)) { return; } // Check if AI won
    }
    
    // Switch back to human player
    switchPlayer();
}

// --- Celebration Function ---
function triggerCelebration() {
    // Use flower emojis
    const flowerEmojis = ['🌸', '🌼', '🌷', '🌺', '🌻'];

    // Create a confetti function that uses scalar to make emojis
    const flowerConfetti = confetti.create(null, {
        resize: true,
        useWorker: true
    });

    // Fire a burst of flowers
    flowerConfetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        shapes: flowerEmojis,
        scalar: 2.5 // Makes the emojis larger
    });
}

// --- Event Listeners ---
cells.forEach(cell => cell.addEventListener("click", handleCellClick));
resetBtn.addEventListener("click", resetGame);
menuBtn.addEventListener("click", backToMenu);
playHumanBtn.addEventListener("click", () => startGame('human'));
playAiBtn.addEventListener("click", () => startGame('ai'));