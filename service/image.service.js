const path = require("path");

const tokenService = require("./auth/token.service")

class ImageService {
  async getImage(req, res) {
    const checkToken = tokenService.validateAccessToken(req.cookies['metan-token']);
    if (!checkToken) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    return path.join(process.cwd(), "static", req.params.id);
  }
}

module.exports = new ImageService();
