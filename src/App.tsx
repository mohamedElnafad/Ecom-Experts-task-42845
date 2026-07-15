import { StoreProvider } from './context/StoreContext';
import { Builder } from './components/Builder';
import { ReviewPanel } from './components/ReviewPanel';
import './App.css';

function App() {
  return (
    <StoreProvider>
      <div className="app-shell">
        <Builder />
        <ReviewPanel />
      </div>
    </StoreProvider>
  );
}

export default App;
