import mongoose from "mongoose";
const PartnerSchema = new mongoose.Schema({
  partnername: { type: String, required: true },
  mobile: String,
  email: String,
  inOut: { type: String, enum: ["In","Out"], default: "In" },
  status: { type: String, enum: ["Active","NonActive"], default: "Active" },
  createdAt: { type: Date, default: Date.now }
});
export default mongoose.model("Partner", PartnerSchema);
