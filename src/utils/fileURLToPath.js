const path = require("path");

const getDirname = (filename) => {
  return path.dirname(filename);
};

module.exports = { getDirname };
