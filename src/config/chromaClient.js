const env = process.env;
const axios = require("axios");

// http://localhost:8000/docs // all endpoints

const TENANT = "default_tenant";
const DATABASE = "rag_faq_db";
const CHROMA_BASE_URL =
  env?.CHROMA_BASE_URL ||
  `http://localhost:8000/api/v2/tenants/${TENANT}/databases/${DATABASE}`;

const chroma = axios.create({
  baseURL: CHROMA_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

console.log("CHROMA URL:", CHROMA_BASE_URL);

module.exports = chroma;
