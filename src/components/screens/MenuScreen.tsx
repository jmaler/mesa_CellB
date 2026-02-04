import { useNavigate } from 'react-router-dom';

export function MenuScreen() {
  const navigate = useNavigate();

  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-8">
      <h1 className="text-5xl text-primary text-center font-bold tracking-wide">
        CELL CONVEYOR
      </h1>
      <p className="text-lg text-text-dim">
        Build your cellular factory
      </p>
      <div className="flex flex-col gap-4 items-center mt-8">
        <button
          className="btn btn-primary btn-lg"
          onClick={() => navigate('/levels')}
        >
          PLAY
        </button>
        <button className="btn btn-secondary">
          HOW TO PLAY
        </button>
      </div>
    </div>
  );
}
