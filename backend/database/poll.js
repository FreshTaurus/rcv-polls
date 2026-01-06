const { DataTypes } = require("sequelize");
const db = require("./db");
const crypto = require("crypto");

const Poll = db.define("poll", {
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [1, 200],
    },
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  options: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: [],
    validate: {
      isArray(value) {
        if (!Array.isArray(value)) {
          throw new Error("Options must be an array");
        }
        if (value.length < 2) {
          throw new Error("Poll must have at least 2 options");
        }
        if (value.length > 20) {
          throw new Error("Poll cannot have more than 20 options");
        }
      },
    },
  },
  creatorId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: "users",
      key: "id",
    },
  },
  isPublished: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  isClosed: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  shareLink: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: true,
  },
});

// Generate unique share link before creating
Poll.beforeCreate(async (poll) => {
  if (!poll.shareLink) {
    let link;
    let exists = true;
    while (exists) {
      link = crypto.randomBytes(8).toString("hex");
      const existing = await Poll.findOne({ where: { shareLink: link } });
      exists = !!existing;
    }
    poll.shareLink = link;
  }
});

module.exports = Poll;

