import { useState } from 'react';
import './App.css';
import Crud from './Crud';

const App = () => {
  const [message, setMessage] = useState('');

  const fetchMessage = async () => {
    try {
      const response = await fetch('/api/hello-world');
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
      <Crud />
    </>
  );
};

export default App;
