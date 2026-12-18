import { StadiumCanvas } from './components/canvas/StadiumCanvas';
import { HudOverlay } from './components/ui/HudOverlay';
import { ErrorBoundary } from './components/ui/common/ErrorBoundary';

export function App() {
  return (
    <ErrorBoundary
      scope="AppRoot"
      fallbackTitle="Aetheria Arena Digital Twin Recovery"
      fallbackMessage="An unexpected application error occurred. Click below to restore the digital twin."
    >
      <main className="relative h-screen w-screen overflow-hidden bg-[#030712]">
        <StadiumCanvas />
        <HudOverlay />
      </main>
    </ErrorBoundary>
  );
}

export default App;
