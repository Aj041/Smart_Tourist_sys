const express = require("express");
const router  = express.Router();
const ctrl    = require("../controllers/incidentController");
const { protect, optionalAuth } = require("../middleware/auth");
const upload  = require("../middleware/upload");

router.get   ("/",    ctrl.getAll);
router.get   ("/:id", ctrl.getOne);
router.post  ("/",    optionalAuth, upload.multiple("attachments"), ctrl.create);
router.put   ("/:id", protect, ctrl.update);
router.delete("/:id", protect, ctrl.remove);

module.exports = router;
