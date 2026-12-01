import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

import App from './App.jsx';
import { RealtimeProvider } from './realtime.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <RealtimeProvider>
      <App />
    </RealtimeProvider>
  </BrowserRouter>
);
