const customerModel = require("../models/Customer.models");
const cloudinary = require("../helperFunction.js/cloudinary");
const bcrypt = require("bcryptjs");
const fs = require("fs");
const { sendEmail } = require("../helperFunction.js/brevo");

exports.createCustomer = async (req, res) => {
  try {
    const data = {
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      address: req.body.address,
      email: req.body.email,
      phoneNumber: req.body.phoneNumber,
    };

    const findEmail = await customerModel.findOne({ email: req.body.email });

    const findphoneNumber = await customerModel.findOne({
      phoneNumber: req.body.phoneNumber,
    });

    if (findEmail || findphoneNumber) {
      return res.status(404).json({
        message: "customer already exist",
      });
    }

    const sendpic = await cloudinary.uploader
      .upload(req.file.path)
      .then((result) => {
        return result;
      })
      .catch((err) => {
        return res
          .status(400)
          .json({ message: "cloudinary upload fail", err: err.message });
      });

    const salt = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(req.body.password, salt);

    const customer = await customerModel.create({
      ...data,
      profilerPic: sendpic.secure_url,
      profilerPicId: sendpic.public_id,
      password: hashPassword,
    });

    sendEmail({
      email: data.email,
      subject: "my first email",
      textContent: "sending my first email to big sister",
    });

    if (sendEmail === true) {
      res.status(200).json({
        message: "Email sent successfully",
      });
    }

    res.status(201).json({
      message: "customer creacted, check email for OTP",
      datas: customer,
    });

    fs.unlink(req.file.path, (err) => {
      if (err) {
        return res.status(400).json({
          message: "multer fail to delete on filefolder",
          err: err.message,
        });
      }
    });
  } catch (error) {
    res.status(500).json({
      message: "something is wrong",
      error: error.message,
    });
  }
};

exports.retrieveCustomer = async (req, res) => {
  try {
    const customerID = req.params.id;

    const findCustomerId = await customerModel
      .findById(customerID)
      .populate("orderdetailed")
      .populate("productdetailed");
    if (!findCustomerId) {
      return res.status(404).json({
        message: "customer not found.",
      });
    }

    res.status(200).json({
      message: "customer gotting.",
      user: findCustomerId,
    });
  } catch (error) {
    res.status(500).json({
      message: "something is wrong",
      error: error.message,
    });
  }
};

exports.updateCustomer = async (req, res) => {
  try {
    const customerID = req.params.id;

    const updateCustomerId = await customerModel.findByIdAndUpdate(
      customerID,
      {
        address: req.body.address,
        phoneNumber: req.body.phoneNumber,
        email: req.body.email,
      },
      { returnDocument: "after", runValidators: true },
    );
    if (!updateCustomerId) {
      return res.status(404).json({
        message: "customer not found.",
      });
    }

    res.status(200).json({
      message: "customer updated.",
      user: updateCustomerId,
    });
  } catch (error) {
    res.status(500).json({
      message: "something is wrong",
      error: error.message,
    });
  }
};

exports.deleteCustomer = async (req, res) => {
  try {
    const customerID = req.params.id;

    const deleteCustomerId = await customerModel.findByIdAndDelete(customerID);
    if (!deleteCustomerId) {
      return res.status(404).json({
        message: "customer not found.",
      });
    }

    res.status(200).json({
      message: "customer deleted.",
    });
  } catch (error) {
    res.status(500).json({
      message: "something is wrong",
      error: error.message,
    });
  }
};

exports.retrieveCustomerProfile = async (req, res) => {
  try {
    const customerId = req.params.customerid;

    const customer = await customerModel
      .findById(customerId)
      .populate("orderdetailed");

    if (!customer) {
      return res.status(404).json({
        message: "Customer not found.",
      });
    }

    return res.status(200).json({
      message: "Customer profile successfully retrieved.",
      data: customer,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong.",
      error: error.message,
    });
  }
};
