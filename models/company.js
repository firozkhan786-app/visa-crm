const mongoose = require("mongoose");

const companySchema = new mongoose.Schema({

  companyName: {
    type: String,
    required: true
  },

  email: {
    type: String,
    required: true,
    unique: true
  },

  password: {
    type: String,
    required: true
  },

  // subscription plan
  plan: {
    type: String,
    enum: ["basic", "pro", "ultra"],
    default: "basic"
  },

  // company status
  isActive: {
    type: Boolean,
    default: true
  },

  // company owner name
  ownerName: {
    type: String
  },

  // company phone
  phone: {
    type: String
  },

  // country focus (Canada, UK etc)
  mainCountry: {
    type: String
  },

  // subscription expiry
  planExpiry: {
    type: Date
  },

  createdAt: {
    type: Date,
    default: Date.now
  }

});

module.exports = mongoose.model("Company", companySchema);