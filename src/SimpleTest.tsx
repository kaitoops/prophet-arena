import React from 'react';

const SimpleTest: React.FC = () => {
  return (
    <div style={{ 
      width: '100vw', 
      height: '100vh', 
      background: 'purple', 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center',
      color: 'white',
      fontSize: '32px',
      fontWeight: 'bold'
    }}>
      <h1>SIMPLE TEST: React is working!</h1>
    </div>
  );
};

export default SimpleTest;