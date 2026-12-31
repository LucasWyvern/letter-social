import { registerRootComponent } from 'expo';
import { BrowserRouter } from 'react-router-dom';

import App from './App';

const basename =
  typeof window !== 'undefined' &&
  window.location.pathname.startsWith('/letter-social')
    ? '/letter-social'
    : undefined;

function Root() {
  return (
    <BrowserRouter basename={basename}>
      <App />
    </BrowserRouter>
  );
}

registerRootComponent(Root);
