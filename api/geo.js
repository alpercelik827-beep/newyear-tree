// Vercel adds the visitor's country and time zone (from their IP) to every request.
module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({
    country: req.headers['x-vercel-ip-country'] || null,
    tz: req.headers['x-vercel-ip-timezone'] || null
  }));
};
