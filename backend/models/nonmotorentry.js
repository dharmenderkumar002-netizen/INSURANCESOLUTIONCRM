import mongoose from "mongoose";
const NMSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer" },
  product: String,
  policyNo: String,
  policyType: String,
  insuranceYear: String,
  issueDate: Date,
  startDate: Date,
  endDate: Date,
  premium: Number,
  otherAdjustment: Number,
  net: Number,
  terrorismPremium: Number,
  sumAssured: Number,
  dealer: String,
  insuranceCompany: String,
  previousPolicy: {
    insCo: String,
    endDate: Date,
    previousPolicyNo: String
  },
  amountReceived: {
    amount: Number,
    date: Date,
    paymentMode: String,
    chequeDd: String,
    bankName: String
  },
  attachments: {
    pan: String,
    aadhar: String,
    gst: String
  },
  createdAt: { type: Date, default: Date.now }
});
export default mongoose.model("NonMotorEntry", NMSchema);
