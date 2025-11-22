const dividentService = require("../service/divident.service");

class DividentController {
    async getAll(req, res, next) {
        try {
            const dividents = await dividentService.getAll(req, res);
            res.status(200).json(dividents);
        } catch (error) {
            next(error);
        }
    }

    async create(req, res, next) {
        try {
            const newDivident = await dividentService.create(req, res);
            res.status(200).json(newDivident);
        } catch (error) {
            next(error);
        }
    }

    async update(req, res, next) {
        try {
            const updated = await dividentService.update(req, res);
            res.status(200).json(updated);
        } catch (error) {
            next(error);
        }
    }

    async deleteItem(req, res, next) {
        try {
            const deletedItem = await dividentService.deleteItem(req, res);
            res.status(200).json(deletedItem);
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new DividentController();