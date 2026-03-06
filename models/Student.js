
const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({

  name:String,

  phone:{
    type:String,
    unique:true
  },

  country:String,

  stage:{
    type:String,
    default:"New Lead"
  },

  riskScore:{
    type:String,
    default:"Low"
  },

  totalFees:Number,

  followUpDate:Date,

  notes:String,

  payments:[
    {
      amount:Number,
      date:Date
    }
  ],

  documents:[
    {
      name:String,
      fileUrl:String
    }
  ],

  counselor:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"User"
  },

  companyId:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"Company"
  }

},{
  timestamps:true
});

module.exports = mongoose.model("Student",studentSchema);