// routes/auth.js
const express = require("express");
const router  = express.Router();
const ctrl    = require("../controllers/authController");
const { protect, restrictTo } = require("../middleware/auth");
const upload  = require("../middleware/upload");

router.post("/register", ctrl.register);
router.post("/login",    ctrl.login);
router.get ("/me",       protect, ctrl.getMe);
router.put ("/me",       protect, upload.single("avatar"), ctrl.updateProfile);

// Admin: manage all users
router.get   ("/users",      protect, restrictTo("admin"), ctrl.getAllUsers);
router.put   ("/users/:id",  protect, restrictTo("admin"), ctrl.updateUser);
router.delete("/users/:id",  protect, restrictTo("admin"), ctrl.deleteUser);

module.exports = router;
