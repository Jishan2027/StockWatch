const express = require('express');
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
const { isValidStateAbbreviation } = require('usa-state-validator');
const dotenv = require('dotenv');

const app = express();
const port = 3000;
dotenv.config();

app.use(bodyParser.json());
app.use(express.static(__dirname + '/public'));

// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);

app.get('/', (req, res) => {
  res.sendFile('public/home.html', { root: __dirname });
});

// ENDPOINT  (GET): Fetch all saved stocks from your Supabase 'watchlist' table
app.get('/api/watchlist', async (req, res) => {
  const { data, error } = await supabase
    .from('watchlist')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Supabase GET Error:', error);
    return res.status(500).json({ message: 'Failed to retrieve watchlist' });
  }
  res.json(data);
});

// ENDPOINT (POST): Save a new stock ticker & target price into Supabase
app.post('/api/watchlist', async (req, res) => {
  const ticker = req.body.ticker ? req.body.ticker.toUpperCase().trim() : '';
  const targetPrice = parseFloat(req.body.target_price);

  if (!ticker || isNaN(targetPrice)) {
    return res.status(400).json({ message: 'Valid ticker and target price are required' });
  }

  const { data, error } = await supabase
    .from('watchlist')
    .insert([{ ticker: ticker, target_price: targetPrice }])
    .select();

  if (error) {
    console.error('Supabase POST Error:', error);
    return res.status(500).json({ message: 'Failed to save stock to watchlist' });
  }
  res.json(data);
});

// ENDPOINT (DELETE): Remove a stock from your Supabase watchlist
app.delete('/api/watchlist/:id', async (req, res) => {
  const { id } = req.params;
  const { error } = await supabase.from('watchlist').delete().eq('id', id);

  if (error) {
    return res.status(500).json({ message: 'Failed to delete stock' });
  }
  res.json({ message: 'Deleted successfully' });
});

// ENDPOINT (GET): Fetch 14 days of stock history from Alpha Vantage
app.get('/api/stock', async (req, res) => {
  const symbol = req.query.symbol ? req.query.symbol.toUpperCase().trim() : 'AAPL';
  const apiKey = process.env.ALPHAVANTAGE_KEY;
  const url = `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${symbol}&apikey=${apiKey}`;

  try {
    const response = await fetch(url);
    const rawData = await response.json();

    if (rawData['Note'] || rawData['Information']) {
      return res.status(429).json({ message: 'Alpha Vantage rate limit reached. Try again shortly.' });
    }
    if (!rawData['Time Series (Daily)']) {
      return res.status(404).json({ message: `No stock data found for symbol: ${symbol}` });
    }

    const timeSeries = rawData['Time Series (Daily)'];
    const dates = Object.keys(timeSeries).slice(0, 14).reverse();

    const latestDate = dates[dates.length - 1];
    const prevDate = dates[dates.length - 2];

    const latestClose = parseFloat(timeSeries[latestDate]['4. close']);
    const prevHigh = parseFloat(timeSeries[prevDate]['2. high']);
    const prevLow = parseFloat(timeSeries[prevDate]['3. low']);

    const history = dates.map((date) => ({
      date,
      close: parseFloat(timeSeries[date]['4. close']),
    }));

    res.json({
      symbol,
      latestDate,
      latestClose,
      prevHigh,
      prevLow,
      history,
    });
  } catch (err) {
    console.error('Alpha Vantage Fetch Error:', err);
    res.status(500).json({ message: 'Error fetching external stock data' });
  }
});

app.listen(port, () => {
  console.log(`StockWatch running at http://localhost:${port}`);
});