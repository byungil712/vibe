import { useState, useEffect, useCallback } from 'react';
import './App.css';

interface ShapeData {
  id: number;
  type: 'circle' | 'square' | 'triangle';
  size: number;
  color: string;
  x: number;
  score: number;
  duration: number;
}

const SHAPE_TYPES: ('circle' | 'square' | 'triangle')[] = ['circle', 'square', 'triangle'];
const COLORS = ['#FF5F5F', '#5FFF5F', '#5F5FFF', '#FFFF5F', '#FF5FFF', '#5FFFFF', '#FFA500', '#8A2BE2'];

function App() {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [shapes, setShapes] = useState<ShapeData[]>([]);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isGameStarted, setIsGameStarted] = useState(false);

  const startGame = () => {
    setScore(0);
    setTimeLeft(60);
    setShapes([]);
    setIsGameOver(false);
    setIsGameStarted(true);
  };

  // Timer logic
  useEffect(() => {
    if (isGameStarted && timeLeft > 0 && !isGameOver) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    } else if (isGameStarted && timeLeft === 0) {
      setIsGameOver(true);
    }
  }, [isGameStarted, timeLeft, isGameOver]);

  // Shape generation logic
  useEffect(() => {
    if (isGameStarted && !isGameOver) {
      const generator = setInterval(() => {
        const id = Date.now() + Math.random();
        const type = SHAPE_TYPES[Math.floor(Math.random() * SHAPE_TYPES.length)];
        const color = COLORS[Math.floor(Math.random() * COLORS.length)];
        
        // Size: 0 (small), 1 (medium), 2 (large)
        const sizeLevel = Math.floor(Math.random() * 3);
        const size = [30, 60, 90][sizeLevel];
        const scoreVal = [3, 2, 1][sizeLevel];
        
        const x = Math.random() * (window.innerWidth - size);
        const duration = 1 + Math.random() * 2; // 3 to 7 seconds

        const newShape: ShapeData = {
          id,
          type,
          size,
          color,
          x,
          score: scoreVal,
          duration,
        };

        setShapes((prev) => [...prev, newShape]);

        // Remove shape after animation ends
        setTimeout(() => {
          setShapes((prev) => prev.filter((s) => s.id !== id));
        }, duration * 1000);
      }, 800);

      return () => clearInterval(generator);
    }
  }, [isGameStarted, isGameOver]);

  const handleShapeClick = useCallback((id: number, scoreVal: number) => {
    setScore((prev) => prev + scoreVal);
    setShapes((prev) => prev.filter((s) => s.id !== id));
  }, []);

  return (
    <div className="game-container">
      {!isGameStarted ? (
        <div className="game-over-overlay">
          <div className="game-over-modal">
            <h1>도형 클릭 미니게임</h1>
            <p>위에서 떨어지는 도형을 클릭하여 점수를 얻으세요!</p>
            <p>작은 도형일수록 점수가 높습니다 (최대 3점).</p>
            <button onClick={startGame}>게임 시작</button>
          </div>
        </div>
      ) : (
        <>
          <div className="hud">
            <div className="score">점수: {score}</div>
            <div className="timer">시간: {timeLeft}초</div>
          </div>

          {shapes.map((shape) => (
            <div
              key={shape.id}
              className={`shape-hitbox ${shape.type}`}
              style={{
                left: shape.x,
                width: shape.size,
                height: shape.size,
                animationDuration: `${shape.duration}s`,
              }}
              onClick={() => handleShapeClick(shape.id, shape.score)}
            >
              <div 
                className="shape-visual"
                style={{ backgroundColor: shape.color }}
              />
            </div>
          ))}

          {isGameOver && (
            <div className="game-over-overlay">
              <div className="game-over-modal">
                <h1>게임 종료!</h1>
                <p>최종 점수: {score}</p>
                <button onClick={startGame}>다시하기</button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default App;
