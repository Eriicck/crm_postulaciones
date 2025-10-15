import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'  // si usás Tailwind
import App from './crmok.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

// Variable global opcional:
window['crm2.0'] = { mounted: true }
