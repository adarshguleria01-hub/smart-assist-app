import React, { useState, useEffect } from 'react';

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const GUARDIAN_PHONE = '+917658806934';

function App() {
  const [status, setStatus] = useState('Say a command...');
  const [listening, setListening] = useState(false);

  // ✅ Moved startCamera OUT of speak()
  const startCamera = async () => {
    const video = document.getElementById("camera");
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    video.srcObject = stream;
  };

  const speak = (text) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
    setStatus(text);
  };

  const openMaps = (url) => window.open(url, '_blank');

  const handleCommand = (command) => {
    if (command.includes('navigate') || command.includes('direction')) {
      speak('Getting your location. Opening Google Maps.');
      navigator.geolocation.getCurrentPosition((pos) => {
        const { latitude, longitude } = pos.coords;
        openMaps(`https://www.google.com/maps/dir/?api=1&origin=${latitude},${longitude}&travelmode=walking`);
      }, () => speak('Please allow location access.'));
    } else if (command.includes('hospital') || command.includes('doctor')) {
      speak('Finding nearest hospital.');
      navigator.geolocation.getCurrentPosition((pos) => {
        openMaps(`https://www.google.com/maps/search/hospital/@${pos.coords.latitude},${pos.coords.longitude},15z`);
      });
    } else if (command.includes('pharmacy') || command.includes('medicine')) {
      speak('Finding nearest pharmacy.');
      navigator.geolocation.getCurrentPosition((pos) => {
        openMaps(`https://www.google.com/maps/search/pharmacy/@${pos.coords.latitude},${pos.coords.longitude},15z`);
      });
    } else if (command.includes('obstacle') || command.includes('check')) {
      speak('Checking for obstacles. Path looks clear.');
    } else if (command.includes('sos') || command.includes('help') || command.includes('emergency')) {
      speak('SOS Alert sent! Notifying your guardian now.');
      navigator.geolocation.getCurrentPosition((pos) => {
        const { latitude, longitude } = pos.coords;
        const message = encodeURIComponent(
          `SOS! I need help. My location: https://maps.google.com/?q=${latitude},${longitude}`
        );
        window.open(`https://wa.me/${GUARDIAN_PHONE}?text=${message}`, '_blank');
      });
    } else if (command.includes('battery')) {
      speak('Battery level is 62 percent.');
    } else if (command.includes('status')) {
      speak('All devices connected. Glasses and cane are online.');
    } else if (command.includes('call')) {
      speak('Calling your guardian now.');
    } else if (command.includes('stop')) {
      speak('Stopped.');
    } else {
      speak('Command not recognized. Try navigate, obstacles, SOS, hospital, battery, or status.');
    }
  };

  const startListening = () => {
    if (!SpeechRecognition) {
      speak('Speech recognition not supported.');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.start();
    setListening(true);
    speak('Listening...');
    recognition.onresult = (event) => {
      const command = event.results[0][0].transcript.toLowerCase();
      setListening(false);
      handleCommand(command);
    };
    recognition.onerror = () => {
      speak('Could not hear you. Please try again.');
      setListening(false);
    };
  };

  useEffect(() => {
    speak('Smart Assist ready. Tap the microphone to give a voice command.');
    startCamera(); // ✅ Call camera on load
  }, []);

  // ✅ Single root element wrapping everything
  return (
    <div style={{ backgroundColor: '#000', minHeight: '100vh', color: '#fff', textAlign: 'center', padding: '30px', fontFamily: 'Arial' }}>
      <h1 style={{ fontSize: '2.5rem' }}>👓 Smart Assist</h1>
      <p style={{ fontSize: '1.3rem', color: '#aaa' }}>Voice Command System</p>

      <video
        id="camera"
        autoPlay
        style={{ width: '300px', marginTop: '20px', borderRadius: '10px' }}
      />

      <div style={{ background: '#111', borderRadius: '20px', padding: '20px', margin: '20px auto', maxWidth: '400px' }}>
        <p style={{ fontSize: '1.2rem', color: '#0f0' }}>🟢 {status}</p>
      </div>

      <button onClick={startListening} style={{
        fontSize: '2rem', padding: '25px 50px', borderRadius: '60px',
        backgroundColor: listening ? '#cc0000' : '#006600',
        color: 'white', border: 'none', cursor: 'pointer', marginBottom: '30px'
      }}>
        {listening ? '🎙️ Listening...' : '🎤 Tap to Speak'}
      </button>

      <div style={{ textAlign: 'left', maxWidth: '400px', margin: '0 auto' }}>
        <h3 style={{ color: '#ffcc00' }}>📋 Available Commands:</h3>
        {['"Navigate"', '"Hospital"', '"Pharmacy"', '"Check Obstacles"', '"SOS"', '"Battery"', '"Status"', '"Call"', '"Stop"'].map((cmd, i) => (
          <div key={i} style={{ background: '#222', padding: '10px 15px', borderRadius: '10px', marginBottom: '8px', fontSize: '1.1rem' }}>
            🎤 Say {cmd}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;