import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

import { GoogleOAuthProvider } from '@react-oauth/google';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* REPLACE the clientId below with your own Google OAuth Client ID from Google Cloud Console */}
    <GoogleOAuthProvider clientId="419845166512-f2gvql0lv0r3rpm1l4ma0n0rtq05ii3m.apps.googleusercontent.com">
      <App />
    </GoogleOAuthProvider>
  </React.StrictMode>,
)
