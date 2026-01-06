const db = require("./db");
const User = require("./user");
const Poll = require("./poll");
const Ballot = require("./ballot");

// Define associations
User.hasMany(Poll, { foreignKey: "creatorId", as: "polls" });
Poll.belongsTo(User, { foreignKey: "creatorId", as: "creator" });

Poll.hasMany(Ballot, { foreignKey: "pollId", as: "ballots" });
Ballot.belongsTo(Poll, { foreignKey: "pollId", as: "poll" });

User.hasMany(Ballot, { foreignKey: "voterId", as: "ballots" });
Ballot.belongsTo(User, { foreignKey: "voterId", as: "voter" });

module.exports = {
  db,
  User,
  Poll,
  Ballot,
};
