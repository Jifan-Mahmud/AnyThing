import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Post must have an author"],
    },
    imageUrl: {
      type: String,
      required: [true, "Post must have an image"],
    },
    caption: {
      type: String,
      maxlength: [2200, "Caption cannot exceed 2200 characters"],
      default: "",
    },
    type: {
      type: String,
      enum: ["post", "reel"],
      default: "post",
    },
  },
  {
    timestamps: true,
    // Expose virtual fields (e.g. likeCount) in toJSON / toObject
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes for fast feed, explore, and reel queries
postSchema.index({ author: 1, createdAt: -1 });
postSchema.index({ createdAt: -1 });
postSchema.index({ type: 1, createdAt: -1 });

const Post = mongoose.model("Post", postSchema);
export default Post;
