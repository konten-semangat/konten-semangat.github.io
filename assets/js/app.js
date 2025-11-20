const { createApp } = PetiteVue;

createApp({
    tabs: ['Ide Konten', 'Hook', 'Threads/Caption', 'CTA Jualan', 'Mood Booster', 'Kirim WA'],
    activeTab: 'Ide Konten',
    ideKonten: {
        tema: '',
        audiens: '',
        gaya: 'Edukasi',
        jumlah: 10
    },
    hook: {
        niche: '',
        masalah: ''
    },
    threads: {
        produk: '',
        angle: '',
        panjang: 'Sedang'
    },
    cta: {
        produk: ''
    },
    mood: {
        produk: ''
    },
    output: '',

    // Sidobe WhatsApp API
    SIDOBE_API_KEY: 'bZYMoXDsIyjUVgognpKrdYylgwKzAOCHgHFjbdLeOJwosdtjAv',
    SIDOBE_SEND_MESSAGE_URL: 'https://api.sidobe.com/wa/v1/send-message',
    
    whatsapp: {
        phone: '',
        group_id: '',
        message: '',
        response: null // To store API response for feedback
    },

    GEMINI_API_KEY: 'AIzaSyB0ZdbSRI9TiHr6vJeYpdSvee6C11rTrTI',
    GEMINI_API_URL: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent',

    async sendWhatsAppMessage() {
        this.whatsapp.response = null; // Reset response
        let payload = {};
        let url = this.SIDOBE_SEND_MESSAGE_URL;

        if (this.whatsapp.phone && this.whatsapp.group_id) {
            this.whatsapp.response = { is_success: false, message: 'Please provide either a phone number OR a group ID, not both.' };
            return;
        }

        if (this.whatsapp.phone) {
            payload = {
                phone: this.whatsapp.phone,
                message: this.whatsapp.message
            };
        } else if (this.whatsapp.group_id) {
            payload = {
                group_id: this.whatsapp.group_id,
                message: this.whatsapp.message
            };
        } else {
            this.whatsapp.response = { is_success: false, message: 'Please provide either a phone number or a group ID.' };
            return;
        }

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'X-Secret-Key': this.SIDOBE_API_KEY,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();
            this.whatsapp.response = data;
            
            if (data.is_success) {
                // Optionally clear the message field after successful send
                this.whatsapp.message = '';
            }

        } catch (error) {
            this.whatsapp.response = { is_success: false, message: 'Error connecting to Sidobe API: ' + error.message };
        }
    },

    async generate(type) { // Make it async
        this.output = 'Generating...';
        let prompt = '';
        switch (type) {
            case 'ideKonten':
                prompt = `Buatkan ide konten untuk menjual produk digital bernama "${this.ideKonten.tema}".\nTarget audiens: ${this.ideKonten.audiens}.\nGaya konten: ${this.ideKonten.gaya}.\nJumlah ide: ${this.ideKonten.jumlah}.\n\nFormat:\n1. Judul ide\n   - Penjelasan angle\n   - Kenapa konten ini menarik`;
                break;
            case 'hook':
                prompt = `Buatkan 20 hook untuk konten tentang "${this.hook.niche}" dengan gaya ${this.hook.masalah}.\nJenis hook campur: kontra, storytelling, pertanyaan, fakta pedas.`;
                break;
            case 'threads':
                prompt = `Buatkan utas Threads yang rapi dan engaging tentang "${this.threads.angle}".\nAngle: ${this.threads.angle}.\nTarget: menjual produk digital ${this.threads.produk} secara halus.\nAkhiri dengan CTA soft selling.`;
                break;
            case 'cta':
                prompt = `Buatkan 10 CTA halus untuk mengarahkan audiens membeli produk "${this.cta.produk}".\nGaya modern, non-pushy.`;
                break;
            case 'mood':
                prompt = `Beri aku motivasi singkat penuh energi untuk membuat konten tentang "${this.mood.produk}".`;
                break;
        }

        try {
            const response = await fetch(this.GEMINI_API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-goog-api-key': this.GEMINI_API_KEY
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: prompt
                        }]
                    }]
                })
            });

            const data = await response.json();
            if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0]) {
                this.output = data.candidates[0].content.parts[0].text;
            } else {
                this.output = 'Error generating content: ' + (data.error ? data.error.message : 'Unknown error');
            }
        } catch (error) {
            this.output = 'Error connecting to Gemini API: ' + error.message;
        }
    },

    // Lifecycle hook to load data when component mounts
    mounted() {
        localforage.getItem('appState').then((data) => {
            if (data) {
                // To avoid overwriting PetiteVue's internal state directly, use Object.assign
                // However, directly assigning to this.$data is a PetiteVue pattern.
                // We'll manually assign properties to be safer.
                this.activeTab = data.activeTab || this.activeTab;
                this.ideKonten = data.ideKonten || this.ideKonten;
                this.hook = data.hook || this.hook;
                this.threads = data.threads || this.threads;
                this.cta = data.cta || this.cta;
                this.mood = data.mood || this.mood;
                this.whatsapp = data.whatsapp || this.whatsapp;
                this.output = data.output || this.output;
            }
        }).catch((err) => {
            console.error('Error loading state from localforage:', err);
        });
    },

    // Watchers to save data automatically
    watch: {
        output: {
            handler(newValue) {
                this.saveState();
            },
            deep: true
        },
        ideKonten: {
            handler(newValue) {
                this.saveState();
            },
            deep: true
        },
        hook: {
            handler(newValue) {
                this.saveState();
            },
            deep: true
        },
        threads: {
            handler(newValue) {
                this.saveState();
            },
            deep: true
        },
        cta: {
            handler(newValue) {
                this.saveState();
            },
            deep: true
        },
        mood: {
            handler(newValue) {
                this.saveState();
            },
            deep: true
        },
        whatsapp: {
            handler(newValue) {
                this.saveState();
            },
            deep: true
        },
        activeTab: {
            handler(newValue) {
                this.saveState();
            }
        }
    },
    
    // Helper method to save the entire app state
    saveState() {
        // Only save relevant parts of the state
        const stateToSave = {
            activeTab: this.activeTab,
            ideKonten: this.ideKonten,
            hook: this.hook,
            threads: this.threads,
            cta: this.cta,
            mood: this.mood,
            whatsapp: this.whatsapp,
            output: this.output
        };
        localforage.setItem('appState', stateToSave).catch((err) => {
            console.error('Error saving state to localforage:', err);
        });
    },

    copy(text) {
        navigator.clipboard.writeText(text);
    },

    download(text) {
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'generated-content.txt';
        a.click();
        URL.revokeObjectURL(url);
    },
    
    marked(input) {
        return marked.parse(input);
    }

}).mount('#app');
