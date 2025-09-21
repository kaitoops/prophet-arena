import React from 'react';

const TestComponent: React.FC = () => {
  return (
    <div style={{ 
      position: 'fixed', 
      top: 0, 
      left: 0, 
      background: 'red', 
      padding: '20px', 
      zIndex: 9999,
      color: 'white',
      fontSize: '24px',
      fontWeight: 'bold'
    }}>
      <h1>TEST: If you can see this, React is working!</h1>
    </div>
  );
};

export default TestComponent;