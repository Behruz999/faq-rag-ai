const axios = require("axios");

const OLLAMA_BASE_URL =
  process.env?.OLLAMA_BASE_URL || "http://localhost:11434/api";

const ollama = axios.create({
  baseURL: OLLAMA_BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 120_000, // models can be slow
});

module.exports = ollama;
