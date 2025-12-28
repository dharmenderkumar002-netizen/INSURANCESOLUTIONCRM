import mongoose from "mongoose";
const HealthSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer" },
  product: String,
  policyNo: String,
  endorsementNo: String,
  productType: String,
  policyType: String,
  insuranceYear: String,
  issueDate: Date,
  startDate: Date,
  endDate: Date,
  premium: Number,
  net: Number,
  sumAssured: Number,
  familyMembers: [{ name: String, dob: Date, relation: String }],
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
export default mongoose.model("HealthEntry", HealthSchema);
