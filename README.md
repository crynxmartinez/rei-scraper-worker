# REI Scraper Worker

Puppeteer-based scraping service for REI Data Tools.

## Features
- Texas court records scraping (evictions, foreclosures, probate)
- Skip trace scraping (FastPeopleSearch, TruePeopleSearch)

## Endpoints

### Health Check
```
GET /health
```

### Texas Court Records
```
POST /scrape/texas-courts
{
  "county": "Dallas",
  "type": "evictions",
  "fromDate": "2024-01-01",
  "toDate": "2024-12-31"
}
```

### Skip Trace
```
POST /scrape/skip-trace
{
  "searchType": "name",
  "source": "fps",
  "firstName": "John",
  "lastName": "Smith",
  "city": "Dallas",
  "state": "TX"
}
```

## Deploy to Render

1. Create new Web Service
2. Connect this repo
3. Build Command: `npm install`
4. Start Command: `npm start`
5. Environment: Node
