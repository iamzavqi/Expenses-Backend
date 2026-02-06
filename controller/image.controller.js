const imageService = require("../service/image.service");

class ImageController {
	async getImage(req, res, next) {
		try {
			const image = await imageService.getImage(req, res);
			res.status(200).sendFile(image);
		} catch (error) {
			next(error);
		}
	}
}

module.exports = new ImageController();