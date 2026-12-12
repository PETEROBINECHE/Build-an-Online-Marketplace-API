const productModel = require("../models/Product.models");
const cloudinary = require("../helperFunction.js/cloudinary");
const fs = require("fs");
const { log } = require("console");

exports.createProducts = async (req, res) => {
  try {
    const productsdata = {
      productName: req.body.productName,
      description: req.body.description,
      price: req.body.price,
      category: req.body.category,
      stock: req.body.stock,
      quantity: req.body.quantity,
    };

    const findproductName = await productModel.findOne({
      productName: req.body.productName,
    });

    const findproductcategory = await productModel.findOne({
      category: req.body.category,
    });

    if (findproductName && findproductcategory) {
      return res.status(404).json({
        message: "product already exist",
      });
    }

    const cloudName = await cloudinary.uploader
      .upload(req.file.path)
      .then((result) => {
        return result;
      })
      .catch((err) => console.log("Unable to upload to cloudinary" + err));

    console.log(cloudName);

    const products = await productModel.create({
      ...productsdata,
      profilePic: cloudName.secure_url,
      profilePicId: cloudName.public_id,
    });
    res.status(201).json({
      message: "products creacted.",
      datas: products,
    });

    fs.unlink(req.file.path, (err) => {
      if (err) {
        console.log("error from fs use to delete cloudinary file" + err);
      }
    });
  } catch (error) {
    res.status(500).json({
      message: "something is wrong",
      error: error.message,
    });
  }
};

exports.allProduct = async (req, res) => {
  try {
    const allProducts = await productModel.find();
    res.status(200).json({
      message: "All products gotting.",
      data: allProducts,
    });
  } catch (error) {
    res.status(500).json({
      message: "something is wrong",
      error: error.message,
    });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const ProductID = req.params.id;

    const updateProductId = await productModel.findByIdAndUpdate(
      ProductID,
      {
        price: req.body.price,
        category: req.body.category,
        quantity: req.body.quantity,
        description: req.body.description,
      },
      { returnDocument: "after", runValidators: true },
    );
    if (!updateProductId) {
      return res.status(404).json({
        message: "Product not found.",
      });
    }

    res.status(200).json({
      message: "Product updated.",
      info: updateProductId,
    });
  } catch (error) {
    res.status(500).json({
      message: "something is wrong",
      error: error.message,
    });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const productID = req.params.id;

    const deleteproductId = await productModel.findByIdAndDelete(productID);
    if (!deleteproductId) {
      return res.status(404).json({
        message: "product not found.",
      });
    }

    if (deleteproductId.profilePicId) {
      const deleCloudinary = await cloudinary.uploader.destroy(
        deleteproductId.profilePicId,
      );
      console.log("cloudinary deleted" + deleCloudinary);
    }

    res.status(200).json({
      message: "Product deleted.",
    });
  } catch (error) {
    res.status(500).json({
      message: "something is wrong",
      error: error.message,
    });
  }
};


exports.insetNewProfilePic = async (req, res) => {
  try {
    const productID = req.params.id;

    if (!req.file) {
      return res.status(400).json({ message: "No image uploaded." });
    }

    // 1. Find the product first, so we don't upload for a product that doesn't exist
    const product = await productModel.findById(productID);
    if (!product) {
      return res.status(404).json({ message: "product not found." });
    }

    const oldPicId = product.profilePicId;

    // 2. Upload the new image to cloudinary. If this fails, we stop here and nothing is touched
    let picUpdate;
    try {
      picUpdate = await cloudinary.uploader.upload(req.file.path);
    } catch (err) {
      return res.status(500).json({
        message: "Image upload failed.",
        error: err.message,
      });
    }

    // 3. Update the database with the new image
    let updatedProduct;
    try {
      updatedProduct = await productModel.findByIdAndUpdate(
        productID,
        { profilePic: picUpdate.secure_url, profilePicId: picUpdate.public_id },
        { returnDocument: "after", runValidators: true },
      );
    } catch (dbError) {
      // DB failed, so remove the new image we just uploaded to avoid an orphan
      await cloudinary.uploader.destroy(picUpdate.public_id).catch(() => {});
      throw dbError;
    }

    if (!updatedProduct) {
      await cloudinary.uploader.destroy(picUpdate.public_id).catch(() => {});
      return res.status(404).json({ message: "product not found." });
    }

    // 4. Only now delete the old image. A failure here shouldn't fail the request
    if (oldPicId) {
      try {
        await cloudinary.uploader.destroy(oldPicId);
      } catch (err) {
        console.log("Could not delete old image: " + err);
      }
    }

    res.status(200).json({
      message: "profilePic updated 100%.",
      data: updatedProduct,
    });

    fs.unlink(req.file.path, (err) => {
      if (err) {
        console.log("error from fs use to delete cloudinary file" + err);
      }
    });
  } catch (error) {
    res.status(500).json({
      message: "something is wrong",
      error: error.message,
    });
  }
};



// old insetNewProfilePic
// old insetNewProfilePic
// old insetNewProfilePic

// exports.insetNewProfilePic = async (req, res) => {
//   try {
//     const productID = req.params.id;

//     const picUpdate = await cloudinary.uploader
//       .upload(req.file.path)
//       .then((result) => {
//         return result;
//       })
//       .catch((err) => {
//         console.log("Unable to upload to cloudinary" + err);
//       });

//     if (picUpdate.secure_url || picUpdate.url) {
//       const deleteOldProfilePic = await productModel.findById(productID);
//       if (!deleteOldProfilePic) {
//       return res.status(404).json({
//         message: "product not found.",
//       });
//     }

//       if (deleteOldProfilePic.profilePicId) {
//         const oldProfilepic = await cloudinary.uploader.destroy(
//           deleteOldProfilePic.profilePicId,
//         );
//       }
//     }

//     const updateProfilePic = await productModel.findByIdAndUpdate(
//       productID,
//       { profilePic: picUpdate.secure_url, profilePicId: picUpdate.public_id },
//       { returnDocument: "after", runValidators: true },
//     );
//     if (!updateProfilePic) {
//       return res.status(404).json({
//         message: "product not found.",
//       });
//     }

//     res.status(200).json({
//       message: "profilePic updated 100%.",
//       data: updateProfilePic,
//     });
//   } catch (error) {
//     res.status(500).json({
//       message: "something is wrong",
//       error: error.message,
//     });
//   }
// };