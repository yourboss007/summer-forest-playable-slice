import { Game } from './game.js';

const canvas = document.getElementById('game');
const ui = document.getElementById('ui');
const game = new Game(canvas, ui);
game.start();
window.__SLICE1__ = game.debug;
