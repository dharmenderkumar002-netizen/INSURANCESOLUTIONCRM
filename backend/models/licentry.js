import mongoose from "mongoose";
const LSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer" },
  planName: String,
  policyNo: String,
  endorsementNo: String,
  payMode: String,
  insuranceYear: String,
  issueDate: Date,
  startDate: Date,
  maturityDate: Date,
  premiumPaidDate: Date,
  premiumDueDate: Date,
  premium: Number,
  netPremium: Number,
  otherAdjustment: Number,
  premiumPayingTerm: Number,
  sumAssured: Number,
  customerDetails: [{ name: String, dob: Date, relation: String }],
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
export default mongoose.model("LICEntry", LSchema);
