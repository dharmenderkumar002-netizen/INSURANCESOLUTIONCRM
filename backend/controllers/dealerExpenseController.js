import DealerExpense from "../models/dealerexpense.js";
import GicEntry from "../models/gicentry.js";
import Customer from "../models/Customer.js"; 
import Master from "../models/master.model.js"; 

/* =========================================================
   HELPERS (SCORING & RANGE PARSING)
========================================================= */
const normalize = (v) => String(v || "").trim().toLowerCase();

/**
 * Range Parser: "0-2500" ya "0-Max" ko {min, max} mein convert karta hai
 */
const parseRange = (rangeStr) => {
    const s = normalize(rangeStr || "0-max").replace(/%/g, "");
    const parts = s.split("-");
    const min = Number(parts[0]) || 0;
    const max = (!parts[1] || parts[1].includes("max")) ? Infinity : Number(parts[1]);
    return { min, max };
};

/**
 * Scoring Logic: Exact match > Fallback "All"
 */
const scoreField = (ruleVal, policyVal, weight, exactExists = false) => {
    const r = normalize(ruleVal || "all");
    const p = normalize(policyVal || "");

    if (r !== "all" && r === p) return weight;
    if (r === "all" && !exactExists) return 1;
    return -1;
};

/* =========================================================
   1. SAVE BREAKDOWN (UPSERT LOGIC)
========================================================= */
export const saveBreakdown = async (req, res) => {
    try {
        const { dealerName, commissionDate, items } = req.body;
        if (!dealerName || !commissionDate) {
            return res.status(400).json({ success: false, message: "Dealer Name and Date are required" });
        }

        const safeDealerName = dealerName.trim();
        const startDate = new Date(commissionDate); startDate.setHours(0,0,0,0);
        const endDate   = new Date(commissionDate); endDate.setHours(23,59,59,999);

        // Purana data delete karein taaki duplicate na ho
        await DealerExpense.deleteMany({
            dealer: safeDealerName,
            expenseType: "gic_breakdown",
            date: { $gte: startDate, $lte: endDate }
        });

        // Naya breakdown save karein
        await new DealerExpense({
            dealer: safeDealerName,
            expenseType: "gic_breakdown",
            date: new Date(commissionDate),
            remarks: `Commission breakdown for ${safeDealerName}`,
            breakdownItems: items
        }).save();

        res.status(201).json({ success: true, message: "Commission Breakdown Saved Successfully!" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const addDealerExpense = saveBreakdown;

/* =========================================================
   2. DELETE ENTRY
========================================================= */
export const deleteEntry = async (req, res) => {
    try {
        const { dealerName, date } = req.body;
        if (!date) return res.status(400).json({ success: false, message: "Date is required" });

        const startDate = new Date(date); startDate.setHours(0,0,0,0);
        const endDate   = new Date(date); endDate.setHours(23,59,59,999);

        await DealerExpense.deleteMany({
            dealer: dealerName,
            expenseType: "gic_breakdown",
            date: { $gte: startDate, $lte: endDate }
        });

        res.json({ success: true, message: "Deleted successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

/* =========================================================
   3. LIST & GET BREAKDOWN
========================================================= */
export const listDealerExpenses = async (req, res) => {
    try {
        const { dealerName } = req.query;
        let query = { expenseType: "gic_breakdown" };
        if (dealerName) query.dealer = dealerName;

        const list = await DealerExpense.find(query).sort({ date: -1 });
        res.json({ success: true, data: list });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getBreakdown = async (req, res) => {
    try {
        const { dealerName, date, fetchLatest } = req.query;
        let query = { dealer: dealerName, expenseType: "gic_breakdown" };

        if (fetchLatest === "true") {
            const latest = await DealerExpense.findOne(query).sort({ date: -1 });
            return res.json({ success: true, data: latest ? latest.breakdownItems : [] });
        }

        if (date) {
            const startDate = new Date(date); startDate.setHours(0,0,0,0);
            const endDate   = new Date(date); endDate.setHours(23,59,59,999);
            query.date = { $gte: startDate, $lte: endDate };
        }

        const record = await DealerExpense.findOne(query).sort({ date: -1 });
        res.json({ success: true, data: record ? record.breakdownItems : [] });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

/* =========================================================
   4. GENERATE GIC COMMISSION REPORT (FINAL VERSION)
========================================================= */
export const getDealerCommissionReport = async (req, res) => {
    try {
        const { dealers, companies, fromDate, toDate, search } = req.body;

        // A. Query building
        let query = {};
        if (dealers?.length) query.dealerName = { $in: dealers };
        if (companies?.length) query.insCompany = { $in: companies };
        if (fromDate && toDate) {
            query.odStartDate = { $gte: new Date(fromDate), $lte: new Date(toDate) };
        }

        if (search) {
            const regex = new RegExp(search, "i");
            const customers = await Customer.find({
                $or: [{ name: regex }, { mobile: regex }]
            }).select("_id");

            query.$or = [
                { policyNo: regex },
                { vehicleNo: regex },
                { customer: { $in: customers.map(c => c._id) } }
            ];
        }

        // B. Data Fetching
        const policies = await GicEntry.find(query).populate("customer", "name email mobile address").lean();
        const allRules = await DealerExpense.find({
            dealer: { $in: dealers },
            expenseType: "gic_breakdown"
        }).lean();

        const masterData = await Master.find().select("_id name").lean();
        const masterMap = {};
        masterData.forEach(m => masterMap[m._id.toString()] = m.name);

        // C. Report Processing
        const reportData = policies.map(policy => {
            const dealerRules = allRules.find(r => r.dealer === policy.dealerName);
            const productName = normalize(policy.gicProduct || (policy.product ? masterMap[policy.product.toString()] : ""));
            
            let matchedItem = null;

            if (dealerRules?.breakdownItems?.length) {
                const scoredRules = dealerRules.breakdownItems.map(rule => {
                    
                    // --- HARD FILTERS ---
                    // 1. CC Range Check (3500 CC case handling)
                    const policyCC = Number(String(policy.ccKwGvw || "0").replace(/[^0-9]/g, '')) || 0;
                    const ccRange = parseRange(rule.ccRange);
                    if (policyCC < ccRange.min || policyCC > ccRange.max) return null;

                    // 2. NCB Range Check
                    const policyNCB = Number(policy.ncb) || 0;
                    const ncbRange = parseRange(rule.ncbRange);
                    if (policyNCB < ncbRange.min || policyNCB > ncbRange.max) return null;

                    // --- SCORING (Matches) ---
                    const cScore = scoreField(rule.company, policy.insCompany, 100);
                    const pScore = scoreField(rule.product, productName, 500);
                    const fScore = scoreField(rule.fuel, policy.fuelType, 1000);
                    const mScore = scoreField(rule.vehicleModel, policy.vehicleName, 200);

                    if ([cScore, pScore, fScore, mScore].some(v => v < 0)) return null;

                    // 3. RTO Code Priority Logic
                    let rtoScore = 0;
                    const ruleRTO = normalize(rule.rto || "all");
                    const policyRTO = normalize(policy.vehicleNo || "").substring(0, 4);
                    if (ruleRTO !== "all" && policyRTO.includes(ruleRTO)) rtoScore = 2000;
                    else if (ruleRTO === "all") rtoScore = 1;
                    else return null; 

                    return { rule, totalScore: cScore + pScore + fScore + mScore + rtoScore + 10 };
                }).filter(Boolean);

                if (scoredRules.length) {
                    scoredRules.sort((a, b) => b.totalScore - a.totalScore);
                    matchedItem = scoredRules[0].rule;
                }
            }

            // D. Calculation with Synced Keys
            const odPremium = Number(policy.odPremium) || 0;
            const netPremium = Number(policy.netPremium) || 0;
            const premium = Number(policy.premium) || 0;

            let commPercent = 0, fixed = 0, commAmt = 0, calcOn = "NA";

            if (matchedItem) {
                commPercent = Number(matchedItem.percent) || 0;
                fixed = Number(matchedItem.fixed) || 0;
                const base = matchedItem.percentOnNet ? netPremium : odPremium;
                calcOn = matchedItem.percentOnNet ? "Net Premium" : "OD Premium";
                commAmt = (base * commPercent / 100) + fixed;
            }

            return {
                dealerName: policy.dealerName,
                policyDate: policy.policyDate,
                policyNo: policy.policyNo,
                vehicleNo: policy.vehicleNo,
                customerName: policy.customer?.name || "Unknown",
                customerEmail: policy.customer?.email || "-",   // ✅ ADD THIS
                customerMobile: policy.customer?.mobile || "-", // ✅ OPTIONAL
                gicProduct: productName.toUpperCase(),
                vehicleModel: policy.vehicleName || "-",
                fuelType: policy.fuelType,
                insCompany: policy.insCompany,
                netPremium,
                odPremium,
                premium,
                calcOn,
                commPercent,
                fixed,
                commAmt: Number(commAmt.toFixed(2)),
                status: matchedItem ? "Calculated" : "No Rule Found",
                entryDate: policy.createdAt
            };
        });

        res.json({ success: true, data: reportData });
    } catch (error) {
        console.error("GIC Report Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

/* =========================================================
   5. PLACEHOLDERS
========================================================= */
export const addPartnerExpense = async (req, res) => res.json({ success: true });
export const listPartnerExpenses = async (req, res) => res.json({ success: true, data: [] });
export const getPartnerExpenses = async (req, res) => res.json({ success: true, data: [] });
export const saveExpenseSettings = async (req, res) => res.json({ success: true });
export const getExpenseSettings = async (req, res) => res.json({ success: true });