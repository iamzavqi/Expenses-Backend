const { Schema, model } = require("mongoose");

const dividentSchema = new Schema(
    {
        amount: { type: Number, default: 0, required: true },
        text: { type: String, required: true },
        date: { type: Date, required: true },
        user: { type: Schema.ObjectId, ref: "User", required: true },
    },
    { timestamps: true }
);

module.exports = model("Divident", dividentSchema);
