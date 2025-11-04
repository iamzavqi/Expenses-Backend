const departmentExpensesModel = require("../../model/category/departmentExpenses.model");
const payModel = require("../../model/pay.model")

class DepartmentExpensesService {
  async getAll(req, res) {
    const allDepartments = await departmentExpensesModel.find();
    if (!req.query.year) {
      return allDepartments;
    }

    const year = parseInt(req.query.year);
    const month = parseInt(req.query.month);
    const monthStart = new Date(year, month, 1);
    const monthFinish = new Date(year, month + 1, 1);

    const deparments = []
    for (let elem of allDepartments) {
      const pay = await payModel.aggregate([
        {
          $match: {
            departmentId: elem._id,
            createdAt: {
              $gte: monthStart,
              $lt: monthFinish,
            }
          }
        },
        {
          $group: {
            _id: "$method",
            total: {$sum: "$amount" },
          }
        }
      ])

      elem = elem.toJSON();
      if (Array.isArray(pay) && pay.length > 0) {
        deparments.push({...elem, monthAmount: pay[0].total})
      } else {
        deparments.push({...elem, monthAmount: 0})
      }
    }

    return deparments;
  }

  async create(req, res) {
    const departmentName = req.body.name.toLowerCase();

    const existingDepartment = await departmentExpensesModel.findOne({
      name: departmentName,
    });

    if (existingDepartment) {
      throw new Error("Bu kategoriya mavjud");
    }

    const newDepartment = await departmentExpensesModel.create({
      name: departmentName,
      user: req.user.id,
    });
    return newDepartment;
  }

  async update(req, res) {
    if (!req.body.name) {
      throw new Error("Matn kiriting");
    }
    const upDepartment = await departmentExpensesModel.findByIdAndUpdate(
        req.params.id,
        {
          name: req.body.name,
        },
        {new: true}
    );

    return upDepartment;
  }
}

module.exports = new DepartmentExpensesService();
