import React from 'react';
import ReactDOM from 'react-dom/client';
import { Toaster } from 'react-hot-toast';
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          background: '#1a2035',
          color: '#e8edf8',
          border: '1px solid #2a3555',
          borderRadius: '10px',
          fontFamily: 'Inter, sans-serif',
          fontSize: '0.875rem',
        },
        success: { iconTheme: { primary: '#22c55e', secondary: '#1a2035' } },
        error: { iconTheme: { primary: '#ef4444', secondary: '#1a2035' } },
      }}
    />
  </React.StrictMode>
);
