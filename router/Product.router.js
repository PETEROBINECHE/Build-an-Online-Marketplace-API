const {
  createProducts,
  allProduct,
  updateProduct,
  deleteProduct,
  insetNewProfilePic,
} = require("../controllers/Product.controllers");
const upload = require("../middleware/multer");

const router = require("express").Router();

router.post("/createproducts/addone", upload.single("profilepic"), createProducts);

router.get("/", allProduct);

router.patch("/updateproduct/one/:id", updateProduct);

router.delete("/deleteproduct/one/:id", deleteProduct);

router.patch("/changeprofilepic/:id", upload.single("profilepic"), insetNewProfilePic);

module.exports = router;
