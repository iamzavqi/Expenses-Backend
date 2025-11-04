const categoryExpensesModel = require("../../model/category/categoryExpenses.model");
const departmentExpensesModel = require("../../model/category/departmentExpenses.model");
const payModel = require("../../model/pay.model");

class CategoryExpensesService {
  async getAll(req, res) {
    const allCategories = await categoryExpensesModel.find({
      department: req.params.id,
    });
    const year = parseInt(req.query.year);
    const month = parseInt(req.query.month);
    const monthStart = new Date(year, month, 1);
    const monthFinish = new Date(year, month + 1, 1);

    const category = [];
    for (let elem of allCategories) {
      const pay = await payModel.aggregate([
        {
          $match: {
            categoryId: elem._id,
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
        category.push({ ...elem, monthAmount: pay[0].total });
      } else {
        category.push({ ...elem, monthAmount: 0 });
      }
    }

    return category;
  }

  async getAllByDepartment(req, res) {
    const allCategories = await categoryExpensesModel.find({
      department: req.params.id,
    });
    return allCategories;
  }

  async getOne(req, res) {
    const category = await categoryExpensesModel
      .findById(req.params.id)
      .populate({ path: "history", options: { sort: { createdAt: -1 } } });
    return category;
  }

  async create(req, res) {
    const isDepartment = await departmentExpensesModel.findById(req.params.id);
    const categoryName = req.body.name.toLowerCase();

    if (!isDepartment) {
      throw new Error("Bo'lim topilmadi");
    }

    const existingCategory = await categoryExpensesModel.findOne({
      name: categoryName,
      department: req.params.id,
    });

    if (existingCategory) {
      throw new Error("Bu kategoriya mavjud");
    }

    const newCategory = await categoryExpensesModel.create({
      name: categoryName,
      department: req.params.id,
      user: req.user.id,
    });
    return newCategory;
  }

  async update(req, res) {
    if (!req.body.name) {
      throw new Error("Matn kiriting");
    }
    const upCategory = await categoryExpensesModel.findByIdAndUpdate(
      req.params.id,
      {
        name: req.body.name,
      },
      { new: true }
    );

    return upCategory;
  }
}

module.exports = new CategoryExpensesService();
