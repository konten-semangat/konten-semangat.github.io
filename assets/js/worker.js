self.onmessage = function(e) {
    const prompt = e.data;
    const apiKey = 'AIzaSyB0ZdbSRI9TiHr6vJeYpdSvee6C11rTrTI';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

    fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            "contents": [
                {
                    "parts": [
                        {
                            "text": prompt
                        }
                    ]
                }
            ]
        })
    })
    .then(response => response.json())
    .then(data => {
        console.log('Gemini API response data:', data);
        self.postMessage(data.candidates[0].content.parts[0].text);
    })
    .catch(error => {
        console.error('Error:', error);
        self.postMessage('Error generating content.');
    });
};
