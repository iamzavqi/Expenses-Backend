const dividentModel = require("../model/divident.model");

class DividentService {
  async getAll(req, res) {
    const dividents = await dividentModel.find().sort({ createdAt: -1 });

    return dividents;
  }

  async create(req, res) {
    if (typeof req.body.amount !== "number") {
      throw new Error("Iltimos, raqam (son) kiriting");
    }
    if (req.body.amount <= 1000) {
      throw new Error("Iltimos, 1 000 so'mdan katta qiymat kiriting");
    }

    const newDivident = await dividentModel.create({
      amount: req.body.amount,
      text: req.body.text,
      date: req.body.date,
      user: req.user.id,
    });

    return newDivident;
  }

  async update(req, res) {
    if (typeof req.body.amount !== "number") {
      throw new Error("Iltimos, raqam (son) kiriting");
    }
    if (req.body.amount <= 1000) {
      throw new Error("Iltimos, 1000 so'mdan katta qiymat kiriting");
    }
  }

  async deleteItem(req, res) {
    const deleted = await dividentModel.findByIdAndDelete(req.params.id);

    return deleted;
  }
}

module.exports = new DividentService();
