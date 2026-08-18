import React, { useCallback, useEffect, useState } from 'react';
import ToolList from './components/ToolList';
import AddToolForm from './components/AddToolForm';
import './App.css';

const API_URL = import.meta.env.VITE_API_URL || '';

function App() {
  const [tools, setTools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const fetchTools = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError('');
      const response = await fetch(`${API_URL}/api/tools`);

      if (!response.ok) {
        throw new Error(`Unable to load tools (${response.status})`);
      }

      const data = await response.json();
      setTools(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching tools:', error);
      setLoadError('Unable to load tools. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTools();
  }, [fetchTools]);

  const handleToolAdded = () => {
    fetchTools();
  };

  const handleToolUpdate = (updatedTool) => {
    setTools((currentTools) =>
      currentTools.map((tool) => (
        tool.id === updatedTool.id ? updatedTool : tool
      )),
    );
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="logo">
          <span className="icon">🛠️</span>
          <h1>Community Tool Library</h1>
        </div>
        <p className="subtitle">Borrow what you need. Share what you own.</p>
      </header>

      <main className="app-content">
        <section>
          <AddToolForm onToolAdded={handleToolAdded} />
        </section>
        <section>
          {loading ? (
            <div className="loader">Loading tools...</div>
          ) : loadError ? (
            <div className="error-state">
              <p>{loadError}</p>
              <button type="button" onClick={fetchTools}>Try again</button>
            </div>
          ) : (
            <ToolList tools={tools} onUpdateTool={handleToolUpdate} />
          )}
        </section>
      </main>

      <footer className="app-footer">
        <p>© 2026 Community Tool Library</p>
      </footer>
    </div>
  );
}

export default App;

