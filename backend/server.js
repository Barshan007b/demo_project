const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');

const app = express();
const port = process.env.PORT || 8080;

app.use(cors());
app.use(express.static(path.join(__dirname, 'web-ui')));

// Configure multer for file uploads
const upload = multer({ dest: 'uploads/' });

app.post('/scan', upload.single('image'), (req, res) => {
    // Basic validation
    if (!req.file) {
        return res.status(400).json({ error: 'No image uploaded' });
    }

    // Mock processing delay to simulate API call (2 seconds)
    setTimeout(() => {
        // Mock response
        res.json({
            status: "success",
            score: 0.87,
            message: "87% likely AI-generated. No face swap detected",
            details: {
                ai_generated: true,
                face_swap: false,
                confidence: 87.4
            }
        });
    }, 2000);
});

app.listen(port, () => {
    console.log(`Deepfake scanner backend running at http://localhost:${port}`);
});
