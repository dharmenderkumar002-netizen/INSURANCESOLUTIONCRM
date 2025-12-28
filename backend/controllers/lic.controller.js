import LICEntry from "../models/LICEntry.js";
import Customer from "../models/Customer.js";

export async function saveLIC(req, res) {
  try {
    const data = req.body;
    if (!data.policyNo || !data.customerName) return res.status(400).json({ error: "Bad input" });
    let customerId = data.customerId;
    if (!customerId) {
      const cust = new Customer({ sno: (await Customer.countDocuments()) + 1, name: data.customerName, email: data.customerEmail, mobile: data.customerMobile });
      await cust.save();
      customerId = cust._id;
    }
    const l = new LICEntry({
      customer: customerId,
      planName: data.planName,
      policyNo: data.policyNo,
      endorsementNo: data.endorsementNo,
      payMode: data.payMode,
      insuranceYear: data.insuranceYear,
      issueDate: data.issueDate ? new Date(data.issueDate) : new Date(),
      startDate: data.startDate ? new Date(data.startDate) : null,
      maturityDate: data.maturityDate ? new Date(data.maturityDate) : null,
      premium: data.premium,
      netPremium: data.netPremium,
      otherAdjustment: data.otherAdjustment,
      premiumPayingTerm: data.premiumPayingTerm,
      sumAssured: data.sumAssured,
      customerDetails: data.customerDetails || [],
      previousPolicy: data.previousPolicy,
      amountReceived: data.amountReceived,
      attachments: data.attachments || {}
    });
    await l.save();
    res.json(l);
  } catch (err) { console.error(err); res.status(500).json({ error: "Server error" }); }
}
