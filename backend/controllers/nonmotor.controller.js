import NonMotorEntry from "../models/NonMotorEntry.js";
import Customer from "../models/Customer.js";

export async function saveNonMotor(req, res) {
  try {
    const data = req.body;
    if (!data.policyNo || !data.customerName) return res.status(400).json({ error: "Bad input" });
    let customerId = data.customerId;
    if (!customerId) {
      const cust = new Customer({ sno: (await Customer.countDocuments()) + 1, name: data.customerName, email: data.customerEmail, mobile: data.customerMobile });
      await cust.save();
      customerId = cust._id;
    }
    const nm = new NonMotorEntry({
      customer: customerId,
      product: data.product,
      policyNo: data.policyNo,
      policyType: data.policyType,
      insuranceYear: data.insuranceYear,
      issueDate: data.issueDate ? new Date(data.issueDate) : new Date(),
      startDate: data.startDate ? new Date(data.startDate) : null,
      endDate: data.endDate ? new Date(data.endDate) : null,
      premium: data.premium,
      net: data.net,
      terrorismPremium: data.terrorismPremium,
      sumAssured: data.sumAssured,
      dealer: data.dealer,
      insuranceCompany: data.insuranceCompany,
      previousPolicy: data.previousPolicy,
      amountReceived: data.amountReceived,
      attachments: data.attachments || {}
    });
    await nm.save();
    res.json(nm);
  } catch (err) { console.error(err); res.status(500).json({ error: "Server error" }); }
}
