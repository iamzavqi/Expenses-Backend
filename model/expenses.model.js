const { Schema, model } = require("mongoose");

const expensesSchema = new Schema(
  {
    title: { type: String, required: true },
    body: { type: String },
    category: {
      type: Schema.ObjectId,
      ref: "CategoryExpenses",
      required: true,
    },
    pay: { type: Schema.ObjectId, ref: "Pay", required: true },
    picture: [{ type: String, default: "" }],
    date: { type: Date, default: "" },
    user: { type: Schema.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

module.exports = model("Expenses", expensesSchema);
