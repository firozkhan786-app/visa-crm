module.exports = (req, res, next) => {

  if (!req.session || !req.session.companyId) {
    return res.status(401).json({
      error: "Not logged in"
    });
  }

  next();

};