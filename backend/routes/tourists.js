const express = require("express");
const router  = express.Router();
const ctrl    = require("../controllers/touristController");
const { protect, optionalAuth } = require("../middleware/auth");
const upload  = require("../middleware/upload");

router.get   ("/",           ctrl.getAll);
router.get   ("/:id",        ctrl.getOne);
router.post  ("/register",   optionalAuth, upload.single("idProof"), ctrl.register);
router.put   ("/:id",        protect, ctrl.update);
router.delete("/:id",        protect, ctrl.remove);

module.exports = router;
