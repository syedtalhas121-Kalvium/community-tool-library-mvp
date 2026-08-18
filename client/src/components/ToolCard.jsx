import React, { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || '';

const ToolCard = ({ tool, onUpdate }) => {
  const [borrowError, setBorrowError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleBorrow = async () => {
    setBorrowError(false);
    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/tools/${tool.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isAvailable: !tool.isAvailable }),
      });

      if (!response.ok) {
        throw new Error(`Unable to update tool (${response.status})`);
      }

      const updatedTool = await response.json();
      onUpdate(updatedTool);
    } catch (error) {
      console.error('Error updating tool:', error);
      setBorrowError(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`tool-card ${!tool.isAvailable ? 'borrowed' : ''}`}>
      <div className="tool-header">
        <span className="tool-icon">🔧</span>
        <div>
          <h3>{tool.name}</h3>
          <span className={`status-badge ${tool.isAvailable ? 'available' : 'unavailable'}`}>
            {tool.isAvailable ? '✅ Available' : '🔴 Borrowed'}
          </span>
        </div>
      </div>

      <p>{tool.description}</p>

      <div className="tool-actions">
        <button
          type="button"
          onClick={handleBorrow}
          disabled={isLoading}
          className={tool.isAvailable ? 'borrow-btn' : 'return-btn'}
        >
          {isLoading ? 'Updating...' : tool.isAvailable ? 'Borrow' : 'Return'}
        </button>
      </div>

      {borrowError && (
        <div className="borrow-error" role="alert">
          ⚠️ Action failed. Please try again.
        </div>
      )}
    </div>
  );
};

export default ToolCard;

