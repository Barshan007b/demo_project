document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    
    const loadingState = document.getElementById('loading-state');
    const resultState = document.getElementById('result-state');
    
    const previewImg = document.getElementById('preview-img');
    const resetBtn = document.getElementById('reset-btn');
    
    // Result elements
    const resultTitle = document.getElementById('result-title');
    const resultDesc = document.getElementById('result-description');
    const confidenceScore = document.getElementById('confidence-score');
    const confidenceRing = document.getElementById('confidence-ring');

    // Drag and Drop functionality
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => dropZone.classList.add('dragover'), false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => dropZone.classList.remove('dragover'), false);
    });

    dropZone.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleFiles(files);
    });

    fileInput.addEventListener('change', function() {
        handleFiles(this.files);
    });

    resetBtn.addEventListener('click', () => {
        resultState.classList.add('hidden');
        dropZone.classList.remove('hidden');
        fileInput.value = '';
    });

    function handleFiles(files) {
        if (files.length > 0) {
            const file = files[0];
            if (!file.type.startsWith('image/')) {
                alert('Please upload an image file.');
                return;
            }
            
            // Show preview
            const reader = new FileReader();
            reader.onload = (e) => {
                previewImg.src = e.target.result;
            };
            reader.readAsDataURL(file);

            uploadAndScan(file);
        }
    }

    async function uploadAndScan(file) {
        // UI Transitions
        dropZone.classList.add('hidden');
        loadingState.classList.remove('hidden');

        const formData = new FormData();
        formData.append('image', file);

        try {
            // Using absolute URL for backend in case UI is opened via file://
            const response = await fetch('http://localhost:3000/scan', {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }

            const data = await response.json();
            
            // Update UI with results
            displayResults(data);

        } catch (error) {
            console.error('Error scanning image:', error);
            alert('Error scanning image. Make sure the backend is running.');
            loadingState.classList.add('hidden');
            dropZone.classList.remove('hidden');
        }
    }

    function displayResults(data) {
        loadingState.classList.add('hidden');
        resultState.classList.remove('hidden');

        // Since it's a mock MVP, we'll hardcode the design output for the requested prompt
        // "87% likely AI-generated. No face swap detected"
        
        const isAI = data.details.ai_generated;
        const conf = data.details.confidence;

        confidenceScore.textContent = `${Math.round(conf)}%`;
        
        // Dynamic ring color
        const color = isAI ? 'var(--danger-color)' : 'var(--success-color)';
        confidenceRing.style.background = `conic-gradient(${color} ${conf}%, transparent 0)`;

        if (isAI) {
            resultTitle.textContent = 'Likely AI-Generated';
            resultTitle.style.color = 'var(--danger-color)';
            resultDesc.textContent = data.message.split('. ')[1] || 'No face swap detected.';
        } else {
            resultTitle.textContent = 'Likely Authentic';
            resultTitle.style.color = 'var(--success-color)';
            resultDesc.textContent = 'Image appears to be organic.';
        }
    }
});
