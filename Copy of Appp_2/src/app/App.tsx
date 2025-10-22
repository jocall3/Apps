import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Prompt from '../features/prompt/Prompt';

function App() {
  return (
    <Router>
      <div className="bg-gray-900 text-white min-h-screen">
        <main>
          <Routes>
            <Route path="/" element={<Prompt />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
