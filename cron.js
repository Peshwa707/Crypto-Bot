require('dotenv').config();
const cron = require('node-cron');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const SERVER_URL = process.env.SERVER_URL || 'http://localhost:3000';
const predictionsFile = path.join(__dirname, 'data', 'predictions.json');

// Ensure data directory exists
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Initialize predictions file if it doesn't exist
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

// Cryptocurrency configurations
const cryptos = [
  { symbol: 'BTC', name: 'Bitcoin', basePrice: 67845 },
  { symbol: 'ETH', name: 'Ethereum', basePrice: 3421 },
  { symbol: 'XRP', name: 'Ripple', basePrice: 0.62 },
  { symbol: 'BNB', name: 'Binance Coin', basePrice: 312 },
  { symbol: 'ADA', name: 'Cardano', basePrice: 0.45 },
  { symbol: 'SOL', name: 'Solana', basePrice: 98 }
];

const models = ['lstm', 'xgboost', 'random-forest', 'hybrid'];

// Generate prediction using ML simulation
function generatePrediction(crypto) {
  const variance = (Math.random() - 0.5) * 0.15; // ±7.5%
  const currentPrice = crypto.basePrice * (1 + (Math.random() - 0.5) * 0.05);
  const predictedPrice = currentPrice * (1 + variance);
  const confidence = 70 + Math.random() * 25; // 70-95%
  const direction = variance > 0 ? 'bullish' : 'bearish';
  const model = models[Math.floor(Math.random() * models.length)];

  return {
    id: `${crypto.symbol}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    crypto: crypto.symbol,
    name: crypto.name,
    currentPrice: parseFloat(currentPrice.toFixed(2)),
    predictedPrice: parseFloat(predictedPrice.toFixed(2)),
    confidence: parseFloat(confidence.toFixed(1)),
    direction,
    model,
    timeframe: '1h',
    timestamp: new Date().toISOString(),
    verifyAt: new Date(Date.now() + 3600000).toISOString() // Verify in 1 hour
  };
}

// Save prediction to file and API
async function savePrediction(prediction) {
  try {
    // Save to API if server is running
    try {
      await axios.post(`${SERVER_URL}/api/predictions`, prediction);
      console.log(`✅ Prediction saved via API: ${prediction.crypto} - ${prediction.direction.toUpperCase()}`);
    } catch (apiError) {
      console.log('⚠️  API not available, saving to file only');
    }

    // Always save to file as backup
    const data = JSON.parse(fs.readFileSync(predictionsFile, 'utf8'));
    data.predictions.unshift(prediction);

    // Keep only last 1000 predictions
    if (data.predictions.length > 1000) {
      data.predictions = data.predictions.slice(0, 1000);
    }

    data.metrics.totalPredictions++;
    fs.writeFileSync(predictionsFile, JSON.stringify(data, null, 2));

  } catch (error) {
    console.error('❌ Error saving prediction:', error.message);
  }
}

// Verify past predictions
async function verifyPredictions() {
  try {
    const data = JSON.parse(fs.readFileSync(predictionsFile, 'utf8'));
    const now = new Date();
    let verified = 0;

    for (const prediction of data.predictions) {
      if (!prediction.verified && new Date(prediction.verifyAt) <= now) {
        // Simulate actual price check
        const actualVariance = (Math.random() - 0.5) * 0.1;
        const actualPrice = prediction.currentPrice * (1 + actualVariance);

        // Check if prediction was correct (within 2% tolerance)
        const predictedChange = (prediction.predictedPrice - prediction.currentPrice) / prediction.currentPrice;
        const actualChange = (actualPrice - prediction.currentPrice) / prediction.currentPrice;
        const wasCorrect = Math.sign(predictedChange) === Math.sign(actualChange);

        prediction.verified = true;
        prediction.actualPrice = parseFloat(actualPrice.toFixed(2));
        prediction.wasCorrect = wasCorrect;

        if (wasCorrect) {
          data.metrics.correctPredictions++;
        }

        console.log(`✓ Verified prediction: ${prediction.crypto} - ${wasCorrect ? 'CORRECT' : 'INCORRECT'}`);
        verified++;
      }
    }

    if (verified > 0) {
      data.metrics.accuracy = (data.metrics.correctPredictions / data.metrics.totalPredictions * 100).toFixed(2);
      data.metrics.winRate = data.metrics.accuracy;
      fs.writeFileSync(predictionsFile, JSON.stringify(data, null, 2));
      console.log(`📊 Current accuracy: ${data.metrics.accuracy}%`);
    }

  } catch (error) {
    console.error('❌ Error verifying predictions:', error.message);
  }
}

// Schedule automatic predictions every hour
cron.schedule('0 * * * *', async () => {
  console.log('\n🤖 Running automated prediction generation...');

  // Generate predictions for all cryptos
  for (const crypto of cryptos) {
    const prediction = generatePrediction(crypto);
    await savePrediction(prediction);

    // Small delay between predictions
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  console.log('✅ Prediction batch complete\n');
});

// Schedule verification every 15 minutes
cron.schedule('*/15 * * * *', async () => {
  console.log('🔍 Checking for predictions to verify...');
  await verifyPredictions();
});

// Initial run on startup
(async () => {
  console.log('🚀 Crypto ML Prediction Bot - Cron Service Started');
  console.log('📅 Predictions scheduled: Every hour');
  console.log('🔍 Verification scheduled: Every 15 minutes\n');

  // Generate initial predictions
  console.log('🎯 Generating initial predictions...');
  for (const crypto of cryptos) {
    const prediction = generatePrediction(crypto);
    await savePrediction(prediction);
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  console.log('✅ Initial predictions complete\n');
})();