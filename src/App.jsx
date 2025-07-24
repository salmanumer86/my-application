import { useState } from 'react';
import './App.css';

const App = () => {
  const [message, setMessage] = useState('');

  const fetchMessage = async () => {
    try {
      const response = await fetch('/api/hello'); 
      const data = await response.json();
      setMessage(data.message);
    } catch (error) {
      console.error('Error fetching message:', error);
      setMessage('Error getting message');
    }
  };

  return (
    <>
      <button onClick={fetchMessage}>Get Message</button>
      <p>{message}</p>
    </>
  );
};

export default App;
