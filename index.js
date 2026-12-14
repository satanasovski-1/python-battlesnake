// Welcome to
// __________         __    __  .__                               __
// \______   \_____ _/  |__/  |_|  |   ____   ______ ____ _____  |  | __ ____
//  |    |  _/\__  \\   __\   __\  | _/ __ \ /  ___//    \\__  \ |  |/ // __ \
//  |    |   \ / __ \|  |  |  | |  |_\  ___/ \___ \|   |  \/ __ \|    <\  ___/
//  |________/(______/__|  |__| |____/\_____>______>___|__(______/__|__\\_____>
//
// This file can be a nice home for your Battlesnake logic and helper functions.
//
// To get you started we've included code to prevent your Battlesnake from moving backwards.
// For more info see docs.battlesnake.com

import runServer from './server.js';
import chalk from 'chalk';

// info is called when you create your Battlesnake on play.battlesnake.com
// and controls your Battlesnake's appearance
// TIP: If you open your Battlesnake URL in a browser you should see this data
function info() {
  console.log("INFO");

  return {
    apiversion: "1",
    author: "YOUR-USERNAME", // your Battlesnake username
    color: "#7B3F61",        // snake colour
    head: "smile",           // snake head
    tail: "curled",          // snake tail
  };
}

// start is called when your Battlesnake begins a game
function start(gameState) {
  console.log("GAME START");
}

// end is called when your Battlesnake finishes a game
function end(gameState) {
  console.log("GAME OVER\n");
}
// Prints the board in the console
//  .  = empty cell
//  F  = food
//  H  = snake head
//  o  = snake body
function printBoard(board) {
  // Map from "x,y" to what should be printed in that cell
  const cells = new Map();

  // Mark the food
  for (const food of board.food) {
    cells.set(`${food.x},${food.y}`, chalk.bgRed.white(' F '));
  }

  // Mark the snakes, each snake gets its own colour
  const snakeColours = [chalk.bgGreen, chalk.bgBlue, chalk.bgYellow, chalk.bgMagenta];

  for (let i = 0; i < board.snakes.length; i++) {
    const snake = board.snakes[i];
    const colour = snakeColours[i % snakeColours.length];

    // From tail to head, so the head is written last
    for (let j = snake.body.length - 1; j >= 0; j--) {
      const part = snake.body[j];
      const symbol = (j === 0) ? ' H ' : ' o ';
      cells.set(`${part.x},${part.y}`, colour.black(symbol));
    }
  }

  // Print top row first (y = 0 is the bottom row in Battlesnake)
  for (let y = board.height - 1; y >= 0; y--) {
    for (let x = 0; x < board.width; x++) {
      const key = `${x},${y}`;
      if (cells.has(key)) {
        process.stdout.write(cells.get(key));
      } else {
        process.stdout.write(chalk.gray(' . '));
      }
    }
    console.log(); // new line at the end of each row
  }
  console.log();
}


// move is called on every turn and returns your next move
// Valid moves are "up", "down", "left", or "right"
// See https://docs.battlesnake.com/api/example-move for available data
function move(gameState) {

  // console.log(gameState);
  printBoard(gameState.board);

  let isMoveSafe = {
    up: true,
    down: true,
    left: true,
    right: true
  };

  // We've included code to prevent your Battlesnake from moving backwards
  const myHead = gameState.you.body[0];
  const myNeck = gameState.you.body[1];

  if (myNeck.x < myHead.x) {        // Neck is left of head, don't move left
    isMoveSafe.left = false;

  } else if (myNeck.x > myHead.x) { // Neck is right of head, don't move right
    isMoveSafe.right = false;

  } else if (myNeck.y < myHead.y) { // Neck is below head, don't move down
    isMoveSafe.down = false;

  } else if (myNeck.y > myHead.y) { // Neck is above head, don't move up
    isMoveSafe.up = false;
  }

// Where the head would be after each move
const nextPositions = {
  up:    { x: myHead.x,     y: myHead.y + 1 },
  down:  { x: myHead.x,     y: myHead.y - 1 },
  left:  { x: myHead.x - 1, y: myHead.y },
  right: { x: myHead.x + 1, y: myHead.y }
};

// TODO 1 - Prevent the snake from moving out of bounds
const boardWidth = gameState.board.width;
const boardHeight = gameState.board.height;

for (const direction in nextPositions) {
  const pos = nextPositions[direction];
  if (pos.x < 0 || pos.x >= boardWidth || pos.y < 0 || pos.y >= boardHeight) {
    isMoveSafe[direction] = false;
  }
}

// TODO 2 - Prevent the snake from colliding with itself
const myBody = gameState.you.body;

for (const direction in nextPositions) {
  const pos = nextPositions[direction];
  for (const part of myBody) {
    if (part.x === pos.x && part.y === pos.y) {
      isMoveSafe[direction] = false;
    }
  }
}

// TODO 3 - Prevent the snake from colliding with other snakes
const opponents = gameState.board.snakes;

for (const direction in nextPositions) {
  const pos = nextPositions[direction];
  for (const snake of opponents) {
    if (snake.id === gameState.you.id) {
      continue; // skip our own snake, already checked above
    }
    for (const part of snake.body) {
      if (part.x === pos.x && part.y === pos.y) {
        isMoveSafe[direction] = false;
      }
    }
  }
}

  // Are there any safe moves left?
  const safeMoves = Object.keys(isMoveSafe).filter(key => isMoveSafe[key]);
  if (safeMoves.length == 0) {
    console.log(`MOVE ${gameState.turn}: No safe moves detected! Moving down`);
    return { move: "down" };
  }

  // Choose a random move from the safe moves
  const nextMove = safeMoves[Math.floor(Math.random() * safeMoves.length)];

  // TODO: Step 4 - Move towards food instead of random, to regain health and survive longer
  // food = gameState.board.food;

  console.log(`MOVE ${gameState.turn}: ${nextMove}`)
  return { move: nextMove };
}

runServer({
  info: info,
  start: start,
  move: move,
  end: end
});
