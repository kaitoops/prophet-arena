import React from 'react';

const MinimalTest: React.FC = () => {
  return (
    <div style={{ 
      width: '100vw', 
      height: '100vh', 
      background: 'orange', 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center',
      color: 'black',
      fontSize: '32px',
      fontWeight: 'bold'
    }}>
      <h1>MINIMAL TEST: If you can see this, React rendering is working!</h1>
    </div>
  );
};

export default MinimalTest;