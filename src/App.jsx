import LiquidEther from './components/LiquidEther';
import Logo from './components/Logo';

export default function App() {
  return (
    <main className="hero">
      <div className="hero__bg">
        <LiquidEther
          colors={['#ef4444', '#ef4444', '#ef4444']}
          mouseForce={20}
          cursorSize={100}
          persistence={0.75}
          autoDemo={true}
          autoSpeed={0.5}
          autoIntensity={2.2}
        />
      </div>

      <h1 className="hero__logo">
        <Logo />
      </h1>
    </main>
  );
}
