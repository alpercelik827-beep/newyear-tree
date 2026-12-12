// Vercel adds the visitor's country and time zone (from their IP) to every request.
export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    country: req.headers['x-vercel-ip-country'] || null,
    tz: req.headers['x-vercel-ip-timezone'] || null
  });
}
