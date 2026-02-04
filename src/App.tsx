import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { MenuScreen } from './components/screens/MenuScreen';
import { LevelSelectScreen } from './components/screens/LevelSelectScreen';
import { GameScreen } from './components/screens/GameScreen';

export default function App() {
  return (
    <BrowserRouter>
      <div className="w-full h-full bg-bg-deep text-white font-sans">
        <Routes>
          <Route path="/" element={<MenuScreen />} />
          <Route path="/levels" element={<LevelSelectScreen />} />
          <Route path="/game/:levelId" element={<GameScreen />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
