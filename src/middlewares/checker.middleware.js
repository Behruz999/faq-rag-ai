function isValidObjectId(id) {
  // Check if the id is a string and has a length of 24
  if (typeof id !== "string" || id.length !== 24) {
    return false;
  }

  // Check if the id is a valid hexadecimal string
  const hexRegex = /^[0-9a-fA-F]{24}$/;
  return hexRegex.test(id);
}

function checkIdValidity(req, res, next) {
  const validObjectId = isValidObjectId(req.params?.id);

  if (!validObjectId) {
    return res.status(400).json({ message: "Invalid ID" });
  }

  next();
}

module.exports = {
  isValidObjectId,
  checkIdValidity,
};
