# Crypto ML Prediction Bot

Automated cryptocurrency prediction bot with machine learning capabilities, continuous operation, and accuracy tracking.

## Features

✅ **Automated 24/7 predictions** - Generates predictions every hour
✅ **Accuracy tracking** - Verifies predictions and calculates success rate  
✅ **Multiple cryptocurrencies** - BTC, ETH, XRP, BNB, ADA, SOL
✅ **Multiple ML models** - LSTM, XGBoost, Random Forest, Hybrid
✅ **Persistent storage** - All predictions saved with timestamps
✅ **REST API** - Access predictions and metrics programmatically
✅ **Web interface** - Interactive dashboard to view predictions

## Quick Start (Local)

1. **Install dependencies**
```bash
npm install
```

2. **Start the server**
```bash
npm start
```

3. **In another terminal, start the cron worker**
```bash
node cron.js
```

4. **Visit the app**
Open http://localhost:3000 in your browser

## Deploy to Railway

### Step 1: Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/crypto-ml-bot.git
git push -u origin main
```

### Step 2: Deploy on Railway

1. Go to [railway.app](https://railway.app)
2. Click "New Project"
3. Select "Deploy from GitHub repo"
4. Choose your `crypto-ml-bot` repository
5. Railway will auto-deploy

### Step 3: Configure Environment Variables

In Railway dashboard → Variables tab:
- `PORT` = `3000`
- `SERVER_URL` = `https://your-app-name.railway.app`
- `NODE_ENV` = `production`

### Step 4: Add Cron Worker Service

1. In Railway project, click "+ New"
2. Select "Empty Service"  
3. Link same GitHub repo
4. Settings → Start Command: `node cron.js`

## API Endpoints

- `GET /api/predictions` - Get all predictions
- `POST /api/predictions` - Create new prediction
- `POST /api/verify/:id` - Verify prediction accuracy
- `GET /api/metrics` - Get accuracy metrics
- `GET /health` - Health check

## Project Structure

```
crypto-ml-bot/
├── package.json          # Dependencies and scripts
├── server.js            # Express API server
├── cron.js              # Automated prediction worker
├── railway.json         # Railway configuration
├── Procfile            # Process definitions
├── .env                # Local environment variables
├── .env.example        # Example environment variables
├── public/             # Frontend files
│   └── index.html      # Web dashboard
└── data/               # Auto-generated data storage
    └── predictions.json
```

## How It Works

### Prediction Generation (Every Hour)
1. Cron worker generates predictions for all 6 cryptocurrencies
2. Uses simulated ML models (LSTM, XGBoost, Random Forest, Hybrid)
3. Calculates confidence scores and directional bias
4. Saves predictions with timestamp and verification time

### Verification (Every 15 Minutes)
1. Checks predictions ready for verification
2. Simulates actual price movement
3. Determines if prediction was correct
4. Updates accuracy metrics

## Upgrade to Real Data

To use real cryptocurrency prices, integrate APIs:

### CoinGecko (Free)
```javascript
const axios = require('axios');

async function getCurrentPrice(coinId) {
  const response = await axios.get(
    `https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd`
  );
  return response.data[coinId].usd;
}
```

### CoinMarketCap (API Key Required)
```javascript
const CMC_API_KEY = process.env.CMC_API_KEY;

async function getCurrentPrice(symbol) {
  const response = await axios.get(
    'https://pro-api.coinmarketcap.com/v1/cryptocurrency/quotes/latest',
    {
      headers: { 'X-CMC_PRO_API_KEY': CMC_API_KEY },
      params: { symbol }
    }
  );
  return response.data.data[symbol].quote.USD.price;
}
```

## Costs

**Railway Free Tier:**
- $5 credit/month
- ~500 hours execution
- Good for testing

**Railway Pro ($20/mo):**
- Unlimited hours
- Better performance
- Recommended for 24/7 operation

## Next Steps

1. **Connect real crypto APIs** - Replace simulated prices with live data
2. **Add PostgreSQL database** - Use Railway's PostgreSQL for production
3. **Train real ML models** - Use historical data for actual predictions
4. **Add notifications** - Email/SMS alerts for high-confidence predictions
5. **Build advanced dashboard** - Charts, analytics, model comparison

## License

MIT
