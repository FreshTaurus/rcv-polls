require("dotenv").config();
const { Sequelize } = require("sequelize");
const path = require("path");

// Use SQLite for local development
const dbPath = process.env.DATABASE_URL || path.join(__dirname, "..", "database.sqlite");

const db = new Sequelize({
  dialect: "sqlite",
  storage: dbPath,
  logging: false, // comment this line to enable SQL logging
});

module.exports = db;
