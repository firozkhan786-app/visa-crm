const Student = require("../../models/Student");

// ================= GET STUDENTS =================
exports.getStudents = async (req, res) => {
  try {

    const students = await Student.find({
      companyId: req.session.companyId
    });

    res.json(students);

  } catch (err) {
    res.status(500).json({
      error: "Error fetching students"
    });
  }
};

// ================= ADD STUDENT =================
exports.addStudent = async (req, res) => {
  try {

    const newStudent = new Student({
      ...req.body,
      companyId: req.session.companyId
    });

    await newStudent.save();

    res.json(newStudent);

  } catch (err) {

    if (err.code === 11000) {
      return res.status(400).json({
        error: "Student with this phone already exists"
      });
    }

    res.status(500).json({
      error: "Server error"
    });
  }
};

// ================= UPDATE STUDENT =================
exports.updateStudent = async (req, res) => {
  try {

    await Student.findOneAndUpdate(
      { _id: req.params.id, companyId: req.session.companyId },
      req.body
    );

    res.json({ success: true });

  } catch (err) {
    res.status(500).json({
      error: "Error updating student"
    });
  }
};

// ================= DELETE STUDENT =================
exports.deleteStudent = async (req, res) => {
  try {

    await Student.findOneAndDelete({
      _id: req.params.id,
      companyId: req.session.companyId
    });

    res.json({ success: true });

  } catch (err) {
    res.status(500).json({
      error: "Error deleting student"
    });
  }
};