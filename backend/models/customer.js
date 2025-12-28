import mongoose from "mongoose";

const CustomerSchema = new mongoose.Schema({
    sno: { type: Number, unique: true },
    name: { 
        type: String, 
        required: [true, 'Customer Name is required'],
        trim: true
    },
    address: {
        type: String,
        required: [true, 'Address is required'], // Fix: message corrected
        trim: true
    },
    email: { type: String, trim: true },
    mobile: { 
        type: String, 
        required: [true, 'Mobile number is required'], 
        unique: false, // Duplicate mobile allowed
        trim: true,
    },
    partnerName: { type: String, trim: true }, 
    partner: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "Partner", 
        default: null 
    }, 

    // Attachments (Sari fields optional hain)
    panAttachment: { type: String, default: null },
    aadharAttachment: { type: String, default: null },
    gstAttachment: { type: String, default: null },

    status: { 
        type: String, 
        enum: ["Active", "NonActive"], 
        default: "Active" 
    },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

CustomerSchema.index({ name: "text", email: "text", address: "text", mobile: "text" });

export default mongoose.model("Customer", CustomerSchema);