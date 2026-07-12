const Gameboard = (() => {
  let board = ["", "", "", "", "", "", "", "", ""];

  const getBoard = () => board;

  const placeMarker = (index, marker) => {
    if (board[index] !== "") return false;
    board[index] = marker;
    return true;
  };

  const reset = () => {
    board = ["", "", "", "", "", "", "", "", ""];
  };

  return { getBoard, placeMarker, reset };
})();

const createPlayer = (name, marker) => {
  return { name, marker };
};

const GameController = (() => {
  let player1;
  let player2;
  let activePlayer;
  let gameOver = false;

  const winConditions = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];

  const switchPlayer = () => {
    activePlayer = activePlayer === player1 ? player2 : player1;
  };

  const getActivePlayer = () => activePlayer;

  const checkWin = () => {
    const board = Gameboard.getBoard();
    return winConditions.some(combo =>
      combo.every(i => board[i] === activePlayer.marker)
    );
  };

  const checkTie = () => Gameboard.getBoard().every(cell => cell !== "");

  const isGameOver = () => gameOver;

  const playRound = (index) => {
    if (gameOver) return { status: "over" };

    if (!Gameboard.placeMarker(index, activePlayer.marker)) {
      return { status: "invalid" };
    }

    if (checkWin()) {
      gameOver = true;
      return { status: "win", player: activePlayer };
    }

    if (checkTie()) {
      gameOver = true;
      return { status: "tie" };
    }

    switchPlayer();
    return { status: "continue", player: activePlayer };
  };

  const startGame = (name1, name2) => {
    player1 = createPlayer(name1 || "Player 1", "X");
    player2 = createPlayer(name2 || "Player 2", "O");
    activePlayer = player1;
    gameOver = false;
    Gameboard.reset();
  };

  return { playRound, startGame, getActivePlayer, isGameOver };
})();

const DisplayController = (() => {
  const boardDiv = document.getElementById("board");
  const statusDiv = document.getElementById("status");
  const startBtn = document.getElementById("startBtn");
  const player1Input = document.getElementById("player1Name");
  const player2Input = document.getElementById("player2Name");

  const renderBoard = () => {
    boardDiv.innerHTML = "";
    const board = Gameboard.getBoard();

    board.forEach((cell, index) => {
      const cellBtn = document.createElement("button");
      cellBtn.classList.add("cell");
      cellBtn.textContent = cell;
      cellBtn.disabled = GameController.isGameOver();
      cellBtn.addEventListener("click", () => handleCellClick(index));
      boardDiv.appendChild(cellBtn);
    });
  };

  const handleCellClick = (index) => {
    const result = GameController.playRound(index);

    if (result.status === "invalid" || result.status === "over") return;

    renderBoard();

    if (result.status === "win") {
      statusDiv.textContent = `${result.player.name} wins!`;
    } else if (result.status === "tie") {
      statusDiv.textContent = "It's a tie!";
    } else {
      statusDiv.textContent = `${result.player.name}'s turn (${result.player.marker})`;
    }
  };

  const handleStart = () => {
    GameController.startGame(player1Input.value, player2Input.value);
    renderBoard();
    const active = GameController.getActivePlayer();
    statusDiv.textContent = `${active.name}'s turn (${active.marker})`;
    startBtn.textContent = "Restart Game";
  };

  startBtn.addEventListener("click", handleStart);

  return { renderBoard };
})();