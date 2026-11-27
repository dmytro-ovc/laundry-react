import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom';
import './index.css'

import Root from "./Root.jsx";
import {LaundryProvider} from "./context/LaundryContext.jsx";

createRoot(document.getElementById('root')).render(
  <StrictMode>
      <BrowserRouter>
          <LaundryProvider>
              <Root />
          </LaundryProvider>
      </BrowserRouter>
  </StrictMode>,
)
