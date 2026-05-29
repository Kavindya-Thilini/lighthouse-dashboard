const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const chromeLauncher = require('chrome-launcher');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'frontend')));

const dataPath = path.join(__dirname, 'data', 'audits.json');

// Ensure data file exists
if (!fs.existsSync(dataPath)) {
    fs.writeFileSync(dataPath, '[]');
}

// Run Lighthouse audit
app.post('/audit', async (req, res) => {
    const { url } = req.body;
    
    if (!url) {
        return res.status(400).json({ error: 'URL is required' });
    }

    try {
        console.log(`Running audit for: ${url}`);
        
        // Dynamic import for newer Lighthouse versions
        const lighthouse = (await import('lighthouse')).default;
        
        // Launch Chrome
        const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless'] });
        
        // Run Lighthouse
        const result = await lighthouse(url, {
            port: chrome.port,
            onlyCategories: ['performance', 'accessibility', 'seo', 'best-practices']
        });
        
        await chrome.kill();

        // Extract scores
        const scores = {
            url: url,
            date: new Date().toISOString(),
            performance: Math.round(result.lhr.categories.performance.score * 100),
            accessibility: Math.round(result.lhr.categories.accessibility.score * 100),
            seo: Math.round(result.lhr.categories.seo.score * 100),
            bestPractices: Math.round(result.lhr.categories['best-practices'].score * 100)
        };

        // Save to history
        const audits = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
        audits.push(scores);
        fs.writeFileSync(dataPath, JSON.stringify(audits, null, 2));

        console.log('Audit complete:', scores);
        res.json(scores);
        
    } catch (error) {
        console.error('Audit failed:', error.message);
        res.status(500).json({ error: error.message });
    }
});

// Get audit history
app.get('/history', (req, res) => {
    const audits = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    res.json(audits);
});

app.listen(5000, () => {
    console.log('Lighthouse Dashboard running at http://localhost:5000');
});