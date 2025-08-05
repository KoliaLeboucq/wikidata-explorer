// src/setupProxy.js
const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function (app) {
  console.log('\n' + '='.repeat(60));
  console.log('[PROXY] setupProxy.js CHARGÉ avec succès');
  console.log('='.repeat(60) + '\n');


   
  app.use(
    '/api',
    createProxyMiddleware({
      target: 'http://192.168.1.220:11434',
      changeOrigin: true,
      pathRewrite: {
        '^/api': '/api'
      },

      onProxyReq: (proxyReq, req, res) => {
        console.log(`[PROXY] ${req.method} ${req.originalUrl} -> ${proxyReq.path}`);
      },
      onProxyRes: (proxyRes, req, res) => {
        console.log(`[PROXY] ✅ Response: ${proxyRes.statusCode} for ${req.originalUrl}`);
      },
      onError: (err, req, res) => {
        console.error(`[PROXY] ❌ ERROR: ${err.message} for ${req.originalUrl}`);
        if (!res.headersSent) {
          res.status(500).json({ error: 'Proxy connection failed', details: err.message });
        }
      },
    })
  );

  // Proxy supplémentaire pour /generate direct
  app.use(
    '/generate',
    createProxyMiddleware({
      target: 'http://192.168.1.220:11434',
      changeOrigin: true,
      pathRewrite: {
        '^/generate': '/api/generate'
      },
      onProxyReq: (proxyReq, req, res) => {
        console.log(`[PROXY] ${req.method} ${req.originalUrl} -> ${proxyReq.path}`);
      },
      onProxyRes: (proxyRes, req, res) => {
        console.log(`[PROXY] ✅ Response: ${proxyRes.statusCode} for ${req.originalUrl}`);
      },
    })
  );
};
