const payModel = require("../model/pay.model");
const expensesModel = require("../model/expenses.model");
const departmentExpensesModel = require("../model/category/departmentExpenses.model");
const categoryExpensesModel = require("../model/category/categoryExpenses.model");
const categoryInvestModel = require("../model/category/categoryInvest.model");

class ReportService {
  async thisMonth(req, res) {
    const year = parseInt(req.query.year);
    const month = parseInt(req.query.month);
    
    const monthStart = new Date(Date.UTC(year, month, 1));
    const monthFinish = new Date(Date.UTC(year, month + 1, 1));

    const data = await payModel.aggregate([
      {
        $addFields: {
          filterDate: {
            $ifNull: ["$date", "$createdAt"],
          }
        }
      },
      {
        $match: {
          method: { $in: [0, 1] },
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

    const result = { kirim: 0, chiqim: 0 };
    for (let e of data) {
      if (e._id === 0) {
        result.kirim = e.total;
      }
      if (e._id === 1) {
        result.chiqim = e.total;
      }
    }
    return result;
  }

  async investBalans(req, res) {
    const day = parseInt(req.query.day);
    const month = parseInt(req.query.month);
    const year = parseInt(req.query.year);

    const monthFinish = new Date(Date.UTC(year, month - 1, day + 1));

    const data = await payModel.aggregate([
      {
        $addFields: {
          filterDate: {
            $ifNull: ["$date", "$createdAt"],
          }
        }
      },
      {
        $match: {
          method: { $in: [0, 1] },
          filterDate: {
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

    const state = { kirim: 0, chiqim: 0 };
    for (let e of data) {
      if (e._id === 0) {
        state.kirim = e.total;
      }
      if (e._id === 1) {
        state.chiqim = e.total;
      }
    }

    const sum = state.kirim - state.chiqim;
    return sum;
  }

  async percent(req, res) {
    const data = await payModel.aggregate([
      {
        $match: {
          method: { $in: [0, 1] },
        },
      },
      {
        $group: {
          _id: "$method",
          total: { $sum: "$amount" },
        },
      },
    ]);

    const result = { kirim: 0, chiqim: 0 };
    for (let e of data) {
      if (e._id === 0) {
        result.kirim = e.total;
      }
      if (e._id === 1) {
        result.chiqim = e.total;
      }
    }
    const sum = result.chiqim / result.kirim;
    const percent = (sum * 100).toFixed(2);
    return percent;
  }

  async monthly(req, res) {
    const month = parseInt(req.query.month);
    const year = parseInt(req.query.year);
    const monthStart = new Date(Date.UTC(year, month, 1));
    const monthFinish = new Date(Date.UTC(year, month + 1, 1));
    const method = Number(req.query.method);

    const departments = await departmentExpensesModel.find();                       
    const invests = await categoryInvestModel.find();
    const expensesResult = [];
    const investsResult = [];

    // INVESTITSIYA
    if (method === 0) {
      for (let invest of invests) {
        let obj = {
          invest: invest.name,
          total: 0,
        };

        const thisInvest = await payModel.aggregate([
          {
            $match: {
              method: 0,
              investId: invest._id,
              createdAt: {
                $gte: monthStart,
                $lt: monthFinish,
              },
            },
          },
          {
            $group: {
              _id: null,
              total: { $sum: "$amount" },
            },
          },
        ]);

        obj.total = thisInvest.length > 0 ? thisInvest[0].total : 0;
        investsResult.push(obj);
      }
    }

    // EXPENSES
    if (method === 1) {
      for (let dept of departments) {
        let obj = {
          department: dept.name,
          total: 0,
          categories: [],
        };

        const thisDept = await payModel.aggregate([
          {
            $addFields: {
              filterDate: {
                $ifNull: ["$date", "$createdAt"],
              }
            }
          },
          {
            $match: {
              method: 1,
              departmentId: dept._id,
              filterDate: {
                $gte: monthStart,
                $lt: monthFinish,
              },
            },
          },
          {
            $group: {
              _id: null,
              total: { $sum: "$amount" },
            },
          },
        ]);

        obj.total = thisDept.length > 0 ? thisDept[0].total : 0;

        const categories = await categoryExpensesModel.find({
          department: dept._id,
        });

        for (let cat of categories) {
          const thisCat = await payModel.aggregate([
            {
              $addFields: {
                filterDate: {
                  $ifNull: ["$date", "$createdAt"],
                }
              }
            },
            {
              $match: {
                method: 1,
                categoryId: cat._id,
                filterDate: {
                  $gte: monthStart,
                  $lt: monthFinish,
                },
              },
            },
            {
              $group: {
                _id: null,
                total: { $sum: "$amount" },
              },
            },
          ]);

          const expenses = await expensesModel.aggregate([
            {
              $addFields: {
                filterDate: {
                  $ifNull: ["$date", "$createdAt"],
                }
              }
            },
            {
              $match: {
                category: cat._id,
                filterDate: {
                  $gte: monthStart,
                  $lt: monthFinish,
                }
              }
            },
            {
              $lookup: {
                from: "pays",
                localField: "pay",
                foreignField: "_id",
                as: "pay",
              }
            },
            {
              $unwind: {
                path: "$pay",
                preserveNullAndEmptyArrays: true,
              }
            }
          ])

          obj.categories.push({
            category: cat.name,
            history: expenses,
            total: thisCat.length > 0 ? thisCat[0].total : 0,
          });
        }
        expensesResult.push(obj);
        obj = { department: "", total: 0, categories: [] };
      }
    }
    
    return { expensesResult, investsResult, month, year };
  }
}

module.exports = new ReportService();
