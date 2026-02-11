// diacriticefix.ro Frontend Logic
class PDFDiacriticsFixer {
    constructor() {
        this.apiUrl = '/api'; // Routes through Pages Functions
        this.stripe = null;
        this.maxFileSize = 10 * 1024 * 1024; // 10MB
        this.currentPDF = null;
        this.sessionId = null;
        this.init();
    }
    
    init() {
        // Initialize Stripe
        const stripePublicKey = 'pk_test_YOUR_STRIPE_PUBLIC_KEY'; // REPLACE WITH YOUR KEY
        this.stripe = Stripe(stripePublicKey);
        
        // Setup event listeners
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        // File upload
        document.getElementById('select-file-btn').addEventListener('click', () => {
            document.getElementById('pdf-upload').click();
        });
        
        document.getElementById('pdf-upload').addEventListener('change', (e) => {
            this.handleFileSelect(e.target.files[0]);
        });
        
        // Drag and drop
        const uploadZone = document.getElementById('upload-zone');
        uploadZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadZone.classList.add('drag-over');
        });
        
        uploadZone.addEventListener('dragleave', () => {
            uploadZone.classList.remove('drag-over');
        });
        
        uploadZone.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadZone.classList.remove('drag-over');
            
            if (e.dataTransfer.files.length > 0) {
                this.handleFileSelect(e.dataTransfer.files[0]);
            }
        });
        
        // Payment button
        document.getElementById('pay-btn').addEventListener('click', () => {
            this.processPayment();
        });
    }
    
    handleFileSelect(file) {
        // Validate file
        if (!file) return;
        
        if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
            this.showStatus('Te rugăm să încarci un fișier PDF.', 'error');
            return;
        }
        
        if (file.size > this.maxFileSize) {
            this.showStatus(`Fișierul este prea mare. Dimensiunea maximă este de 10MB.`, 'error');
            return;
        }
        
        // Save file and show payment button
        this.currentPDF = file;
        this.showStatus(`Documentul "${file.name}" a fost încărcat cu succes!`, 'success');
        
        // Show payment section
        document.getElementById('payment-section').style.display = 'block';
    }
    
    async processPayment() {
        if (!this.currentPDF) {
            this.showStatus('Încarcă mai întâi un PDF.', 'error');
            return;
        }
        
        this.showStatus('Se inițializează plata...', 'info');
        document.getElementById('pay-btn').disabled = true;
        document.getElementById('pay-btn').innerHTML = '<i class="fas fa-spinner fa-spin"></i> Se procesează...';
        
        try {
            // Step 1: Create checkout session
            const response = await fetch('/process-and-pay', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    fileName: this.currentPDF.name,
                    fileSize: this.currentPDF.size
                })
            });
            
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || 'Failed to create payment session');
            }
            
            // Save session ID for webhook verification
            this.sessionId = data.sessionId;
            
            // Step 2: Redirect to Stripe Checkout
            const result = await this.stripe.redirectToCheckout({
                sessionId: data.sessionId
            });
            
            if (result.error) {
                throw new Error(result.error.message);
            }
            
        } catch (error) {
            console.error('Payment error:', error);
            this.showStatus(`Eroare la plată: ${error.message}. Încearcă din nou.`, 'error');
            document.getElementById('pay-btn').disabled = false;
            document.getElementById('pay-btn').innerHTML = '<i class="fas fa-credit-card"></i> Plătește 1.99€ și corectează PDF-ul';
        }
    }
    
    showStatus(message, type = 'info') {
        const container = document.getElementById('status-container');
        const statusDiv = document.createElement('div');
        statusDiv.className = `status status-${type}`;
        statusDiv.innerHTML = `
            <div class="status-icon">${type === 'success' ? '✓' : type === 'error' ? '✗' : 'ℹ'}</div>
            <div class="status-message">${message}</div>
        `;
        container.appendChild(statusDiv);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            statusDiv.remove();
        }, 5000);
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.pdfFixer = new PDFDiacriticsFixer();
    
    // Handle successful payment redirect
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('success') === 'true') {
        const sessionId = urlParams.get('session_id');
        if (sessionId) {
            // Show success message
            const container = document.getElementById('status-container');
            container.innerHTML = `
                <div class="status status-success">
                    <div class="status-icon">✓</div>
                    <div class="status-message">
                        <h3>Plată efectuată cu succes!</h3>
                        <p>Vei fi redirecționat către pagina de descărcare în câteva secunde...</p>
                    </div>
                </div>
            `;
            
            // Redirect to download page after 3 seconds
            setTimeout(() => {
                window.location.href = `/download.html?session_id=${sessionId}`;
            }, 3000);
        }
    }
    
    // Handle cancelled payment
    if (urlParams.get('cancelled') === 'true') {
        const container = document.getElementById('status-container');
        container.innerHTML = `
            <div class="status status-error">
                <div class="status-icon">✗</div>
                <div class="status-message">
                    <h3>Plată anulată</h3>
                    <p>Nu s-a efectuat nicio plată. Poți încerca din nou oricând.</p>
                </div>
            </div>
        `;
    }
});