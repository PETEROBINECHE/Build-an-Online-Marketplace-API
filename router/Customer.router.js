const {
  createCustomer,
  retrieveCustomer,
  updateCustomer,
  deleteCustomer,
  retrieveCustomerProfile,
  loginAPI,
  activateAccount,
} = require("../controllers/Customer.controllers");
const upload = require("../middleware/multer");

const router = require("express").Router();

router.post("/createcustomer/new", upload.single("profilepic"), createCustomer);

router.post("/logincustomer", upload.single("profilepic"), loginAPI);

router.get("/getone/customer/:id", retrieveCustomer);

router.patch("/updateone/customer/:id", updateCustomer);

router.get("/customer/activateAccount/:token", activateAccount);

router.delete("/deleteone/customer/:id", deleteCustomer);

router.get("/retrieveCustomerProfile/:customerid", retrieveCustomerProfile);

module.exports = router;
