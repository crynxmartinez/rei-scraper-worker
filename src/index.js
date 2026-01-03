const express = require('express');
const cors = require('cors');
const puppeteer = require('puppeteer');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'REI Scraper Worker' });
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Scrape Texas court records
app.post('/scrape/texas-courts', async (req, res) => {
  const { county, type, fromDate, toDate } = req.body;
  
  if (!county || !type) {
    return res.status(400).json({ error: 'Missing county or type' });
  }

  let browser;
  try {
    console.log(`[Scraper] Starting ${type} scrape for ${county} County, TX`);
    
    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
    });

    const page = await browser.newPage();
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

    let results = [];

    switch (county.toLowerCase()) {
      case 'dallas':
        results = await scrapeDallasCounty(page, type, fromDate, toDate);
        break;
      case 'harris':
        results = await scrapeHarrisCounty(page, type, fromDate, toDate);
        break;
      case 'tarrant':
        results = await scrapeTarrantCounty(page, type, fromDate, toDate);
        break;
      case 'travis':
        results = await scrapeTravisCounty(page, type, fromDate, toDate);
        break;
      case 'bexar':
        results = await scrapeBexarCounty(page, type, fromDate, toDate);
        break;
      default:
        return res.status(400).json({ error: `County ${county} not supported` });
    }

    await browser.close();

    res.json({
      success: true,
      county,
      state: 'TX',
      type,
      count: results.length,
      results,
      scrapedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('[Scraper] Error:', error.message);
    if (browser) await browser.close();
    res.status(500).json({ error: error.message });
  }
});

// Scrape skip trace data
app.post('/scrape/skip-trace', async (req, res) => {
  const { searchType, source, firstName, lastName, city, state, street, zip, phone } = req.body;

  if (!searchType || !source) {
    return res.status(400).json({ error: 'Missing searchType or source' });
  }

  let browser;
  try {
    console.log(`[SkipTrace] Starting ${searchType} search on ${source}`);

    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
    });

    const page = await browser.newPage();
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

    let results = [];

    switch (source.toLowerCase()) {
      case 'fps':
      case 'fastpeoplesearch':
        results = await scrapeFastPeopleSearch(page, searchType, { firstName, lastName, city, state, street, zip, phone });
        break;
      case 'tps':
      case 'truepeoplesearch':
        results = await scrapeTruePeopleSearch(page, searchType, { firstName, lastName, city, state, street, zip, phone });
        break;
      default:
        return res.status(400).json({ error: `Source ${source} not supported` });
    }

    await browser.close();

    res.json({
      success: true,
      searchType,
      source,
      count: results.length,
      results,
      scrapedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('[SkipTrace] Error:', error.message);
    if (browser) await browser.close();
    res.status(500).json({ error: error.message });
  }
});

// Dallas County scraper
async function scrapeDallasCounty(page, type, fromDate, toDate) {
  const results = [];
  
  try {
    // Dallas County JP Court search
    if (type === 'evictions') {
      await page.goto('https://www.dallascounty.org/jpcourts/search.php', { waitUntil: 'networkidle2', timeout: 30000 });
      
      // Wait for page to load and look for case data
      await page.waitForSelector('body', { timeout: 10000 });
      
      // Extract any visible case information
      const pageContent = await page.content();
      console.log('[Dallas] Page loaded, extracting data...');
      
      // Parse the page for eviction records
      // This is a placeholder - actual selectors depend on the site structure
    }
  } catch (error) {
    console.error('[Dallas] Scrape error:', error.message);
  }
  
  return results;
}

// Harris County scraper
async function scrapeHarrisCounty(page, type, fromDate, toDate) {
  const results = [];
  
  try {
    if (type === 'evictions') {
      await page.goto('https://jpwebsite.harriscountytx.gov/PublicExtracts/search.jsp', { waitUntil: 'networkidle2', timeout: 30000 });
      
      await page.waitForSelector('body', { timeout: 10000 });
      console.log('[Harris] Page loaded, extracting data...');
    }
  } catch (error) {
    console.error('[Harris] Scrape error:', error.message);
  }
  
  return results;
}

// Tarrant County scraper
async function scrapeTarrantCounty(page, type, fromDate, toDate) {
  const results = [];
  
  try {
    console.log('[Tarrant] Starting scrape...');
    // Tarrant County implementation
  } catch (error) {
    console.error('[Tarrant] Scrape error:', error.message);
  }
  
  return results;
}

// Travis County scraper
async function scrapeTravisCounty(page, type, fromDate, toDate) {
  const results = [];
  
  try {
    if (type === 'evictions') {
      await page.goto('https://odysseypa.traviscountytx.gov/JPPublicAccess/default.aspx', { waitUntil: 'networkidle2', timeout: 30000 });
      
      await page.waitForSelector('body', { timeout: 10000 });
      console.log('[Travis] Page loaded, extracting data...');
    }
  } catch (error) {
    console.error('[Travis] Scrape error:', error.message);
  }
  
  return results;
}

