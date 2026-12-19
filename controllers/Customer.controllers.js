const customerModel = require("../models/Customer.models");
var jwt = require("jsonwebtoken");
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
        message: "customer already exist, LogIn",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(req.body.password, salt);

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

    const customer = await customerModel.create({
      ...data,
      profilerPic: sendpic.secure_url,
      profilerPicId: sendpic.public_id,
      password: hashPassword,
    });

    const token = jwt.sign(
      {
        id: customer._id,
        email: customer.email,
        firstName: customer.firstName,
      },
      process.env.jwt_secret_key,
      { expiresIn: "1d" },
    );

    const textContent = `Welcome to G0+ \n
    ${customer.firstName} \n
    click this link below to activate your account and get started \n
    ${req.protocol}://${req.get("host")}/customer/activateAccount/${token}
    `;

    const emailResponse = await sendEmail({
      email: customer.email,
      subject: "G0+ Verification email",
      textContent: textContent,
    });

    if (!emailResponse.success) {
      return res.status(500).json({
        message: "Unable to send verification email",
        error: emailResponse.message,
      });
    }

    const { email, lastName, firstName, _id } = customer;
    res.status(201).json({
      message: "customer creacted, check email for OTP",
      datas: { email, lastName, firstName, _id },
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

exports.loginAPI = async (req, res) => {
  try {
    const { email, password } = req.body;

    const findEmail = await customerModel.findOne({ email: email });
    if (!findEmail) {
      return res.status(500).json({
        message: "invaild information.",
      });
    }

    const checkpassword = bcrypt.compare(password, findEmail.password);
    if (!checkpassword) {
      return res.status(500).json({
        message: "invaild information.",
      });
    }

    if (!findEmail.isactived) {
      const token = jwt.sign(
        {
          id: findEmail._id,
          email: findEmail.email,
          firstName: findEmail.firstName,
        },
        process.env.jwt_secret_key,
        { expiresIn: "1d" },
      );

      const textContent = `Welcome to G0+ \n
      ${findEmail.firstName} \n
      click this link below to activate your account and get started \n
      ${req.protocol}://${req.get("host")}/customer/activateAccount/${token}
      `;

      const emailResponse = await sendEmail({
        email: findEmail.email,
        subject: "G0+ Verification email",
        textContent: textContent,
      });

      if (!emailResponse.success) {
        return res.status(500).json({
          message: "Unable to send verification email",
          error: emailResponse.message,
        });
      };

      return res.status(401).json({
        message: "Account not yet verified"
      })
    };

    const jsonwebtoken = jwt.sign(
      { id: findEmail._id },
      process.env.jwt_secret_key,
      { expiresIn: "1d" },
    );

    return res.status(200).json({
      message: "login successfully.",
      data: {
        jsonwebtoken,
        id: findEmail._id,
        email: findEmail.email
      }
    });
  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong.",
      error: error.message,
    });
  }
};

exports.activateAccount = async (req, res) => {
  try {
    const token = req.params.token;

    const verify = jwt.verify(token, process.env.jwt_secret_key);

    const findCustomer = await customerModel.findOne({ _id: verify.id });
    if (!findCustomer) {
      return res.status(404).json({
        message: "customer not found.",
      });
    }

    findCustomer.isactived = true;
    await findCustomer.save();

    const { email, lastName, firstName, _id, profilerPic } = findCustomer;
    res.status(200).json({
      message: "Account actived successfully, pls Longin.",
      data: { email, lastName, firstName, _id, profilerPic },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong.",
      error: error.message,
    });
  }
};
