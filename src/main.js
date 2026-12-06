import { Chess } from 'chess.js';
import './style.css';

const game = new Chess();
const boardEl = document.querySelector('#board');
const moveList = document.querySelector('#moveList');
const message = document.querySelector('#message');
const turnStatus = document.querySelector('#turnStatus');
const engineStatus = document.querySelector('#engineStatus');
const engineBadge = document.querySelector('#engineBadge');
const thinkTime = document.querySelector('#thinkTime');
const evaluation = document.querySelector('#evaluation');
const depthEl = document.querySelector('#depth');
const pieces = { wk:'♔', wq:'♕', wr:'♖', wb:'♗', wn:'♘', wp:'♙', bk:'♚', bq:'♛', br:'♜', bb:'♝', bn:'♞', bp:'♟' };
let selected = null, legalTargets = [], worker = null, engineReady = false, thinking = false, lastMove = null;
const files = 'abcdefgh';

function startEngine() {
  try {
    worker = new Worker(`${import.meta.env.BASE_URL}engine/stockfish-19-lite-single.js`);
    worker.onmessage = ({data}) => {
      const line = String(data);
      if (line === 'uciok') worker.postMessage('isready');
      if (line === 'readyok') {
        engineReady = true;
        engineStatus.textContent = '엔진 준비 완료';
        engineBadge.textContent = '엔진 온라인';
        engineBadge.classList.add('ready');
        if (game.turn() === 'b' && !game.isGameOver()) askEngine();
      }
      if (line.startsWith('info ')) {
        const d = line.match(/\bdepth (\d+)/), cp = line.match(/\ score cp (-?\d+)/);
        if (d) depthEl.textContent = d[1];
        if (cp) evaluation.textContent = `${(Number(cp[1])/100).toFixed(2)} (백 기준)`;
      }
      if (line.startsWith('bestmove ')) {
        const uci = line.split(' ')[1];
        thinking = false;
        if (uci && uci !== '(none)' && game.turn() === 'b' && !game.isGameOver()) {
          const from = uci.slice(0,2), to = uci.slice(2,4), promotion = uci[4] || 'q';
          try { game.move({from, to, promotion}); lastMove = {from,to}; }
          catch {}
          render();
        }
      }
    };
    worker.onerror = () => {
      engineStatus.textContent = '엔진 파일을 불러오지 못했습니다';
      engineBadge.textContent = '엔진 오류';
      message.textContent = '배포 파일에 엔진이 포함됐는지 확인해 주세요.';
    };
    worker.postMessage('uci');
  } catch {
    engineStatus.textContent = '이 브라우저에서 엔진을 시작하지 못했습니다';
  }
}
function render() {
  boardEl.innerHTML = '';
  const board = game.board();
  for (let r=0; r<8; r++) for (let c=0; c<8; c++) {
    const square = `${files[c]}${8-r}`;
    const piece = board[r][c];
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = `square ${(r+c)%2 ? 'dark':'light'}`;
    cell.dataset.square = square;
    if (selected === square) cell.classList.add('selected');
    if (legalTargets.includes(square)) cell.classList.add(piece ? 'capture':'target');
    if (lastMove && (lastMove.from === square || lastMove.to === square)) cell.classList.add('last');
    if (piece) {
      const glyph = document.createElement('span');
      glyph.className = `piece ${piece.color === 'w' ? 'white-piece':'black-piece'}`;
      glyph.textContent = pieces[piece.color + piece.type];
      cell.append(glyph);
    }
    if (c === 0) { const rank=document.createElement('i'); rank.className='coord rank'; rank.textContent=String(8-r); cell.append(rank); }
    if (r === 7) { const file=document.createElement('i'); file.className='coord file'; file.textContent=files[c]; cell.append(file); }
    cell.addEventListener('click', () => onSquare(square));
    boardEl.append(cell);
  }
  renderMoves();
  if (game.isCheckmate()) message.textContent = game.turn() === 'w' ? '체크메이트 — Stockfish 승리' : '체크메이트 — 내가 승리!';
  else if (game.isDraw()) message.textContent = '무승부입니다.';
  else if (game.isCheck()) message.textContent = '체크!';
  turnStatus.textContent = game.turn() === 'w' ? '내 차례' : 'Stockfish 생각 중';
}
function renderMoves() {
  const history = game.history();
  moveList.innerHTML = '';
  if (!history.length) { moveList.innerHTML = '<li class="empty">아직 수가 없습니다.</li>'; return; }
  for (let i=0; i<history.length; i+=2) {
    const li=document.createElement('li');
    li.textContent = `${Math.floor(i/2)+1}. ${history[i]}${history[i+1] ? '  '+history[i+1] : ''}`;
    moveList.append(li);
  }
  moveList.scrollTop = moveList.scrollHeight;
}
function onSquare(square) {
  if (thinking || game.turn() !== 'w' || game.isGameOver()) return;
  const piece = game.get(square);
  if (selected && legalTargets.includes(square)) {
    try {
      game.move({from:selected,to:square,promotion:'q'});
      lastMove={from:selected,to:square}; selected=null; legalTargets=[]; render();
      if (!game.isGameOver()) askEngine();
      return;
    } catch {}
  }
  if (piece && piece.color === 'w') {
    selected=square;
    legalTargets=game.moves({square,verbose:true}).map(m=>m.to);
  } else { selected=null; legalTargets=[]; }
  render();
}
function askEngine() {
  if (!worker || !engineReady || thinking || game.isGameOver()) return;
  thinking=true; selected=null; legalTargets=[]; render();
  message.textContent='Stockfish 계산 중…';
  const moves=game.history({verbose:true}).map(m=>m.from+m.to+(m.promotion||''));
  worker.postMessage('position startpos'+(moves.length ? ' moves '+moves.join(' ') : ''));
  worker.postMessage(`go movetime ${thinkTime.value}`);
}
document.querySelector('#newGame').addEventListener('click', () => {
  game.reset(); selected=null; legalTargets=[]; lastMove=null; thinking=false;
  if (worker) worker.postMessage('stop');
  evaluation.textContent='—'; depthEl.textContent='—';
  message.textContent='백(나)부터 시작합니다. 기물을 눌러 이동할 칸을 선택하세요.';
  render();
});
document.querySelector('#undo').addEventListener('click', () => {
  if (worker) worker.postMessage('stop');
  thinking=false;
  if (game.history().length) game.undo();
  if (game.history().length && game.turn()==='b') game.undo();
  selected=null; legalTargets=[]; lastMove=null; render();
  message.textContent='한 수를 무르었습니다.';
});
render();
startEngine();