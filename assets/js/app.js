const { createApp } = PetiteVue;

createApp({
    tabs: ['Ide Konten', 'Hook', 'Threads/Caption', 'CTA Jualan', 'Mood Booster'],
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
    worker: new Worker('assets/js/worker.js'),
    
    mounted() {
        this.worker.onmessage = (e) => {
            this.output = e.data;
        };
    },

    generate(type) {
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
        this.worker.postMessage(prompt);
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
