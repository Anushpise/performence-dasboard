"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const PORT = process.env.PORT || 5001;
app_1.default.listen(PORT, () => {
    console.log(`🚀 NexOpps AgencyOS API Server running on port ${PORT}`);
    console.log(`📡 Health endpoint: http://localhost:${PORT}/health`);
    console.log(`🔗 Webhook simulator: http://localhost:${PORT}/api/webhooks/simulate-lead`);
});
