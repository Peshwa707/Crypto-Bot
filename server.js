require('dotenv').config();
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Data storage
const dataDir = path.join(__dirname, 'data');
const predictionsFile = path.join(dataDir, 'predictions.json');

// Ensure data directory exists
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Initialize predictions file
if (!fs.existsSync(predictionsFile)) {
  fs.writeFileSync(predictionsFile, JSON.stringify({
    predictions: [],
    metrics: {
      totalPredictions: 0,
      correctPredictions: 0,
      accuracy: 0,
      winRate: 0
    }
  }, null, 2));
}

// API Routes
app.get('/api/predictions', (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(predictionsFile, 'utf8'));
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to read predictions' });
  }
});

app.post('/api/predictions', (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(predictionsFile, 'utf8'));
    const newPrediction = {
      ...req.body,
      timestamp: new Date().toISOString(),
      verified: false
    };

    data.predictions.unshift(newPrediction);

    // Keep only last 1000 predictions
    if (data.predictions.length > 1000) {
      data.predictions = data.predictions.slice(0, 1000);
    }

    data.metrics.totalPredictions++;

    fs.writeFileSync(predictionsFile, JSON.stringify(data, null, 2));
    res.json({ success: true, prediction: newPrediction });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save prediction' });
  }
});

app.post('/api/verify/:id', (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(predictionsFile, 'utf8'));
    const { id } = req.params;
    const { actualPrice, wasCorrect } = req.body;

    const prediction = data.predictions.find(p => p.id === id);
    if (prediction) {
      prediction.verified = true;
      prediction.actualPrice = actualPrice;
      prediction.wasCorrect = wasCorrect;

      if (wasCorrect) {
        data.metrics.correctPredictions++;
      }

      data.metrics.accuracy = (data.metrics.correctPredictions / data.metrics.totalPredictions * 100).toFixed(2);
      data.metrics.winRate = data.metrics.accuracy;

      fs.writeFileSync(predictionsFile, JSON.stringify(data, null, 2));
      res.json({ success: true, metrics: data.metrics });
    } else {
      res.status(404).json({ error: 'Prediction not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to verify prediction' });
  }
});

app.get('/api/metrics', (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(predictionsFile, 'utf8'));
    res.json(data.metrics);
  } catch (error) {
    res.status(500).json({ error: 'Failed to read metrics' });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`🚀 Crypto ML Bot server running on port ${PORT}`);
  console.log(`📊 Data directory: ${dataDir}`);
});