// Bexar County scraper
async function scrapeBexarCounty(page, type, fromDate, toDate) {
  const results = [];
  
  try {
    console.log('[Bexar] Starting scrape...');
    // Bexar County implementation
  } catch (error) {
    console.error('[Bexar] Scrape error:', error.message);
  }
  
  return results;
}

// FastPeopleSearch scraper
async function scrapeFastPeopleSearch(page, searchType, params) {
  const results = [];
  
  try {
    let url = '';
    
    if (searchType === 'name' && params.firstName && params.lastName) {
      const name = `${params.firstName}-${params.lastName}`.toLowerCase();
      const location = params.city && params.state ? `/${params.city.toLowerCase()}-${params.state.toLowerCase()}` : '';
      url = `https://www.fastpeoplesearch.com/name/${name}${location}`;
    } else if (searchType === 'address' && params.street) {
      const address = params.street.toLowerCase().replace(/\s+/g, '-');
      url = `https://www.fastpeoplesearch.com/address/${address}`;
    } else if (searchType === 'phone' && params.phone) {
      const phone = params.phone.replace(/\D/g, '');
      url = `https://www.fastpeoplesearch.com/${phone}`;
    }

    if (!url) {
      return results;
    }

    console.log(`[FPS] Navigating to: ${url}`);
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
    
    // Wait for results to load
    await page.waitForSelector('body', { timeout: 10000 });
    
    // Extract person cards
    const cards = await page.$$('.card');
    
    for (const card of cards.slice(0, 10)) {
      try {
        const name = await card.$eval('.card-title', el => el.textContent?.trim()) || '';
        const age = await card.$eval('.card-title + span', el => {
          const match = el.textContent?.match(/(\d+)/);
          return match ? parseInt(match[1]) : null;
        }).catch(() => null);
        
        const addressEls = await card.$$('.detail-box-address');
        const addresses = [];
        for (const addrEl of addressEls) {
          const text = await addrEl.evaluate(el => el.textContent?.trim()) || '';
          const parts = text.split(',').map(p => p.trim());
          if (parts.length >= 2) {
            addresses.push({
              street: parts[0],
              city: parts[1],
              state: parts[2]?.split(' ')[0] || '',
              zip: parts[2]?.split(' ')[1] || '',
              current: addresses.length === 0
            });
          }
        }
        
        const phoneEls = await card.$$('.detail-box-phone a');
        const phones = [];
        for (const phoneEl of phoneEls) {
          const number = await phoneEl.evaluate(el => el.textContent?.trim()) || '';
          if (number) phones.push({ number });
        }
        
        if (name) {
          results.push({
            name,
            age,
            addresses,
            phones,
            emails: [],
            relatives: [],
            source: 'FastPeopleSearch',
            sourceUrl: url
          });
        }
      } catch (e) {
        // Skip this card
      }
    }
    
    console.log(`[FPS] Found ${results.length} results`);
    
  } catch (error) {
    console.error('[FPS] Scrape error:', error.message);
  }
  
  return results;
}

// TruePeopleSearch scraper
async function scrapeTruePeopleSearch(page, searchType, params) {
  const results = [];
  
  try {
    let url = '';
    
    if (searchType === 'name' && params.firstName && params.lastName) {
      url = `https://www.truepeoplesearch.com/results?name=${params.firstName}%20${params.lastName}`;
      if (params.city && params.state) {
        url += `&citystatezip=${params.city},%20${params.state}`;
      }
    } else if (searchType === 'phone' && params.phone) {
      const phone = params.phone.replace(/\D/g, '');
      url = `https://www.truepeoplesearch.com/results?phoneno=${phone}`;
    } else if (searchType === 'address' && params.street) {
      url = `https://www.truepeoplesearch.com/results?streetaddress=${encodeURIComponent(params.street)}`;
      if (params.city && params.state) {
        url += `&citystatezip=${params.city},%20${params.state}`;
      }
    }

    if (!url) {
      return results;
    }

    console.log(`[TPS] Navigating to: ${url}`);
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
    
    await page.waitForSelector('body', { timeout: 10000 });
    
    // Extract results - TPS has different structure
    const cards = await page.$$('.card-summary');
    
    for (const card of cards.slice(0, 10)) {
      try {
        const name = await card.$eval('.h4', el => el.textContent?.trim()) || '';
        
        if (name) {
          results.push({
            name,
            age: null,
            addresses: [],
            phones: [],
            emails: [],
            relatives: [],
            source: 'TruePeopleSearch',
            sourceUrl: url
          });
        }
      } catch (e) {
        // Skip
      }
    }
    
    console.log(`[TPS] Found ${results.length} results`);
    
  } catch (error) {
    console.error('[TPS] Scrape error:', error.message);
  }
  
  return results;
}

app.listen(PORT, () => {
  console.log(`REI Scraper Worker running on port ${PORT}`);
});
