import { createRoot } from 'react-dom/client';
import { App } from './App.jsx';
import { buildServices } from './services.js';
import './styles/tokens.css';
import './styles/app.css';
import './styles/themes.css';

// Entry point: the services are built from the configuration of the environment (window.__CONFIG__ or the VITE_ settings).
createRoot(document.getElementById('root')).render(<App services={buildServices(window, import.meta.env)} />);
