const express = require("express");
const router  = express.Router();
const ctrl    = require("../controllers/alertController");
const { protect, optionalAuth } = require("../middleware/auth");

router.get   ("/",           ctrl.getAll);
router.get   ("/:id",        ctrl.getOne);
router.post  ("/",           optionalAuth, ctrl.create);
router.put   ("/:id/resolve",protect, ctrl.resolve);
router.put   ("/:id/assign", protect, ctrl.assign);
router.delete("/:id",        protect, ctrl.remove);

module.exports = router;
