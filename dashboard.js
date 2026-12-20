let stockChart = null;

// Load stock info and draw the chart
async function fetchStock(symbol, shouldScroll = false) {
  try {
    const res = await fetch('/api/stock?symbol=' + encodeURIComponent(symbol));
    const data = await res.json();

    if (!res.ok) {
      Swal.fire('Error', data.message || 'Could not load stock data.', 'error');
      return null;
    }

    document.getElementById('stockStats').innerHTML = `
      <div class="stat-box">
        <div class="label">Symbol</div>
        <div class="value">${data.symbol}</div>
      </div>
      <div class="stat-box">
        <div class="label">Latest Close (${data.latestDate})</div>
        <div class="value">$${Number(data.latestClose).toFixed(2)}</div>
      </div>
      <div class="stat-box">
        <div class="label">Prev Day High</div>
        <div class="value">$${Number(data.prevHigh).toFixed(2)}</div>
      </div>
      <div class="stat-box">
        <div class="label">Prev Day Low</div>
        <div class="value">$${Number(data.prevLow).toFixed(2)}</div>
      </div>
    `;

    const labels = [];
    const prices = [];
    for (let i = 0; i < data.history.length; i++) {
      labels.push(data.history[i].date);
      prices.push(data.history[i].close);
    }

    const ctx = document.getElementById('stockChart').getContext('2d');
    if (stockChart) {
      stockChart.destroy();
    }

    stockChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          {
            label: data.symbol + ' Closing Price ($)',
            data: prices,
            borderColor: '#38bdf8',
            backgroundColor: 'rgba(56, 189, 248, 0.15)',
            fill: true,
            tension: 0.25,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: { labels: { color: '#f8fafc' } },
        },
        scales: {
          x: { ticks: { color: '#94a3b8' }, grid: { color: '#334155' } },
          y: { ticks: { color: '#94a3b8' }, grid: { color: '#334155' } },
        },
      },
    });

    if (shouldScroll) {
      document.getElementById('stockChart').scrollIntoView({ behavior: 'smooth' });
    }

    return data;
  } catch (err) {
    Swal.fire('Error', 'Network error while fetching stock data.', 'error');
    return null;
  }
}

// Get just the current price for one ticker
async function getCurrentPrice(ticker) {
  try {
    const res = await fetch('/api/stock?symbol=' + encodeURIComponent(ticker));
    if (!res.ok) return null;

    const data = await res.json();
    const price = Number(data.latestClose);
    if (isNaN(price)) return null;

    return price;
  } catch (err) {
    return null;
  }
}

// Load saved watchlist stocks and their current prices
async function loadWatchlist() {
  const res = await fetch('/api/watchlist');
  const items = await res.json();
  const tbody = document.getElementById('watchlistBody');

  if (items.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="color:#94a3b8;">No stocks saved yet.</td></tr>';
    return;
  }

  let html = '';

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const target = Number(item.target_price);
    const currentPrice = await getCurrentPrice(item.ticker);

    let priceText = 'N/A';
    let priceClass = '';

    if (currentPrice !== null) {
      priceText = '$' + currentPrice.toFixed(2);
      if (currentPrice <= target) {
        priceClass = 'price-hit';
      }
    }

    const dateText = new Date(item.created_at).toLocaleDateString();

    html += `
      <tr class="watchlist-row" onclick="clickWatchlistRow('${item.ticker}')">
        <td><strong>${item.ticker}</strong></td>
        <td>$${target.toFixed(2)}</td>
        <td class="${priceClass}">${priceText}</td>
        <td>${dateText}</td>
        <td>
          <button
            type="button"
            class="btn btn-danger"
            onclick="event.stopPropagation(); deleteStock(${item.id})"
          >
            Remove
          </button>
        </td>
      </tr>
    `;
  }

  tbody.innerHTML = html;
}

// Clicking a row fills the search box and opens the chart
function clickWatchlistRow(ticker) {
  document.getElementById('symbolInput').value = ticker;
  fetchStock(ticker, true);
}

// Delete a stock from the watchlist
async function deleteStock(id) {
  const res = await fetch('/api/watchlist/' + id, { method: 'DELETE' });

  if (res.ok) {
    Swal.fire('Removed', 'Stock removed from your watchlist.', 'success');
    loadWatchlist();
  } else {
    Swal.fire('Error', 'Could not delete stock.', 'error');
  }
}

// Search 
document.getElementById('searchForm').addEventListener('submit', function (e) {
  e.preventDefault();
  const symbol = document.getElementById('symbolInput').value.trim().toUpperCase();
  if (symbol) {
    fetchStock(symbol);
  }
});

// Adds to stock list
document.getElementById('watchlistForm').addEventListener('submit', async function (e) {
  e.preventDefault();

  const ticker = document.getElementById('watchTicker').value.trim().toUpperCase();
  const target_price = parseFloat(document.getElementById('watchTarget').value);

  // Check if the api knows this ticker
  const checkRes = await fetch('/api/stock?symbol=' + encodeURIComponent(ticker));
  const checkData = await checkRes.json();

  if (!checkRes.ok || checkData.latestClose === undefined) {
    Swal.fire('Invalid Stock', 'That ticker was not found.', 'error');
    return;
  }

  const res = await fetch('/api/watchlist', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ticker: ticker, target_price: target_price }),
  });

  if (res.ok) {
    Swal.fire('Saved!', ticker + ' added with target $' + target_price.toFixed(2) + '.', 'success');
    document.getElementById('watchlistForm').reset();
    loadWatchlist();
  } else {
    Swal.fire('Error', 'Could not save stock to watchlist.', 'error');
  }
});


loadWatchlist();
fetchStock('AAPL');