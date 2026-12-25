import app from './app';

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`🚀 NexOpps AgencyOS API Server running on port ${PORT}`);
  console.log(`📡 Health endpoint: http://localhost:${PORT}/health`);
  console.log(`🔗 Webhook simulator: http://localhost:${PORT}/api/webhooks/simulate-lead`);
});
