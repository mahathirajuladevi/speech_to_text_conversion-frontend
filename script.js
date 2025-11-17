const recordBtn = document.getElementById('recordBtn');
const stopBtn = document.getElementById('stopBtn');
const outputText = document.getElementById('outputText');

let mediaRecorder;
let audioChunks = [];

recordBtn.addEventListener('click', async () => {
  recordBtn.disabled = true;
  stopBtn.disabled = false;
  outputText.textContent = "🎙️ Recording... Speak now!";

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder = new MediaRecorder(stream);

    mediaRecorder.start();
    audioChunks = [];

    mediaRecorder.addEventListener('dataavailable', event => {
      audioChunks.push(event.data);
    });

    mediaRecorder.addEventListener('stop', () => {
      const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.wav');

      fetch('http://127.0.0.1:5000/transcribe', {
        method: 'POST',
        body: formData
      })
      .then(response => response.json())
      .then(data => {
        outputText.textContent = data.text || "⚠️ Could not transcribe audio.";
      })
      .catch(() => {
        outputText.textContent = "❌ Error processing audio.";
      });
    });
  } catch (err) {
    outputText.textContent = "❌ Microphone access denied.";
  }
});

stopBtn.addEventListener('click', () => {
  if (mediaRecorder && mediaRecorder.state !== "inactive") {
    mediaRecorder.stop();
    recordBtn.disabled = false;
    stopBtn.disabled = true;
    outputText.textContent = "⏹️ Processing audio...";
  }
});