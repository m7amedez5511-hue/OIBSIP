import { createAppError } from "../utils/apiError.js";

export default (Model) => {
  return {
    create: async (data) => {
      //create a new document in the database using the provided model and data
      //get model data and model name
      const modelData = { ...data };
      const model = new Model(modelData);
      //save the document to the database
      const result = await model.save();
      if (!result) throw createAppError(500, "Failed to create document");
      return result;
    },

    findById: async (id) => {
      //find a document by its ID
      const result = await Model.findById(id);
      if (!result) throw createAppError(404, "Document not found");
      return result;
    },
    //find all documents matching the filter with pagination
    findAll: async (filter = {}, { page = 1, limit = 10 } = {}) => {
      //max limit
      const safePage = Math.max(parseInt(page) || 1, 1);
      const safeLimit = Math.min(Math.max(parseInt(limit) || 10, 1), 100);
      //skip
      const skip = (safePage - 1) * safeLimit;

      //find all documents matching the filter
      const result = await Model.find(filter)
        .skip(skip)
        .limit(safeLimit)
        .lean()
        .sort({ createdAt: -1, _id: -1 });
      const total = await Model.countDocuments(filter);
      return { result, total };
    },
    //check existence of a document matching the filter
    exists: async (filter) => {
      const result = await Model.exists(filter);
      return result ? true : false;
    },
    updateById: async (id, data) => {
      //get model data and model name
      const modelData = { ...data };
      const result = await Model.findByIdAndUpdate(id, modelData, {
        new: true,
        runValidators: true,
      });
      if (!result) throw createAppError(404, "Document not found");
      return result;
    },
    findOne: async (filter) => {
      if (!filter || Object.keys(filter).length === 0) {
        throw createAppError(400, "FILTER_REQUIRED");
      }
      const result = await Model.findOne(filter).lean();
      if (!result) throw createAppError(404, "NOT_FOUND");
      return result;
    },
    findOneAndUpdate: async (filter, data) => {
      if (!filter || Object.keys(filter).length === 0) {
        throw createAppError(400, "FILTER_REQUIRED");
    }
        const modelData = { ...data };
        const result = await Model.findOneAndUpdate(filter, modelData, {
          new: true,
          runValidators: true }
        );
      if (!result) throw createAppError(404, "NOT_FOUND");
      return result;
        },
  };
};
