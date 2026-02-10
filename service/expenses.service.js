const expensesModel = require("../model/expenses.model");
const balansModel = require("../model/balans.model");
const payModel = require("../model/pay.model");
const departmentExpensesModel = require("../model/category/departmentExpenses.model");
const categoryExpensesModel = require("../model/category/categoryExpenses.model");
const fileService = require("./file.service");

class ExpensesService {
  async getAll(req, res) {
    const limit = parseInt(req.query.limit);

    const allExpensess = await expensesModel
      .find()
      .sort({ createdAt: -1 })
      .populate("pay")
      .limit(limit);
    return allExpensess;
  }

  async getByCategory(req, res) {
    const limit = parseInt(req.query.limit);

    const expenses = await expensesModel
      .find({ category: req.params.id })
      .sort({ createdAt: -1 })
      .populate("pay")
      .limit(limit);
    return expenses;
  }

  async create(req, res) {
    const day = parseInt(req.query.day);
    const month = parseInt(req.query.month);
    const year = parseInt(req.query.year);

    const changedDate = new Date(Date.UTC(year, month - 1, day));
    const amount = Number(req.body.amount);

    if (isNaN(changedDate.getTime())) {
      throw new Error("Iltimos, sanani to'liq va to'g'ri kiriting");
    }
    if (typeof amount !== "number") {
      throw new Error("Iltimos, raqam (son) kiriting");
    }
    if (amount <= 1000) {
      throw new Error("Iltimos, 1 000 so'mdan katta qiymat kiriting");
    }
    const balans = await balansModel.findOne();
    if (balans.amount < amount) {
      throw new Error("Balansda pul yetarli emas");
    }
    const categoryExpenses = await categoryExpensesModel.findById(
      req.params.id,
    );
    if (!categoryExpenses) {
      throw new Error("Kategoriya topilmadi");
    }
    const departmentExpenses = await departmentExpensesModel.findById(
      categoryExpenses.department,
    );
    if (!departmentExpenses) {
      throw new Error("Bo'lim topilmadi");
    }

    const payData = {
      amount: amount,
      user: req.user.id,
      method: 1,
      categoryId: categoryExpenses._id,
      departmentId: departmentExpenses._id,
      date: changedDate,
    };
    if (req.body.text) {
      payData.text = req.body.text;
    }

    const pay = await payModel.create(payData);
    const expensesData = {
      title: req.body.title,
      body: req.body.body,
      category: req.params.id,
      pay: pay._id,
      user: req.user.id,
      picture: [],
      date: changedDate,
    };

    if (req.files) {
      const fileName = await fileService.save(req.files);
      expensesData.picture = Array.isArray(fileName) ? fileName : [...fileName];
    }

    const newExpenses = await expensesModel.create(expensesData);
    await balansModel.findByIdAndUpdate(
      balans._id,
      {
        $inc: { amount: -pay.amount },
      },
      { new: true },
    );
    await departmentExpensesModel.findByIdAndUpdate(
      categoryExpenses.department,
      {
        $inc: { amount: pay.amount },
        $push: { history: pay._id },
      },
      { new: true },
    );
    await categoryExpensesModel.findByIdAndUpdate(
      req.params.id,
      {
        $inc: { amount: pay.amount },
        $push: { history: pay._id },
      },
      { new: true },
    );

    const expenses = await expensesModel
      .findById(newExpenses._id)
      .populate("pay");

    return expenses;
  }

  async update(req, res) {
    const day = parseInt(req.query.day);
    const month = parseInt(req.query.month);
    const year = parseInt(req.query.year);
    const changedDate = new Date(Date.UTC(year, month - 1, day));

    if (!req.body.title) {
      throw new Error("Ma'lumotlarni to'liq kiriting");
    }
    if (typeof req.body.amount !== "number" && req.body.amount <= 1000) {
      throw new Error("Iltimos, 1000 so'mdan katta son kiriting");
    }
    const existExpenses = await expensesModel.findById(req.params.id);
    const balans = await balansModel.findOne();
    const categoryId = existExpenses.category;
    const payId = existExpenses.pay;
    const pay = await payModel.findById(payId);

    const paySum = pay.amount;
    const balansSum = balans.amount;
    const newPay = paySum - req.body.amount;
    const total = balansSum + newPay;
    if (total < 0) {
      throw new Error("Balans - minusga chiqib ketadi !!!");
    }

    if (isNaN(changedDate.getTime())) {
      await expensesModel.findByIdAndUpdate(
        req.params.id,
        {
          title: req.body.title,
          body: req.body.body,
        },
        { new: true },
      );
    } else {
      await expensesModel.findByIdAndUpdate(
      req.params.id,
      {
        title: req.body.title,
        body: req.body.body,
        date: changedDate,
      },
      { new: true },
    );
    }

    await payModel.findByIdAndUpdate(
      payId,
      { amount: req.body.amount },
      { new: true },
    );
    const upCategory = await categoryExpensesModel.findByIdAndUpdate(
      categoryId,
      {
        $inc: { amount: req.body.amount - pay.amount },
      },
      { new: true },
    );

    const departmentId = upCategory.department;
    await departmentExpensesModel.findByIdAndUpdate(
      departmentId,
      {
        $inc: { amount: req.body.amount - pay.amount },
      },
      { new: true },
    );

    await balansModel.findByIdAndUpdate(
      balans._id,
      {
        $inc: { amount: pay.amount - req.body.amount },
      },
      { new: true },
    );

    const expenses = await expensesModel
      .findById(req.params.id)
      .populate("pay");

    return expenses;
  }

  async deleteItem(req, res) {
    const expenses = await expensesModel
      .findById(req.params.id)
      .populate("pay");
    const pay = await payModel.findById(expenses.pay._id);
    const category = await categoryExpensesModel.findById(expenses.category);
    const balans = await balansModel.findOne();

    const delExpenses = await expensesModel.findByIdAndDelete(req.params.id);
    if (!delExpenses.title) {
      throw new Error("Ma'lumot o'chirib yuborilmadi !");
    }
    if (Array.isArray(expenses.picture) && expenses.picture.length > 0) {
      await fileService.deleteFile(expenses.picture);
    }
    await categoryExpensesModel.findByIdAndUpdate(
      category._id,
      {
        $inc: { amount: -pay.amount },
        $pull: { history: pay._id },
      },
      { new: true },
    );
    await departmentExpensesModel.findByIdAndUpdate(
      category.department,
      {
        $inc: { amount: -pay.amount },
        $pull: { history: pay._id },
      },
      { new: true },
    );
    await balansModel.findByIdAndUpdate(
      balans._id,
      {
        $inc: { amount: pay.amount },
      },
      { new: true },
    );

    await payModel.findByIdAndDelete(pay._id);
    return delExpenses;
  }
}
module.exports = new ExpensesService();
