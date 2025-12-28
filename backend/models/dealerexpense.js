import mongoose from "mongoose";

const DealerExpenseSchema = new mongoose.Schema({
  dealer: { type: String, required: true },         
  expenseType: { type: String, required: true },    // Example: "gic_breakdown"
  amount: { type: Number, default: 0 },
  remarks: String,
  date: { type: Date, default: Date.now },
  
  // Table ka data save karne ke liye array
  breakdownItems: [
    {
      company: String,
      product: String,
      coverage: String,
      vehicleModel: String,     // <-- Naya Field (Model ke liye)
      OnNet: { type: Boolean, default: false }, // <-- Naya Field (% ON)
      pa: { type: Boolean, default: false },           // <-- Naya Field (PA)
      withoutAddon: { type: Boolean, default: false }, // <-- Naya Field (W/O AO)
      fuel: String,
      rto: String,
      ccRange: String,
      ncbRange: String,
      fixed: { type: Number, default: 0 },
      percent: { type: Number, default: 0 }
    }
  ]
});

export default mongoose.model("DealerExpense", DealerExpenseSchema);