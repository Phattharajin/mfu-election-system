const sttingsRoutes = require("../Project/settings/sttings.routes");
const campusRoutes = require("../Project/campus/campus.routes");
const accountsRoutes = require("../Project/accounts/accounts.routes");
const candidteRoutes = require("../Project/candidate/candidate.routes");
const voteRoutes = require("../Project/vote/vote.routes");
const settimeRoutes = require("../Project/settime/settime.routes");


module.exports = function (app) {

  var path = "/api/v1";

  app.use(path + '', sttingsRoutes);
  app.use(path + '', campusRoutes);
  app.use(path + '', accountsRoutes);
  app.use(path + '', candidteRoutes);
  app.use(path + '', voteRoutes);
  app.use(path + '', settimeRoutes);
};




