const categoryInvestModel = require("../../model/category/categoryInvest.model");
const payModel = require("../../model/pay.model")


class CategoryInvestService {
  async getAll(req, res) {
    const allCategories = await categoryInvestModel.find();
    const year = parseInt(req.query.year);
    const month = parseInt(req.query.month);
    const monthStart = new Date(year, month, 1);
    const monthFinish = new Date(year, month + 1, 1);

    const categoryWithMonth = []

    for (let elem of allCategories) {
      const pay = await payModel.aggregate([
        {
          $match: {
            investId: elem._id,
            createdAt: {
              $gte: monthStart,
              $lt: monthFinish,
            },
          },
        },
        {
          $group: {
            _id: "$method",
            total: { $sum: "$amount" },
          },
        },
      ]);
      elem = elem.toJSON();
      if (Array.isArray(pay) && pay.length > 0) {
        categoryWithMonth.push({...elem, monthAmount: pay[0].total})
      } else {
        categoryWithMonth.push({...elem, monthAmount: 0})
      }
    }

    return categoryWithMonth;
  }
  async getOne(req, res) {
    const category = await categoryInvestModel
        .findById(req.params.id)
        .populate({ path: "history", options: { sort: { createdAt: -1 } } });
    return category;
  }

  async create(req, res) {
    const categoryName = req.body.name.toLowerCase();

    const existingCategory = await categoryInvestModel.findOne({
      name: categoryName,
    });

    if (existingCategory) {
      throw new Error("Bu kategoriya mavjud");
    }

    const newCategory = await categoryInvestModel.create({
      name: categoryName,
      user: req.user.id,
    });
    return newCategory;
  }

  async update(req, res) {
    const categoryInvest = await categoryInvestModel.findByIdAndUpdate(
        req.params.id,
        { name: req.body.name },
        { new: true }
    );
    return categoryInvest;
  }
}

module.exports = new CategoryInvestService();
