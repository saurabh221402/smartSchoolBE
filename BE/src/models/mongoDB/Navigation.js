const mongoose = require('mongoose');

const navigationSchema = new mongoose.Schema(
  {
    sidebarNavSection: {
      type: Array,
      required: true,
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'SIDE_PANNEL_CONFIG',
  }
);

const Navigation = mongoose.model('SIDE_PANNEL_CONFIG', navigationSchema);

module.exports = Navigation;
