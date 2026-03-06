const express = require("express");
const router = express.Router();

const studentController = require("../controllers/studentController");
const sessionAuth = require("../middlewares/sessionAuth");

// ================= GET STUDENTS =================
router.get("/", sessionAuth, studentController.getStudents);

// ================= ADD STUDENT =================
router.post("/", sessionAuth, studentController.addStudent);

// ================= UPDATE STUDENT =================
router.put("/:id", sessionAuth, studentController.updateStudent);

// ================= DELETE STUDENT =================
router.delete("/:id", sessionAuth, studentController.deleteStudent);

module.exports = router;