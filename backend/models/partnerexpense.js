import mongoose from "mongoose";

const PartnerExpenseSchema = new mongoose.Schema({
  partnerId: String,
  amount: Number,
  remarks: String,
  date: { type: Date, default: Date.now }
});

export default mongoose.model("PartnerExpense", PartnerExpenseSchema);
