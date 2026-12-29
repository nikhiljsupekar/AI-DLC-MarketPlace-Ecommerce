import { createRoot } from 'react-dom/client';
import { App } from './App.jsx';
import { buildServices } from './services.js';
import { takeTokenFromFragment } from './shared/session.js';
import './styles/tokens.css';
import './styles/app.css';
import './styles/themes.css';

// Entry point: the sign-in of the storefront hands the token over in the address fragment; the services come from the configuration of the environment.
const services = buildServices(window, import.meta.env);
takeTokenFromFragment(window.location, window.history, services.session);
createRoot(document.getElementById('root')).render(<App services={services} />);
